// Flux produits au format Google Merchant Center (fiches gratuites Google Shopping). À déclarer dans Merchant Center : https://darlinmaison.fr/feed.xml
import { readCatalog } from "../cf/catalog.mjs";
import { ORIGIN, absImg, xesc, live } from "../cf/seo.mjs";
export async function onRequestGet({ request, env }) {
  const c = await readCatalog(env, request);
  const items = c.products.filter(live).map(p => {
    const imgs = [...new Set([...(p.variants || []).map(v => v.img), ...(p.extraImgs || [])].filter(Boolean))].map(absImg);
    const desc = `${p.fr.short ? p.fr.short + ". " : ""}${p.fr.desc || ""}`.slice(0, 4900) || p.fr.name;
    return `<item><g:id>${xesc(p.id)}</g:id><title>${xesc(p.fr.name.slice(0, 150))}</title><description>${xesc(desc)}</description><link>${xesc(ORIGIN + "/p/" + p.id)}</link>
${imgs[0] ? `<g:image_link>${xesc(imgs[0])}</g:image_link>` : ""}${imgs.slice(1, 10).map(u => `<g:additional_image_link>${xesc(u)}</g:additional_image_link>`).join("")}
<g:availability>${p.stock === 0 ? "out_of_stock" : "in_stock"}</g:availability><g:price>${Number(p.price).toFixed(2)} EUR</g:price><g:condition>new</g:condition>
<g:brand>${xesc(p.brand || "Dar Lin Maison")}</g:brand><g:identifier_exists>no</g:identifier_exists>${p.group ? `<g:item_group_id>${xesc(p.group)}</g:item_group_id>` : ""}${p.size ? `<g:size>${xesc(p.size)}</g:size>` : ""}</item>`;
  });
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0"><channel><title>Dar Lin Maison</title><link>${ORIGIN}</link><description>Linge de maison – Amiens</description>\n${items.join("\n")}\n</channel></rss>`,
    { headers: { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "public, max-age=3600" } });
}
