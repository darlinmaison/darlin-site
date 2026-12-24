// Crée un paiement SumUp. Le total est recalculé ici (le navigateur ne décide pas du prix).
// La commande est aussi enregistrée dans la base (statut « En attente de paiement »).
import { E, loadData, sumup, json } from "../../cf/lib.mjs";
import { recordOrder } from "../../cf/db.mjs";
import { stockProblem } from "../../cf/catalog.mjs";
export async function onRequestPost({ request, env }) {
  try {
    const { cart, mode, code, customer, lang, embed } = await request.json().catch(() => ({}));
    if (!Array.isArray(cart) || !cart.length || cart.length > 50) return json(400, { error: "cart" });
    const data = await loadData(env, request);
    const r = E.compute(cart, data, { mode, code });
    if (r.total < 100) return json(400, { error: "amount" });
    const sp = stockProblem(r.lines);
    if (sp) return json(409, { error: "stock", ...sp });
    const reference = "DL-" + Date.now().toString(36).toUpperCase();
    const desc = r.lines.map(l => `${l.q}x ${l.product.fr.name}`).join(", ").slice(0, 200);
    const base = {
      checkout_reference: reference, amount: +(r.total / 100).toFixed(2), currency: "EUR",
      merchant_code: env.SUMUP_MERCHANT_CODE,
      description: `Dar Lin ${reference} – ${desc} – ${((customer && customer.name) || "").slice(0, 60)} ${((customer && customer.phone) || "").slice(0, 20)}`
    };
    // Page de paiement hébergée par SumUp (carte, Apple Pay, Google Pay), retour automatique sur le site.
    const origin = new URL(request.url).origin;
    let c;
    // Formulaire carte intégré au site (widget SumUp) : pas de redirection vers une page externe.
    if (embed) c = await sumup(env, "/v0.1/checkouts", { method: "POST", body: JSON.stringify({ ...base, redirect_url: `${origin}/?paiement=${encodeURIComponent(reference)}` }) });
    else try {
      c = await sumup(env, "/v0.1/checkouts", { method: "POST", body: JSON.stringify({ ...base,
        redirect_url: `${origin}/?paiement=${encodeURIComponent(reference)}`, hosted_checkout: { enabled: true } }) });
    } catch (e) {
      console.error("hosted", e.message, JSON.stringify(e.body || {}));
      c = await sumup(env, "/v0.1/checkouts", { method: "POST", body: JSON.stringify({ ...base, checkout_reference: reference + "-W" }) });
    }
    try {
      await recordOrder(env, { reference, r, mode: r.mode, code: r.code && r.code.ok ? code : null, customer, payMethod: "carte", status: "attente", payStatus: "attente",
        sumupId: c.id, lang, giftName: data.settings.shop && data.settings.shop.giftFrom > 0 ? data.settings.shop.gift_fr : null });
    } catch (e) { console.error("db", e.message); }
    return json(200, { checkoutId: c.id, reference, total: r.total, url: c.hosted_checkout_url || null });
  } catch (e) {
    console.error(e.message, JSON.stringify(e.body || {}));
    return json(500, { error: "payment", detail: String(e.message || "").slice(0, 60) });
  }
}
export const onRequest = () => json(405, { error: "method" });
