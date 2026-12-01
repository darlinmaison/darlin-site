// Commande « paiement à la remise » (WhatsApp) : recalcule le total et l'enregistre dans la base, renvoie la référence.
import { E, loadData, json } from "../../cf/lib.mjs";
import { recordOrder, orderStock } from "../../cf/db.mjs";
import { stockProblem } from "../../cf/catalog.mjs";
export async function onRequestPost({ request, env }) {
  try {
    const { ref, cart, mode, code, customer, lang, hp } = await request.json().catch(() => ({}));
    if (hp) return json(200, { reference: "DL-0" });
    if (!Array.isArray(cart) || !cart.length || cart.length > 50) return json(400, { error: "cart" });
    if (!customer || !String(customer.name || "").trim() || String(customer.phone || "").replace(/\D/g, "").length < 9) return json(400, { error: "customer" });
    const ip = request.headers.get("cf-connecting-ip") || "x";
    if (env.DL) { const k = "rlo:" + ip, n = +(await env.DL.get(k) || 0); if (n >= 5) return json(429, { error: "wait" }); await env.DL.put(k, String(n + 1), { expirationTtl: 600 }); }
    const data = await loadData(env, request);
    const r = E.compute(cart, data, { mode, code });
    if (!r.lines.length) return json(400, { error: "cart" });
    const sp = stockProblem(r.lines);
    if (sp) return json(409, { error: "stock", ...sp });
    let reference = /^DL-[A-Z0-9]{8,16}$/.test(String(ref || "")) ? ref : "DL-" + Date.now().toString(36).toUpperCase();
    const exists = env.DB ? await env.DB.prepare("SELECT 1 FROM orders WHERE id = ?1").bind(reference).first().catch(() => null) : null;
    if (exists) reference = "DL-" + Date.now().toString(36).toUpperCase() + "X";
    await recordOrder(env, { reference, r, mode: r.mode, code: r.code && r.code.ok ? code : null, customer, payMethod: "remise", status: "nouvelle", payStatus: "a_la_remise",
      lang, giftName: data.settings.shop && data.settings.shop.giftFrom > 0 ? data.settings.shop.gift_fr : null });
    await orderStock(env, reference, "out", "site").catch(e => console.error("stock", e.message));
    return json(200, { reference, total: r.total });
  } catch (e) {
    console.error(e.message);
    return json(500, { error: "order" });
  }
}
export const onRequest = () => json(405, { error: "method" });
