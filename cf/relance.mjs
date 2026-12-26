// Envoi via Brevo (clé BREVO_KEY dans Cloudflare, ajoutée le 26/12/2026).
// Relance « panier abandonné » : UN seul e-mail, 1 h après une commande lancée mais non payée (moins de 24 h).
// Inactif tant que la clé BREVO_KEY n'est pas ajoutée dans Cloudflare (Variables et secrets).
// Le client peut refuser en un clic (lien en bas de l'e-mail) ; il n'est alors plus jamais relancé.
import { ensureSchema, markPaidBySumup, now } from "./db.mjs";
import { sumup } from "./lib.mjs";
const ORIGIN = "https://darlinmaison.fr";
const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const eur = c => (c / 100).toFixed(2).replace(".", ",") + " €";

export const GAS_URL = "";   // URL de l'Apps Script (Gmail de la boutique)
export async function sign(env, email) {
  const k = await crypto.subtle.importKey("raw", new TextEncoder().encode(env.BREVO_KEY || env.SUMUP_API_KEY || "x"), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const s = await crypto.subtle.sign("HMAC", k, new TextEncoder().encode("stop:" + email));
  return [...new Uint8Array(s)].slice(0, 12).map(b => b.toString(16).padStart(2, "0")).join("");
}

export async function runRelance(env) {
  const gas = env.GAS_URL || GAS_URL;
  if ((!env.BREVO_KEY && !gas) || !env.DB || !env.DL) return { off: true };
  const last = +(await env.DL.get("relance:last")) || 0;
  if (Date.now() - last < 10 * 60e3) return { wait: true };
  await env.DL.put("relance:last", String(Date.now()));
  await ensureSchema(env);
  const from = new Date(Date.now() - 24 * 3600e3).toISOString(), to = new Date(Date.now() - 3600e3).toISOString();
  const { results } = await env.DB.prepare(`SELECT o.* FROM orders o WHERE o.pay_status = 'attente' AND o.status = 'attente' AND o.test = 0
      AND o.email LIKE '%@%' AND o.created_at BETWEEN ?1 AND ?2
      AND NOT EXISTS (SELECT 1 FROM order_events e WHERE e.order_id = o.id AND e.type = 'relance')
      AND NOT EXISTS (SELECT 1 FROM orders p WHERE p.email = o.email AND p.pay_status = 'payee' AND p.created_at >= o.created_at)
      ORDER BY o.created_at LIMIT 5`).bind(from, to).all();
  let sent = 0;
  const done = new Set();
  for (const o of results || []) {
    if (/test claude/i.test(o.name || "") || done.has(o.email) || !/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(o.email)) continue;
    if (await env.DL.get("nomail:" + o.email)) continue;
    // a-t-il finalement payé ?
    if (o.sumup_id) {
      const st = await sumup(env, "/v0.1/checkouts/" + encodeURIComponent(o.sumup_id), { method: "GET" }).catch(() => null);
      if (st && st.status === "PAID") { await markPaidBySumup(env, o.sumup_id); continue; }
    }
    // une seule relance par adresse et par semaine
    if (await env.DL.get("relanced:" + o.email)) continue;
    const items = JSON.parse(o.items || "[]");
    const first = String(o.name || "").split(" ")[0];
    const stop = `${ORIGIN}/api/relance?stop=${encodeURIComponent(o.email)}&t=${await sign(env, o.email)}`;
    const html = `<div style="font-family:Arial,sans-serif;max-width:520px;margin:auto;color:#0b2545;line-height:1.5">
<p style="text-align:center;font-size:20px;letter-spacing:2px;margin:20px 0">DAR LIN MAISON</p>
<p>Bonjour ${esc(first)},</p>
<p>Votre commande n'a pas été finalisée : le paiement ne nous est pas parvenu. Vos articles vous attendent encore.</p>
<table style="width:100%;border-collapse:collapse;margin:14px 0">${items.map(i => `<tr><td style="padding:8px 0;border-bottom:1px solid #eee"><a href="${ORIGIN}/p/${esc(i.id)}" style="color:#0b2545">${esc(i.q)} × ${esc(i.name)}${i.variant ? " – " + esc(i.variant) : ""}</a></td><td style="padding:8px 0;border-bottom:1px solid #eee;text-align:right">${eur(i.total)}</td></tr>`).join("")}
<tr><td style="padding:8px 0"><b>Total</b> (livraison comprise)</td><td style="padding:8px 0;text-align:right"><b>${eur(o.total)}</b></td></tr></table>
<p style="text-align:center;margin:22px 0"><a href="${ORIGIN}/?utm_source=relance#commande" style="background:#0b2545;color:#fff;padding:13px 26px;border-radius:8px;text-decoration:none;display:inline-block">Finaliser ma commande</a></p>
<p>Un souci pendant le paiement, une question sur un produit ? Répondez simplement à cet e-mail, nous vous aidons.</p>
<p>Belle journée,<br>Ahmad – Dar Lin Maison, Amiens</p>
<p style="font-size:11px;color:#888;margin-top:28px">Vous recevez ce message unique car vous avez commencé une commande sur darlinmaison.fr. <a href="${stop}" style="color:#888">Ne plus recevoir ce type d'e-mail</a>.</p></div>`;
    const mail = { to: o.email, name: o.name || "", subject: "Votre panier vous attend chez Dar Lin Maison", html, stop };
    let r;
    if (env.BREVO_KEY) {
      try { r = await fetch("https://api.brevo.com/v3/smtp/email", { method: "POST",
      headers: { "api-key": env.BREVO_KEY, "content-type": "application/json", accept: "application/json" },
      body: JSON.stringify({ sender: { name: "Dar Lin Maison", email: env.MAIL_FROM || "contact@darlinmaison.fr" }, replyTo: { email: "darlinmaison.amiens@gmail.com", name: "Dar Lin Maison" },
        to: [{ email: o.email, name: o.name || undefined }], subject: "Votre panier vous attend chez Dar Lin Maison", htmlContent: html,
        headers: { "List-Unsubscribe": `<${stop}>` } }) }); } catch (e) { r = { ok: false, status: 0, text: async () => e.message }; }
    } else {
      // Envoi par le Gmail de la boutique (Apps Script) : le script vient chercher l'e-mail signé, une seule fois
      await env.DL.put("relance-mail:" + o.id, JSON.stringify(mail), { expirationTtl: 3600 });
      try { r = await fetch(gas, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ id: o.id, t: await sign(env, "gas:" + o.id) }), redirect: "follow" }); }
      catch (e) { r = { ok: false, status: 0, text: async () => e.message }; }
    }
    const ok = r.ok; const errTxt = ok ? "" : String(await r.text().catch(() => "")).slice(0, 160);
    await env.DB.prepare(`INSERT INTO order_events (order_id, at, actor, type, data) VALUES (?1, ?2, 'site', 'relance', ?3)`)
      .bind(o.id, now(), JSON.stringify({ ok, status: r.status, via: env.BREVO_KEY ? "brevo" : "gmail", err: errTxt || undefined })).run();
    if (ok) { sent++; done.add(o.email); await env.DL.put("relanced:" + o.email, "1", { expirationTtl: 7 * 86400 }); }
    else console.error("relance", r.status, errTxt);
  }
  return { sent };
}

