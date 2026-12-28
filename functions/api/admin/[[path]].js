// API de l'administration Dar Lin Maison. Toutes les routes (sauf état / installation / connexion) exigent une session valide.
import { ensureSchema, STATUSES, now, hashPassword, randomHex, sha256, safeEqual, orderStock } from "../../../cf/db.mjs";
import { readCatalog, writeCatalog } from "../../../cf/catalog.mjs";
import { readSite, writeSite, cleanSite } from "../../../cf/site.mjs";
import { sendRelanceTest } from "../../../cf/relance.mjs";
import { sumup } from "../../../cf/lib.mjs";
import { readPromos, writePromos, cleanPromo, readSettings, writeSettings, cleanShop, cleanCategories } from "../../../cf/config.mjs";

const SESSION_DAYS = 14;
const H = { "Content-Type": "application/json", "Cache-Control": "no-store" };
const json = (code, obj, extra) => new Response(JSON.stringify(obj), { status: code, headers: { ...H, ...(extra || {}) } });
const bad = (code, error) => json(code, { error });
const clip = (v, n) => String(v == null ? "" : v).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "").trim().slice(0, n);
const cookieOf = (req, name) => { const m = (req.headers.get("Cookie") || "").match(new RegExp("(?:^|; )" + name + "=([^;]+)")); return m ? m[1] : ""; };
const sessionCookie = (token, maxAge) => `dl_admin=${token}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${maxAge}`;

async function log(env, admin, action, details) {
  await env.DB.prepare(`INSERT INTO activity (at, admin, action, details) VALUES (?1, ?2, ?3, ?4)`).bind(now(), admin, action, details ? JSON.stringify(details).slice(0, 2000) : null).run();
}
async function currentAdmin(env, request) {
  const token = cookieOf(request, "dl_admin");
  if (!/^[0-9a-f]{64}$/.test(token)) return null;
  const row = await env.DB.prepare(`SELECT a.id, a.email, a.name, a.role FROM sessions s JOIN admins a ON a.id = s.admin_id WHERE s.token_hash = ?1 AND s.expires > ?2`)
    .bind(await sha256(token), Date.now()).first();
  return row || null;
}
async function tooMany(env, key, max, ttl) {
  if (!env.DL) return false;
  const n = +(await env.DL.get(key) || 0);
  if (n >= max) return true;
  await env.DL.put(key, String(n + 1), { expirationTtl: ttl });
  return false;
}
function validPassword(p) { return typeof p === "string" && p.length >= 10 && p.length <= 200; }
const orderOut = o => o && ({ ...o, items: JSON.parse(o.items || "[]"), status_label: STATUSES[o.status] || o.status });


