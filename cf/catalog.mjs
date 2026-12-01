// Catalogue Dar Lin Maison : les produits modifiés dans /admin sont gardés dans Cloudflare KV (clé catalog:products).
// Tant que rien n'a été modifié dans /admin, le fichier products.json du site sert de catalogue.
const KEY = "catalog:products";

export async function readCatalog(env, request) {
  if (env.DL) {
    const v = await env.DL.get(KEY, "json");
    if (v && Array.isArray(v.products)) return { ...v, source: "kv" };
  }
  const r = await env.ASSETS.fetch(new URL("/products.json", request.url));
  const j = await r.json();
  return { products: j.products || [], source: "static" };
}

// Écrit le catalogue en gardant l'ancienne version 90 jours (historique / restauration).
// fromStatic : catalogue d'origine (fichier du site), gardé lui aussi lors de la toute première modification.
export async function writeCatalog(env, products, actor, note, fromStatic) {
  const prev = await env.DL.get(KEY) || (fromStatic ? JSON.stringify({ products: fromStatic }) : null);
  const at = new Date().toISOString();
  if (prev) await env.DL.put("cathist:" + at, prev, { expirationTtl: 86400 * 90, metadata: { by: actor, note: String(note || "").slice(0, 120), at } });
  const out = { products, updated: at, by: actor };
  await env.DL.put(KEY, JSON.stringify(out));
  return out;
}

// Ajuste le stock des produits suivis (stock numérique). sign = -1 pour une vente, +1 pour une annulation.
// Ne fait rien si le catalogue n'est pas encore géré depuis /admin (aucun stock suivi dans ce cas).
export async function adjustStock(env, items, sign) {
  if (!env.DL) return false;
  const v = await env.DL.get(KEY, "json");
  if (!v || !Array.isArray(v.products)) return false;
  let changed = false;
  for (const it of items || []) {
    const p = v.products.find(x => x.id === it.id);
    if (p && typeof p.stock === "number") { p.stock = Math.max(0, p.stock + sign * (it.q || 0)); changed = true; }
  }
  if (changed) await env.DL.put(KEY, JSON.stringify(v));
  return changed;
}

// Vérifie qu'aucune ligne ne dépasse le stock disponible (toutes couleurs confondues).
export function stockProblem(lines) {
  const need = {};
  for (const l of lines) need[l.product.id] = (need[l.product.id] || 0) + l.q;
  for (const l of lines) {
    const s = l.product.stock;
    if (typeof s === "number" && need[l.product.id] > s) return { id: l.product.id, available: s };
  }
  return null;
}