// Appelé par l'Apps Script : rend l'e-mail à envoyer (signé, une seule fois, valable 1 h)
export async function takeMail(env, id, t) {
  if (!id || !t || t !== await sign(env, "gas:" + id)) return null;
  const m = await env.DL.get("relance-mail:" + id);
  if (!m) return null;
  await env.DL.delete("relance-mail:" + id);
  return JSON.parse(m);
}

// Test depuis l'admin : envoie un exemple de relance à l'adresse de la boutique
export async function sendRelanceTest(env, to) {
  if (!env.BREVO_KEY) return { ok: false, error: "no_key" };
  const html = `<div style="font-family:Arial,sans-serif;max-width:520px;margin:auto;color:#0b2545;line-height:1.5"><p style="text-align:center;font-size:20px;letter-spacing:2px">DAR LIN MAISON</p><p>Bonjour,</p><p>Ceci est un <b>e-mail de test</b> de la relance « panier abandonné ». Les clients qui ne finalisent pas leur paiement recevront un e-mail de ce type, 1 h après leur commande.</p><p style="text-align:center"><a href="${ORIGIN}/#commande" style="background:#0b2545;color:#fff;padding:13px 26px;border-radius:8px;text-decoration:none;display:inline-block">Finaliser ma commande</a></p></div>`;
  const r = await fetch("https://api.brevo.com/v3/smtp/email", { method: "POST", headers: { "api-key": env.BREVO_KEY, "content-type": "application/json", accept: "application/json" },
    body: JSON.stringify({ sender: { name: "Dar Lin Maison", email: env.MAIL_FROM || "contact@darlinmaison.fr" }, replyTo: { email: "darlinmaison.amiens@gmail.com", name: "Dar Lin Maison" }, to: [{ email: to }], subject: "Test – relance panier Dar Lin Maison", htmlContent: html }) });
  return { ok: r.ok, status: r.status, body: String(await r.text()).slice(0, 200) };
}