const IMG_RX = /^(img\/[A-Za-z0-9._\-\/]{1,120}|\/media\/[a-z0-9]{8,24}\.(webp|jpg|png))$/;
function parseStock(v) {
  if (v === "" || v === null) return null;
  const n = Number(v);
  return Number.isInteger(n) && n >= 0 && n <= 100000 ? n : false;
}
// Nettoie et vérifie une fiche produit envoyée par l'administration.
function cleanProduct(p, id) {
  if (!p || typeof p !== "object") return { error: "product" };
  const lang = o => ({ name: clip(o && o.name, 150), short: clip(o && o.short, 200), desc: clip(o && o.desc, 3000) });
  const price = Math.round(Number(p.price) * 100) / 100;
  if (!(price > 0 && price <= 10000)) return { error: "price" };
  const stock = parseStock(p.stock === undefined ? null : p.stock);
  if (stock === false) return { error: "stock" };
  const cat = clip(p.cat, 30);
  if (!/^[a-z0-9-]{2,30}$/.test(cat)) return { error: "cat" };
  const fr = lang(p.fr), en = lang(p.en), ar = lang(p.ar);
  if (!fr.name) return { error: "name" };
  const variants = (Array.isArray(p.variants) ? p.variants : []).slice(0, 30).map(v => ({
    fr: clip(v && v.fr, 60), en: clip(v && v.en, 60), ar: clip(v && v.ar, 60),
    hex: /^#[0-9a-fA-F]{6}$/.test(String(v && v.hex)) ? v.hex : "#cccccc", img: clip(v && v.img, 160) }));
  if (!variants.length) return { error: "variants" };
  if (variants.some(v => !v.fr || !IMG_RX.test(v.img))) return { error: "variant_img" };
  const extraImgs = (Array.isArray(p.extraImgs) ? p.extraImgs : []).map(x => clip(x, 160)).filter(x => IMG_RX.test(x)).slice(0, 12);
  const specs = (Array.isArray(p.specs) ? p.specs : []).map(x => ({ label: clip(x && x.label, 60), value: clip(x && x.value, 200) })).filter(x => x.label && x.value).slice(0, 20);
  const group = clip(p.group, 60);
  if (group && !/^[a-z0-9-]{2,60}$/.test(group)) return { error: "group" };
  return { p: { id, cat, price, stock, active: !!p.active, star: !!p.star, brand: clip(p.brand, 80), group, size: clip(p.size, 60), fr, en, ar, specs, variants, extraImgs } };
}

export async function onRequest(ctx) {
  const { request, env, params } = ctx;
  if (!env.DB) return bad(503, "db_missing");
  await ensureSchema(env);
  const url = new URL(request.url);
  const path = (params.path || []).join("/");
  const method = request.method;
  // Protection CSRF : toute écriture doit venir de ce site, avec l'en-tête de l'admin.
  if (method !== "GET") {
    const origin = request.headers.get("Origin");
    if ((origin && origin !== url.origin) || request.headers.get("X-DL-Admin") !== "1") return bad(403, "csrf");
  }
  const body = method === "GET" ? {} : await request.json().catch(() => ({}));
  const ip = request.headers.get("cf-connecting-ip") || "x";

  /* ----- accès public ----- */
  if (path === "state" && method === "GET") {
    const n = await env.DB.prepare(`SELECT COUNT(*) AS n FROM admins`).first();
    const me = await currentAdmin(env, request);
    return json(200, { needsSetup: !n.n, setupEnabled: !!env.ADMIN_SETUP, admin: me });
  }
  if (path === "setup" && method === "POST") {
    const n = await env.DB.prepare(`SELECT COUNT(*) AS n FROM admins`).first();
    if (n.n) return bad(403, "already");
    if (!env.ADMIN_SETUP) return bad(403, "no_setup_code");
    if (await tooMany(env, "rls:" + ip, 5, 3600)) return bad(429, "wait");
    if (!safeEqual(String(body.code || ""), String(env.ADMIN_SETUP))) return bad(403, "code");
    const email = clip(body.email, 120).toLowerCase(), name = clip(body.name, 80);
    if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/.test(email)) return bad(400, "email");
    if (!validPassword(body.password)) return bad(400, "password");
    const salt = randomHex(16);
    await env.DB.prepare(`INSERT INTO admins (email, name, role, pass_hash, salt, created_at) VALUES (?1, ?2, 'owner', ?3, ?4, ?5)`)
      .bind(email, name, await hashPassword(body.password, salt), salt, now()).run();
    await log(env, email, "setup", null);
    return json(200, { ok: true });
  }
  if (path === "login" && method === "POST") {
    if (await tooMany(env, "rll:" + ip, 10, 900)) return bad(429, "wait");
    const email = clip(body.email, 120).toLowerCase();
    const a = await env.DB.prepare(`SELECT * FROM admins WHERE email = ?1`).bind(email).first();
    const t = Date.now();
    if (a && a.locked_until > t) return bad(429, "locked");
    const ok = a && safeEqual(await hashPassword(String(body.password || ""), a.salt), a.pass_hash);
    if (!ok) {
      if (a) await env.DB.prepare(`UPDATE admins SET failed = failed + 1, locked_until = CASE WHEN failed + 1 >= 5 THEN ?2 ELSE 0 END WHERE id = ?1`).bind(a.id, t + 15 * 60000).run();
      return bad(401, "login");
    }
    const token = randomHex(32);
    await env.DB.batch([
      env.DB.prepare(`UPDATE admins SET failed = 0, locked_until = 0 WHERE id = ?1`).bind(a.id),
      env.DB.prepare(`INSERT INTO sessions (token_hash, admin_id, expires, created_at) VALUES (?1, ?2, ?3, ?4)`).bind(await sha256(token), a.id, t + SESSION_DAYS * 864e5, now()),
      env.DB.prepare(`DELETE FROM sessions WHERE expires < ?1`).bind(t)
    ]);
    await log(env, a.email, "login", { ip });
    return json(200, { ok: true, admin: { email: a.email, name: a.name, role: a.role } }, { "Set-Cookie": sessionCookie(token, SESSION_DAYS * 86400) });
  }

  /* ----- tout le reste : session obligatoire ----- */
  const me = await currentAdmin(env, request);
  if (!me) return bad(401, "auth");

  if (path === "logout" && method === "POST") {
    await env.DB.prepare(`DELETE FROM sessions WHERE token_hash = ?1`).bind(await sha256(cookieOf(request, "dl_admin"))).run();
    return json(200, { ok: true }, { "Set-Cookie": sessionCookie("x", 0) });
  }
  if (path === "password" && method === "POST") {
    const a = await env.DB.prepare(`SELECT * FROM admins WHERE id = ?1`).bind(me.id).first();
    if (!safeEqual(await hashPassword(String(body.current || ""), a.salt), a.pass_hash)) return bad(403, "current");
    if (!validPassword(body.password)) return bad(400, "password");
    const salt = randomHex(16);
    await env.DB.batch([
      env.DB.prepare(`UPDATE admins SET pass_hash = ?2, salt = ?3 WHERE id = ?1`).bind(me.id, await hashPassword(body.password, salt), salt),
      env.DB.prepare(`DELETE FROM sessions WHERE admin_id = ?1 AND token_hash != ?2`).bind(me.id, await sha256(cookieOf(request, "dl_admin")))
    ]);
    await log(env, me.email, "password", null);
    return json(200, { ok: true });
  }

  if (path === "dashboard" && method === "GET") {
    const days = Math.min(365, Math.max(1, +url.searchParams.get("days") || 30));
    const since = new Date(Date.now() - days * 864e5).toISOString();
    const PAID = `pay_status = 'payee' AND status NOT IN ('annulee','remboursee') AND test = 0`;
    const [tot, cnt, fresh, daily, recent, custNew, itemsRows, hitRows, hitDayRows] = await env.DB.batch([
      env.DB.prepare(`SELECT COALESCE(SUM(total),0) AS sales, COUNT(*) AS n FROM orders WHERE ${PAID} AND created_at >= ?1`).bind(since),
      env.DB.prepare(`SELECT COUNT(*) AS n FROM orders WHERE status NOT IN ('annulee') AND test = 0 AND created_at >= ?1`).bind(since),
      env.DB.prepare(`SELECT COUNT(*) AS n FROM orders WHERE status IN ('nouvelle','attente','payee') AND test = 0`),
      env.DB.prepare(`SELECT substr(created_at,1,10) AS day, SUM(total) AS sales, COUNT(*) AS n FROM orders WHERE ${PAID} AND created_at >= ?1 GROUP BY day ORDER BY day`).bind(since),
      env.DB.prepare(`SELECT id, created_at, name, total, status, pay_status, pay_method, mode FROM orders WHERE test = 0 ORDER BY created_at DESC LIMIT 8`),
      env.DB.prepare(`SELECT COUNT(*) AS n FROM customers WHERE created_at >= ?1 AND forgotten = 0`).bind(since),
      env.DB.prepare(`SELECT items FROM orders WHERE ${PAID} AND created_at >= ?1`).bind(since),
      env.DB.prepare(`SELECT k, SUM(n) AS n FROM hits WHERE day >= ?1 GROUP BY k`).bind(since.slice(0, 10)),
      env.DB.prepare(`SELECT day, k, n FROM hits WHERE day >= ?1 ORDER BY day`).bind(since.slice(0, 10))
    ]);
    const top = {};
    for (const row of itemsRows.results) for (const it of JSON.parse(row.items || "[]")) { const k = it.id; top[k] = top[k] || { id: k, name: it.name, q: 0, total: 0 }; top[k].q += it.q; top[k].total += it.total; }
    const t0 = tot.results[0];
    return json(200, {
      days, sales: t0.sales, paidOrders: t0.n, orders: cnt.results[0].n, pending: fresh.results[0].n,
      aov: t0.n ? Math.round(t0.sales / t0.n) : 0, newCustomers: custNew.results[0].n,
      daily: daily.results, recent: recent.results.map(o => ({ ...o, status_label: STATUSES[o.status] })),
      hits: Object.fromEntries(hitRows.results.map(x => [x.k, x.n])),
      hitsByDay: hitDayRows.results.reduce((o, x) => ((o[x.day] = o[x.day] || {})[x.k] = x.n, o), {}),
      top: Object.values(top).sort((a, b) => b.q - a.q).slice(0, 8)
    });
  }

  if (path === "orders" && method === "GET") {
    const q = clip(url.searchParams.get("q"), 80), status = clip(url.searchParams.get("status"), 20);
    const from = clip(url.searchParams.get("from"), 10), to = clip(url.searchParams.get("to"), 10);
    const page = Math.max(0, +url.searchParams.get("page") || 0);
    const where = ["1=1"], args = [];
    if (q) { args.push("%" + q + "%"); where.push(`(id LIKE ?${args.length} OR name LIKE ?${args.length} OR phone LIKE ?${args.length} OR email LIKE ?${args.length})`); }
    if (status && STATUSES[status]) { args.push(status); where.push(`status = ?${args.length}`); }
    if (/^\d{4}-\d{2}-\d{2}$/.test(from)) { args.push(from); where.push(`created_at >= ?${args.length}`); }
    if (/^\d{4}-\d{2}-\d{2}$/.test(to)) { args.push(to + "T23:59:59.999Z"); where.push(`created_at <= ?${args.length}`); }
    const rows = await env.DB.prepare(`SELECT id, created_at, name, phone, total, status, pay_status, pay_method, mode, test FROM orders WHERE ${where.join(" AND ")} ORDER BY created_at DESC LIMIT 50 OFFSET ${page * 50}`).bind(...args).all();
    return json(200, { orders: rows.results.map(o => ({ ...o, status_label: STATUSES[o.status] })), statuses: STATUSES, page });
  }
  let m;
  if ((m = path.match(/^orders\/(DL-[A-Z0-9]{3,20})$/))) {
    const id = m[1];
    const o = await env.DB.prepare(`SELECT * FROM orders WHERE id = ?1`).bind(id).first();
    if (!o) return bad(404, "order");
    if (method === "GET") {
      const ev = await env.DB.prepare(`SELECT at, actor, type, data FROM order_events WHERE order_id = ?1 ORDER BY id`).bind(id).all();
      return json(200, { order: orderOut(o), events: ev.results, statuses: STATUSES });
    }
    if (method === "POST") {
      const sets = [], args = [id], events = [];
      if (body.status !== undefined) {
        if (!STATUSES[body.status]) return bad(400, "status");
        if (body.status !== o.status) { args.push(body.status); sets.push(`status = ?${args.length}`); events.push(["status", { from: o.status, to: body.status }]);
          if (body.status === "payee" && o.pay_status !== "payee") { sets.push(`pay_status = 'payee'`); }
          if (body.status === "remboursee") { sets.push(`pay_status = 'remboursee'`); } }
      }
      if (body.tracking !== undefined) { const v = clip(body.tracking, 80); if (v !== (o.tracking || "")) { args.push(v); sets.push(`tracking = ?${args.length}`); events.push(["tracking", { tracking: v }]); } }
      if (body.internal_note !== undefined) { const v = clip(body.internal_note, 2000); if (v !== (o.internal_note || "")) { args.push(v); sets.push(`internal_note = ?${args.length}`); events.push(["note", null]); } }
      if (body.test !== undefined) { args.push(body.test ? 1 : 0); sets.push(`test = ?${args.length}`); events.push(["test", { test: !!body.test }]); }
      if (body.event === "message") events.push(["message", { channel: "whatsapp" }]);
      if (!sets.length && !events.length) return json(200, { ok: true });
      const t = now(); args.push(t);
      const stmts = [];
      if (sets.length) stmts.push(env.DB.prepare(`UPDATE orders SET ${sets.join(", ")}, updated_at = ?${args.length} WHERE id = ?1`).bind(...args));
      for (const [type, data] of events) stmts.push(env.DB.prepare(`INSERT INTO order_events (order_id, at, actor, type, data) VALUES (?1, ?2, ?3, ?4, ?5)`).bind(id, t, me.email, type, data ? JSON.stringify(data) : null));
      await env.DB.batch(stmts);
      if (body.status !== undefined && body.status !== o.status) {
        const want = ["annulee", "remboursee"].includes(body.status) ? "back" : body.status === "attente" ? null : "out";
        if (want) await orderStock(env, id, want, me.email).catch(e => console.error("stock", e.message));
      }
      await log(env, me.email, "order_update", { id, changes: events.map(e => e[0]) });
      const o2 = await env.DB.prepare(`SELECT * FROM orders WHERE id = ?1`).bind(id).first();
      return json(200, { ok: true, order: orderOut(o2) });
    }
  }

  // Diagnostic paiement : ce que SumUp dit d'une commande (statut, raison du refus), sans données de carte complètes.
  if ((m = path.match(/^sumup\/(DL-[A-Z0-9]{3,20})$/)) && method === "GET") {
    const o = await env.DB.prepare(`SELECT sumup_id FROM orders WHERE id = ?1`).bind(m[1]).first();
    if (!o || !o.sumup_id) return bad(404, "order");
    try {
      const c = await sumup(env, "/v0.1/checkouts/" + encodeURIComponent(o.sumup_id), { method: "GET" });
      const tx = (c.transactions || []).map(t => ({ status: t.status, at: t.timestamp, type: t.payment_type, entry: t.entry_mode, card: t.card && t.card.type,
        reason: t.failure_reason || t.simple_status || t.status_reason || null, auth: t.auth_code ? "oui" : "non" }));
      return json(200, { status: c.status, date: c.date, amount: c.amount, merchant: c.merchant_code ? "ok" : "absent", transactions: tx });
    } catch (e) { return json(502, { error: "sumup", code: String(e.message || ""), body: e.body || null }); }
  }

  if (path === "customers" && method === "GET") {
    const q = clip(url.searchParams.get("q"), 80);
    const args = []; let w = "c.forgotten = 0";
    if (q) { args.push("%" + q + "%"); w += ` AND (c.name LIKE ?1 OR c.phone LIKE ?1 OR c.email LIKE ?1)`; }
    const rows = await env.DB.prepare(`SELECT c.id, c.name, c.phone, c.email, c.address, c.created_at,
      COUNT(o.id) AS orders, COALESCE(SUM(CASE WHEN o.pay_status = 'payee' AND o.status NOT IN ('annulee','remboursee') THEN o.total ELSE 0 END),0) AS spent, MAX(o.created_at) AS last_order
      FROM customers c LEFT JOIN orders o ON o.customer_id = c.id AND o.test = 0 WHERE ${w} GROUP BY c.id ORDER BY last_order DESC LIMIT 500`).bind(...args).all();
    return json(200, { customers: rows.results });
  }
  if ((m = path.match(/^customers\/(\d+)$/)) && method === "GET") {
    const c = await env.DB.prepare(`SELECT * FROM customers WHERE id = ?1`).bind(+m[1]).first();
    if (!c) return bad(404, "customer");
    const o = await env.DB.prepare(`SELECT id, created_at, total, status, pay_status FROM orders WHERE customer_id = ?1 ORDER BY created_at DESC`).bind(+m[1]).all();
    return json(200, { customer: c, orders: o.results.map(x => ({ ...x, status_label: STATUSES[x.status] })) });
  }
  if ((m = path.match(/^customers\/(\d+)\/forget$/)) && method === "POST") {
    const id = +m[1];
    await env.DB.batch([
      env.DB.prepare(`UPDATE customers SET name = 'Client supprimé', phone = NULL, email = NULL, address = NULL, forgotten = 1 WHERE id = ?1`).bind(id),
      env.DB.prepare(`UPDATE orders SET name = 'Client supprimé', phone = NULL, email = NULL, address = NULL, note = NULL WHERE customer_id = ?1`).bind(id)
    ]);
    await log(env, me.email, "customer_forget", { id });
    return json(200, { ok: true });
  }
  if (path === "customers.csv" && method === "GET") {
    const rows = await env.DB.prepare(`SELECT c.name, c.phone, c.email, c.address, c.created_at, COUNT(o.id) AS orders,
      COALESCE(SUM(CASE WHEN o.pay_status = 'payee' AND o.status NOT IN ('annulee','remboursee') THEN o.total ELSE 0 END),0) AS spent, MAX(o.created_at) AS last_order
      FROM customers c LEFT JOIN orders o ON o.customer_id = c.id AND o.test = 0 WHERE c.forgotten = 0 GROUP BY c.id ORDER BY c.created_at`).all();
    const cell = v => { let s = String(v == null ? "" : v); if (/^[=+\-@]/.test(s)) s = "'" + s; return '"' + s.replace(/"/g, '""') + '"'; };
    const csv = "﻿Nom;Téléphone;E-mail;Adresse;Client depuis;Commandes;Total payé (€);Dernière commande\n" +
      rows.results.map(r => [r.name, r.phone, r.email, r.address, (r.created_at || "").slice(0, 10), r.orders, (r.spent / 100).toFixed(2).replace(".", ","), (r.last_order || "").slice(0, 10)].map(cell).join(";")).join("\n");
    await log(env, me.email, "customers_export", { n: rows.results.length });
    return new Response(csv, { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="clients-darlin-${new Date().toISOString().slice(0, 10)}.csv"`, "Cache-Control": "no-store" } });
  }


  /* ----- produits, stock, photos ----- */
  if (path === "products" && method === "GET") {
    const c = await readCatalog(env, request);
    const st = await readSettings(env, request).catch(() => ({}));
    return json(200, { products: c.products, source: c.source, updated: c.updated || null, categories: (st.categories || []).map(x => ({ id: x.id, fr: x.fr })) });
  }
  if (path === "products/history" && method === "GET") {
    const l = await env.DL.list({ prefix: "cathist:" });
    return json(200, { versions: l.keys.map(k => ({ key: k.name, ...(k.metadata || {}) })).sort((a, b) => (b.at || "").localeCompare(a.at || "")).slice(0, 100) });
  }
  if (path === "products/restore" && method === "POST") {
    const key = String(body.key || "");
    if (!/^cathist:[0-9TZ:.\-]+$/.test(key)) return bad(400, "key");
    const v = await env.DL.get(key, "json");
    if (!v || !Array.isArray(v.products)) return bad(404, "version");
    await writeCatalog(env, v.products, me.email, "Restauration de la version du " + key.slice(8, 24));
    await log(env, me.email, "catalog_restore", { key });
    return json(200, { ok: true });
  }
  if ((m = path.match(/^products\/([a-z0-9]+(?:-[a-z0-9]+)*)(\/quick)?$/)) && method === "POST" && m[1].length <= 60) {
    const pid = m[1];
    const c = await readCatalog(env, request);
    const list = c.products.map(x => ({ ...x }));
    const i = list.findIndex(x => x.id === pid);
    if (m[2]) { // changement rapide depuis la liste : stock, en ligne, coup de cœur
      if (i < 0) return bad(404, "product");
      const p = list[i], ch = {};
      if (body.stock !== undefined) { const v = parseStock(body.stock); if (v === false) return bad(400, "stock"); p.stock = v; ch.stock = v; }
      if (body.active !== undefined) { p.active = !!body.active; ch.active = p.active; }
      if (body.star !== undefined) { p.star = !!body.star; ch.star = p.star; }
      await writeCatalog(env, list, me.email, "Modification rapide " + pid, c.source === "static" && c.products);
      await log(env, me.email, "product_quick", { id: pid, ...ch });
      return json(200, { ok: true, product: p });
    }
    if (body.create && i >= 0) return bad(409, "exists");
    if (!body.create && i < 0) return bad(404, "product");
    const v = cleanProduct(body.product, pid);
    if (v.error) return bad(400, v.error);
    const old = i >= 0 ? list[i] : {};
    const next = { ...old, ...v.p };
    if (!body.create && !body.stockTouched) next.stock = old.stock === undefined ? null : old.stock;
    if (i >= 0) list[i] = next; else list.push(next);
    await writeCatalog(env, list, me.email, (body.create ? "Création " : "Modification ") + pid, c.source === "static" && c.products);
    await log(env, me.email, body.create ? "product_create" : "product_save", { id: pid });
    return json(200, { ok: true, product: next });
  }
  if (path === "media" && method === "GET") {
    const l = await env.DL.list({ prefix: "media:" });
    return json(200, { media: l.keys.map(k => ({ id: k.name.slice(6), url: "/media/" + k.name.slice(6), ...(k.metadata || {}) })).sort((a, b) => (b.at || "").localeCompare(a.at || "")) });
  }
  if (path === "media" && method === "POST") {
    const type = String(body.type || ""), ext = { "image/webp": "webp", "image/jpeg": "jpg", "image/png": "png" }[type];
    if (!ext) return bad(400, "type");
    let bin;
    try { bin = Uint8Array.from(atob(String(body.data || "")), ch => ch.charCodeAt(0)); } catch (e) { return bad(400, "data"); }
    if (!bin.length || bin.length > 5 * 1024 * 1024) return bad(400, "size");
    const id = randomHex(8) + "." + ext;
    const meta = { name: clip(body.name, 80), type, size: bin.length, w: +body.w || 0, h: +body.h || 0, at: now() };
    await env.DL.put("media:" + id, bin, { metadata: meta });
    await log(env, me.email, "media_upload", { id, name: meta.name });
    return json(200, { ok: true, id, url: "/media/" + id, ...meta });
  }



  /* ----- promotions ----- */
  if (path === "promos" && method === "GET") {
    const p = await readPromos(env, request);
    return json(200, { promos: p.promos, source: p.source, updated: p.updated || null });
  }
  if (path === "promos/history" && method === "GET") {
    const l = await env.DL.list({ prefix: "promohist:" });
    return json(200, { versions: l.keys.map(k => ({ key: k.name, ...(k.metadata || {}) })).sort((a, b) => (b.at || "").localeCompare(a.at || "")).slice(0, 100) });
  }
  if (path === "promos/restore" && method === "POST") {
    const key = String(body.key || "");
    if (!/^promohist:[0-9TZ:.\-]+$/.test(key)) return bad(400, "key");
    const v = await env.DL.get(key, "json"); if (!v || !Array.isArray(v.promos)) return bad(404, "version");
    await writePromos(env, v.promos, me.email, "Restauration de la version du " + key.slice(10, 26));
    await log(env, me.email, "promos_restore", { key });
    return json(200, { ok: true });
  }
  if ((m = path.match(/^promos\/([a-z0-9]+(?:-[a-z0-9]+)*)$/)) && method === "POST" && m[1].length <= 50) {
    const cur = await readPromos(env, request), list = cur.promos.map(x => ({ ...x }));
    const i = list.findIndex(x => x.id === m[1]);
    if (body.quick) { if (i < 0) return bad(404, "promo"); list[i].active = !!body.active; }
    else {
      if (body.create && i >= 0) return bad(409, "exists");
      if (!body.create && i < 0) return bad(404, "promo");
      const v = cleanPromo({ ...body.promo, id: m[1] });
      if (v.error) return bad(400, v.error + (v.field ? ":" + v.field : ""));
      if (v.promo.type === "code" && list.some((x, j) => j !== i && x.type === "code" && String(x.code).toUpperCase() === v.promo.code)) return bad(409, "code_exists");
      if (i >= 0) list[i] = v.promo; else list.push(v.promo);
    }
    await writePromos(env, list, me.email, (body.create ? "Création " : "Modification ") + m[1], cur.source === "static" && cur.promos);
    await log(env, me.email, body.create ? "promo_create" : "promo_save", { id: m[1] });
    return json(200, { ok: true });
  }

  /* ----- catégories ----- */
  if (path === "categories" && method === "GET") {
    const [s, c] = await Promise.all([readSettings(env, request), readCatalog(env, request)]);
    const count = {}; c.products.forEach(p => { count[p.cat] = (count[p.cat] || 0) + 1; });
    return json(200, { categories: (s.categories || []).map(x => ({ ...x, n: count[x.id] || 0 })) });
  }
  if (path === "categories" && method === "POST") {
    const v = cleanCategories(body.categories);
    if (v.error) return bad(400, v.error);
    const c = await readCatalog(env, request);
    const missing = [...new Set(c.products.map(p => p.cat))].filter(id => !v.categories.some(x => x.id === id));
    if (missing.length) return bad(409, "cat_used:" + missing.join(","));
    await writeSettings(env, { categories: v.categories }, me.email);
    await log(env, me.email, "categories_save", { n: v.categories.length });
    return json(200, { ok: true });
  }

  /* ----- réglages : livraison, contact, cadeau, saison ----- */
  if (path === "relance/test" && method === "POST") {
    const r = await sendRelanceTest(env, "darlinmaison.amiens@gmail.com");
    return json(r.ok ? 200 : 502, r);
  }
  if (path === "settings" && method === "GET") {
    const s = await readSettings(env, request);
    return json(200, { shop: s.shop, season: s.season || { mode: "auto" } });
  }
  if (path === "settings" && method === "POST") {
    const v = cleanShop(body);
    if (v.error) return bad(400, v.error + (v.field ? ":" + v.field : ""));
    await writeSettings(env, v.settings, me.email);
    await log(env, me.email, "settings_save", null);
    return json(200, { ok: true });
  }

  /* ----- mise en page de la boutique : accueil, menu, pages, bandeau ----- */
  if (path === "site" && method === "GET") {
    const st = await env.ASSETS.fetch(new URL("/settings.json", request.url)).then(r => r.json()).catch(() => ({}));
    const h = st.hero || {}, plain = x => String(x || "").replace(/<br\s*\/?>/g, "\n").replace(/<\/?em>/g, "*").replace(/<[^>]+>/g, "");
    return json(200, { site: await readSite(env), defaults: {
      hero: { title_fr: plain(h.title_fr), title_en: plain(h.title_en), title_ar: plain(h.title_ar), text_fr: h.text_fr || "", text_en: h.text_en || "", text_ar: h.text_ar || "",
        caption_fr: h.caption_fr || "", caption_en: h.caption_en || "", caption_ar: h.caption_ar || "", image1: h.image1 || "" },
      topbar: st.topbar || {} } });
  }
  if (path === "site" && method === "POST") {
    const v = cleanSite(body.site);
    if (v.error) return bad(400, v.error);
    await writeSite(env, v.site, me.email, clip(body.note, 80) || "Mise en page");
    await log(env, me.email, "site_save", { part: clip(body.note, 80) });
    return json(200, { ok: true, site: v.site });
  }
  if (path === "site/history" && method === "GET") {
    const l = await env.DL.list({ prefix: "sitehist:" });
    return json(200, { versions: l.keys.map(k => ({ key: k.name, ...(k.metadata || {}) })).sort((a, b) => (b.at || "").localeCompare(a.at || "")).slice(0, 100) });
  }
  if (path === "site/restore" && method === "POST") {
    const key = String(body.key || "");
    if (!/^sitehist:[0-9TZ:.\-]+$/.test(key)) return bad(400, "key");
    const v = await env.DL.get(key, "json");
    if (!v) return bad(404, "version");
    const c = cleanSite(v); if (c.error) return bad(400, c.error);
    await writeSite(env, c.site, me.email, "Restauration de la version du " + key.slice(9, 25));
    await log(env, me.email, "site_restore", { key });
    return json(200, { ok: true });
  }

  if (path === "activity" && method === "GET") {
    const rows = await env.DB.prepare(`SELECT at, admin, action, details FROM activity ORDER BY id DESC LIMIT 200`).all();
    return json(200, { activity: rows.results });
  }
  if (path === "backup" && method === "GET") {
    const out = { version: 1, exported_at: now() };
    for (const t of ["orders", "order_events", "customers", "activity"]) out[t] = (await env.DB.prepare(`SELECT * FROM ${t}`).all()).results;
    await log(env, me.email, "backup", null);
    return new Response(JSON.stringify(out), { headers: { "Content-Type": "application/json", "Content-Disposition": `attachment; filename="sauvegarde-darlin-${out.exported_at.slice(0, 10)}.json"`, "Cache-Control": "no-store" } });
  }
  return bad(404, "route");
}
