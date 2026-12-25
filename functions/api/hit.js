// Comptage anonyme de la boutique : un total par jour et par étape. Ni adresse IP, ni identifiant, ni cookie.
import { ensureSchema } from "../../cf/db.mjs";
import { runRelance } from "../../cf/relance.mjs";
const KINDS = ["visite", "produit", "panier", "commande", "ck_infos", "ck_erreur", "ck_valide", "paiement", "carte_refus", "paye"];
const SOURCES = [["google", /google\./], ["facebook", /facebook\.|fb\./], ["instagram", /instagram\./], ["leboncoin", /leboncoin\./], ["tiktok", /tiktok\./], ["vinted", /vinted\./], ["pinterest", /pinterest\./], ["bing", /bing\./]];
const none = () => new Response(null, { status: 204 });
export async function onRequestPost({ request, env, waitUntil }) {
  try { waitUntil(runRelance(env).catch(e => console.error("relance", e.message))); } catch (e) {}
  const b = await request.json().catch(() => ({}));
  if (!env.DB || !KINDS.includes(b.k) || /bot|crawl|spider|headless|lighthouse/i.test(request.headers.get("user-agent") || "")) return none();
  const day = new Date().toISOString().slice(0, 10), keys = [b.k];
  if (b.k === "visite") {
    const own = new URL(request.url).hostname; let host = "";
    try { host = new URL(String(b.r || "")).hostname; } catch (e) {}
    const u = String(b.u || "").toLowerCase().slice(0, 40);
    const s = SOURCES.find(([n, re]) => n === u || re.test(host));
    keys.push("src:" + (s ? s[0] : host && host !== own ? "autre" : "direct"));
  }
  try {
    await ensureSchema(env);
    await env.DB.batch(keys.map(k => env.DB.prepare("INSERT INTO hits (day, k, n) VALUES (?1, ?2, 1) ON CONFLICT(day, k) DO UPDATE SET n = n + 1").bind(day, k)));
  } catch (e) { console.error("hit", e.message); }
  return none();
}
