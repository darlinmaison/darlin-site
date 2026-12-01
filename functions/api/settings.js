// Réglages publics de la boutique (settings.json + livraison, contact, cadeau, saison modifiés dans /admin).
import { readSettings } from "../../cf/config.mjs";
export async function onRequestGet({ request, env }) {
  return new Response(JSON.stringify(await readSettings(env, request)), { headers: { "Content-Type": "application/json", "Cache-Control": "public, max-age=20" } });
}
