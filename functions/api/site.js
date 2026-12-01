// Mise en page publique de la boutique (accueil, menu, pages, bandeau).
import { readSite } from "../../cf/site.mjs";
export async function onRequestGet({ env }) {
  const s = await readSite(env);
  delete s.by;
  return new Response(JSON.stringify({ site: s }), { headers: { "Content-Type": "application/json", "Cache-Control": "public, max-age=20" } });
}
