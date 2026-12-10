// Catalogue public de la boutique (version modifiée dans /admin si elle existe, sinon products.json).
// Prix barré : uniquement s'il y a eu une vraie baisse. Le prix de référence affiché = le prix le plus bas
// pratiqué pendant les 30 jours précédant la baisse (art. L112-1-1 du Code de la consommation),
// calculé à partir de l'historique du catalogue (cathist:*). Rien d'inventé : sans historique, pas de prix barré.
import { readCatalog } from "../../cf/catalog.mjs";
const DAY = 86400000;
async function refPrices(env, products) {
  if (!env.DL) return {};
  const since = Date.now() - 30 * DAY;
  const out = {};
  try {
    const l = await env.DL.list({ prefix: "cathist:" });
    const keys = l.keys.map(k => k.name).filter(n => { const t = Date.parse(n.slice(8)); return t && t >= since; }).sort().slice(-60);
    if (!keys.length) return {};
    const snaps = await Promise.all(keys.map(k => env.DL.get(k, "json").catch(() => null)));
    const low = {};
    for (const s of snaps) for (const p of (s && s.products) || []) {
      const v = Number(p.price); if (!(v > 0)) continue;
      if (low[p.id] == null || v < low[p.id]) low[p.id] = v;
    }
    for (const p of products) {
      const r = low[p.id], now = Number(p.price);
      if (r != null && now > 0 && r > now) out[p.id] = r;
    }
  } catch (e) {}
  return out;
}
export async function onRequestGet({ request, env }) {
  const c = await readCatalog(env, request);
  const refs = await refPrices(env, c.products || []);
  const products = (c.products || []).map(p => refs[p.id] ? { ...p, ref: refs[p.id] } : p);
  return new Response(JSON.stringify({ products }), { headers: { "Content-Type": "application/json", "Cache-Control": "public, max-age=60" } });
}
