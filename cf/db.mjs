// Base de données Dar Lin Maison (Cloudflare D1, binding DB) : schéma, commandes, clients, authentification admin.
import { adjustStock } from "./catalog.mjs";
export const STATUSES = {
  nouvelle: "Nouvelle commande", attente: "En attente de paiement", payee: "Payée", preparation: "En préparation",
  expediee: "Expédiée", relais: "Disponible en point relais", livree: "Livrée", annulee: "Annulée", remboursee: "Remboursée"
};
const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS admins (id INTEGER PRIMARY KEY AUTOINCREMENT, email TEXT UNIQUE NOT NULL, name TEXT, role TEXT NOT NULL DEFAULT 'owner',
    pass_hash TEXT NOT NULL, salt TEXT NOT NULL, failed INTEGER NOT NULL DEFAULT 0, locked_until INTEGER NOT NULL DEFAULT 0, created_at TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS sessions (token_hash TEXT PRIMARY KEY, admin_id INTEGER NOT NULL, expires INTEGER NOT NULL, created_at TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS customers (id INTEGER PRIMARY KEY AUTOINCREMENT, phone TEXT UNIQUE, name TEXT, email TEXT, address TEXT, created_at TEXT NOT NULL, forgotten INTEGER NOT NULL DEFAULT 0)`,
  `CREATE TABLE IF NOT EXISTS orders (id TEXT PRIMARY KEY, created_at TEXT NOT NULL, updated_at TEXT NOT NULL, status TEXT NOT NULL, pay_status TEXT NOT NULL,
    pay_method TEXT NOT NULL, mode TEXT NOT NULL, customer_id INTEGER, name TEXT, phone TEXT, email TEXT, address TEXT, note TEXT,
    items TEXT NOT NULL, subtotal INTEGER NOT NULL, discount INTEGER NOT NULL DEFAULT 0, delivery INTEGER NOT NULL DEFAULT 0, total INTEGER NOT NULL,
    promo_code TEXT, sumup_id TEXT, tracking TEXT, internal_note TEXT, gift TEXT, lang TEXT, test INTEGER NOT NULL DEFAULT 0)`,
  `CREATE INDEX IF NOT EXISTS orders_created ON orders(created_at)`,
  `CREATE INDEX IF NOT EXISTS orders_sumup ON orders(sumup_id)`,
  `CREATE TABLE IF NOT EXISTS order_events (id INTEGER PRIMARY KEY AUTOINCREMENT, order_id TEXT NOT NULL, at TEXT NOT NULL, actor TEXT NOT NULL, type TEXT NOT NULL, data TEXT)`,
  `CREATE INDEX IF NOT EXISTS events_order ON order_events(order_id)`,
  `CREATE TABLE IF NOT EXISTS activity (id INTEGER PRIMARY KEY AUTOINCREMENT, at TEXT NOT NULL, admin TEXT NOT NULL, action TEXT NOT NULL, details TEXT)`,
  `CREATE TABLE IF NOT EXISTS hits (day TEXT NOT NULL, k TEXT NOT NULL, n INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (day, k))`
];
let ready = false;
export async function ensureSchema(env) {
  if (ready || !env.DB) return;
  await env.DB.batch(SCHEMA.map(s => env.DB.prepare(s)));
  ready = true;
}
export const now = () => new Date().toISOString();
const clip = (v, n) => String(v == null ? "" : v).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "").trim().slice(0, n);
export const normPhone = p => clip(p, 30).replace(/[^\d+]/g, "").replace(/^0033/, "+33").replace(/^0(\d{9})$/, "+33$1");

// Enregistre une commande calculée par le moteur (r = E.compute). Ne fait rien si la base n'est pas branchée.
export async function recordOrder(env, { reference, r, mode, code, customer, payMethod, status, payStatus, sumupId, lang, giftName }) {
  if (!env.DB) return null;
  await ensureSchema(env);
  const c = customer || {};
  const name = clip(c.name, 80), phone = normPhone(c.phone), email = clip(c.email, 120).toLowerCase(), address = clip(c.addr, 300), note = clip(c.note, 600);
  let customerId = null;
  if (phone) {
    const t = now();
    const row = await env.DB.prepare(`INSERT INTO customers (phone, name, email, address, created_at) VALUES (?1, ?2, ?3, ?4, ?5)
      ON CONFLICT(phone) DO UPDATE SET name = excluded.name, email = COALESCE(NULLIF(excluded.email, ''), customers.email),
      address = COALESCE(NULLIF(excluded.address, ''), customers.address), forgotten = 0 RETURNING id`).bind(phone, name, email, address, t).first();
    customerId = row && row.id;
  }
  const items = r.lines.map(l => ({ id: l.product.id, name: l.product.fr.name, variant: (l.variant && l.variant.fr) || "", q: l.q, unit: l.unit, total: l.total }));
  const discount = (r.discounts || []).reduce((s, d) => s + d.amount, 0);
  const t = now();
  await env.DB.batch([
    env.DB.prepare(`INSERT INTO orders (id, created_at, updated_at, status, pay_status, pay_method, mode, customer_id, name, phone, email, address, note, items,
      subtotal, discount, delivery, total, promo_code, sumup_id, gift, lang) VALUES (?1,?2,?2,?3,?4,?5,?6,?7,?8,?9,?10,?11,?12,?13,?14,?15,?16,?17,?18,?19,?20,?21)`)
      .bind(reference, t, status, payStatus, payMethod, mode, customerId, name, phone, email, address, note, JSON.stringify(items),
        r.sub, discount, r.delivery, r.total, code || null, sumupId || null, giftName || null, clip(lang, 5) || "fr"),
    env.DB.prepare(`INSERT INTO order_events (order_id, at, actor, type, data) VALUES (?1, ?2, 'site', 'created', ?3)`).bind(reference, t, JSON.stringify({ status, payMethod }))
  ]);
  return reference;
}
export async function markPaidBySumup(env, sumupId) {
  if (!env.DB || !sumupId) return;
  await ensureSchema(env);
  const o = await env.DB.prepare(`SELECT id, pay_status FROM orders WHERE sumup_id = ?1`).bind(sumupId).first();
  if (!o || o.pay_status === "payee") return;
  const t = now();
  await env.DB.batch([
    env.DB.prepare(`UPDATE orders SET pay_status = 'payee', status = CASE WHEN status IN ('attente','nouvelle') THEN 'payee' ELSE status END, updated_at = ?2 WHERE id = ?1`).bind(o.id, t),
    env.DB.prepare(`INSERT INTO order_events (order_id, at, actor, type, data) VALUES (?1, ?2, 'sumup', 'paid', NULL)`).bind(o.id, t)
  ]);
  await orderStock(env, o.id, "out", "sumup").catch(e => console.error("stock", e.message));
}

// Sortie / retour de stock d'une commande, une seule fois grâce à l'historique (stock_out / stock_back).
export async function orderStock(env, id, want, actor) {
  if (!env.DB) return;
  const o = await env.DB.prepare(`SELECT items FROM orders WHERE id = ?1`).bind(id).first();
  if (!o) return;
  const last = await env.DB.prepare(`SELECT type FROM order_events WHERE order_id = ?1 AND type IN ('stock_out','stock_back') ORDER BY id DESC LIMIT 1`).bind(id).first();
  const isOut = !!last && last.type === "stock_out";
  if ((want === "out" && isOut) || (want === "back" && !isOut)) return;
  const items = JSON.parse(o.items || "[]");
  if (await adjustStock(env, items, want === "out" ? -1 : 1))
    await env.DB.prepare(`INSERT INTO order_events (order_id, at, actor, type, data) VALUES (?1, ?2, ?3, ?4, NULL)`).bind(id, now(), actor, "stock_" + want).run();
}

/* ---------- authentification ---------- */
const enc = new TextEncoder();
const hex = buf => [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, "0")).join("");
export const randomHex = n => hex(crypto.getRandomValues(new Uint8Array(n)));
export async function hashPassword(password, saltHex) {
  const key = await crypto.subtle.importKey("raw", enc.encode(password), "PBKDF2", false, ["deriveBits"]);
  const salt = new Uint8Array(saltHex.match(/../g).map(h => parseInt(h, 16)));
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt, iterations: 100000 }, key, 256);
  return hex(bits);
}
export const sha256 = async s => hex(await crypto.subtle.digest("SHA-256", enc.encode(s)));
export function safeEqual(a, b) {
  if (typeof a !== "string" || typeof b !== "string" || a.length !== b.length) return false;
  let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}
