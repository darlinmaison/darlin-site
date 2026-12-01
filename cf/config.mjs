// Promotions et réglages de la boutique modifiés dans /admin (Cloudflare KV), sinon promos.json / settings.json du site.
const PK = "catalog:promos", SK = "settings:shop";
const clip = (v, n) => String(v == null ? "" : v).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "").trim().slice(0, n);
const asset = (env, request, f) => env.ASSETS.fetch(new URL("/" + f, request.url)).then(r => r.json());

export async function readPromos(env, request) {
  const v = env.DL && await env.DL.get(PK, "json");
  if (v && Array.isArray(v.promos)) return { ...v, source: "kv" };
  const j = await asset(env, request, "promos.json");
  return { promos: j.promos || [], source: "static" };
}
export async function writePromos(env, promos, actor, note, fromStatic) {
  const prev = await env.DL.get(PK) || (fromStatic ? JSON.stringify({ promos: fromStatic }) : null);
  const at = new Date().toISOString();
  if (prev) await env.DL.put("promohist:" + at, prev, { expirationTtl: 86400 * 90, metadata: { by: actor, note: clip(note, 120), at } });
  await env.DL.put(PK, JSON.stringify({ promos, updated: at, by: actor }));
}
// Réglages : settings.json du site, complété par les réglages modifiés dans /admin (livraison, contact, cadeau, saison).
export async function readSettings(env, request) {
  const s = await asset(env, request, "settings.json");
  const o = env.DL && await env.DL.get(SK, "json");
  if (o) { if (o.shop) s.shop = { ...s.shop, ...o.shop }; if (o.season) s.season = { ...(s.season || {}), ...o.season }; if (Array.isArray(o.categories) && o.categories.length) s.categories = o.categories; }
  return s;
}
export async function writeSettings(env, o, actor) {
  const prev = await env.DL.get(SK);
  const at = new Date().toISOString();
  if (prev) await env.DL.put("sethist:" + at, prev, { expirationTtl: 86400 * 90, metadata: { by: actor, at } });
  const cur = prev ? JSON.parse(prev) : {};
  await env.DL.put(SK, JSON.stringify({ ...cur, ...o, updated: at, by: actor }));
}

const TYPES = ["code", "pack", "bogo", "percent_qty", "percent", "amount_qty"];
const num = (v, min, max) => { const n = Math.round(Number(v) * 100) / 100; return Number.isFinite(n) && n >= min && n <= max ? n : null; };
const day = v => /^\d{4}-\d{2}-\d{2}$/.test(String(v || "")) ? v : "";
export function cleanPromo(x) {
  if (!x || !TYPES.includes(x.type)) return { error: "type" };
  const id = clip(x.id, 50);
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id)) return { error: "id" };
  const p = { id, active: x.active !== false, type: x.type };
  for (const l of ["fr", "en", "ar"]) p["label_" + l] = clip(x["label_" + l], 80);
  if (!p.label_fr) return { error: "label" };
  p.start = day(x.start); p.end = day(x.end);
  if (p.start && p.end && p.end < p.start) return { error: "dates" };
  if (!p.start) delete p.start; if (!p.end) delete p.end;
  const ids = a => (Array.isArray(a) ? a : []).map(i => clip(i, 60)).filter(i => /^[a-z0-9]+(-[a-z0-9]+)*$/.test(i)).slice(0, 100);
  if (x.type !== "code") { p.products = ids(x.products); p.categories = ids(x.categories); }
  const need = (k, min, max) => { const v = num(x[k], min, max); if (v === null) throw k; p[k] = v; };
  try {
    if (x.type === "code") {
      p.code = clip(x.code, 30).toUpperCase(); if (!/^[A-Z0-9_-]{3,30}$/.test(p.code)) return { error: "code" };
      if (x.amount && !x.percent) need("amount", 0.01, 1000); else need("percent", 1, 90);
      p.minOrder = num(x.minOrder || 0, 0, 10000) || 0;
    }
    if (x.type === "pack") { need("qty", 2, 50); p.qty = Math.round(p.qty); need("price", 0.01, 10000); }
    if (x.type === "bogo") { need("buy", 1, 20); need("get", 1, 20); p.buy = Math.round(p.buy); p.get = Math.round(p.get); }
    if (x.type === "percent_qty") { need("minQty", 1, 100); p.minQty = Math.round(p.minQty); need("percent", 1, 90); }
    if (x.type === "percent") need("percent", 1, 90);
    if (x.type === "amount_qty") { need("minQty", 1, 100); p.minQty = Math.round(p.minQty); need("amount", 0.01, 1000); }
  } catch (k) { return { error: "value", field: k }; }
  return { promo: p };
}
export function cleanShop(b) {
  if (!b || typeof b !== "object") return { error: "settings" };
  const s = b.shop || {}, out = { shop: {} };
  const money = (k, max) => { const v = num(s[k], 0, max); if (v === null) throw k; out.shop[k] = v; };
  try { money("deliveryFee", 100); money("freeDeliveryFrom", 10000); money("relayFee", 100); money("relayFreeFrom", 10000); } catch (k) { return { error: "value", field: k }; }
  out.shop.cardPayment = s.cardPayment !== false;
  out.shop.giftFrom = s.giftOn ? (num(s.giftFrom, 0.01, 10000) || 0.01) : 0;
  for (const l of ["fr", "en", "ar"]) out.shop["gift_" + l] = clip(s["gift_" + l], 60);
  if (out.shop.giftFrom && !out.shop.gift_fr) return { error: "gift" };
  const wa = clip(s.whatsapp, 20).replace(/\D/g, ""); if (!/^\d{9,15}$/.test(wa)) return { error: "whatsapp" }; out.shop.whatsapp = wa;
  out.shop.phoneDisplay = clip(s.phoneDisplay, 30);
  const email = clip(s.email, 120); if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(email)) return { error: "email" }; out.shop.email = email;
  for (const k of ["instagram", "facebook"]) { const u = clip(s[k], 200); if (u && !/^https:\/\/[^\s"'<>]+$/.test(u)) return { error: k }; out.shop[k] = u; }
  const mode = clip(b.season && b.season.mode, 20) || "auto";
  if (!/^[a-z]{2,20}$/.test(mode)) return { error: "season" };
  out.season = { mode };
  return { settings: out };
}

const IMG_RX = /^(img\/[A-Za-z0-9._\-\/]{1,120}|\/media\/[a-z0-9]{8,24}\.(webp|jpg|png))$/;
const RESERVED = ["accueil", "affaires", "tout", "cadeaux", "saison", "commande", "marche", "avis", "livraison", "retours", "faq", "a-propos", "cgv", "mentions-legales", "confidentialite"];
export function cleanCategories(list) {
  if (!Array.isArray(list) || !list.length || list.length > 12) return { error: "categories" };
  const out = [], seen = new Set();
  for (const c of list) {
    const id = clip(c && c.id, 30);
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id) || seen.has(id) || RESERVED.includes(id) || /^(p|page|avis)-/.test(id)) return { error: "cat_id" };
    seen.add(id);
    const it = { id, fr: clip(c.fr, 40), en: clip(c.en, 40), ar: clip(c.ar, 40), img: clip(c.img, 160) };
    if (!it.fr) return { error: "cat_name" };
    if (!IMG_RX.test(it.img)) return { error: "cat_img" };
    out.push(it);
  }
  return { categories: out };
}
