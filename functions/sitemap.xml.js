// Plan du site pour Google : accueil + une page par produit en ligne.
import { readCatalog } from "../cf/catalog.mjs";
import { ORIGIN, xesc, live } from "../cf/seo.mjs";
export async function onRequestGet({ request, env }) {
  const c = await readCatalog(env, request);
  const lm = (c.updated || new Date().toISOString()).slice(0, 10);
  const urls = [`<url><loc>${ORIGIN}/</loc><changefreq>daily</changefreq><priority>1.0</priority></url>`,
    ...c.products.filter(live).map(p => `<url><loc>${xesc(ORIGIN + "/p/" + p.id)}</loc><lastmod>${lm}</lastmod><changefreq>weekly</changefreq><priority>0.8</priority></url>`)];
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>`,
    { headers: { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "public, max-age=3600" } });
}
