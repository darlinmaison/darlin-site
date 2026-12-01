// Catalogue public de la boutique (version modifiée dans /admin si elle existe, sinon products.json).
import { readCatalog } from "../../cf/catalog.mjs";
export async function onRequestGet({ request, env }) {
  const c = await readCatalog(env, request);
  return new Response(JSON.stringify({ products: c.products }), { headers: { "Content-Type": "application/json", "Cache-Control": "public, max-age=20" } });
}
