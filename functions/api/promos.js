// Promotions publiques de la boutique (version de /admin si elle existe, sinon promos.json).
import { readPromos } from "../../cf/config.mjs";
export async function onRequestGet({ request, env }) {
  const p = await readPromos(env, request);
  return new Response(JSON.stringify({ promos: p.promos }), { headers: { "Content-Type": "application/json", "Cache-Control": "public, max-age=20" } });
}
