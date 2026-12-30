// Page produit lisible par Google : /p/<produit>. Même boutique, avec titre, description, photo et données produit dans le HTML.
import { readCatalog } from "../../cf/catalog.mjs";
import { ORIGIN, absImg, xesc, live, offerExtras } from "../../cf/seo.mjs";
export async function onRequestGet({ request, env, params }) {
  const id = String(params.id || "");
  const { products } = await readCatalog(env, request);
  const p = /^[a-z0-9-]{2,60}$/.test(id) && products.find(x => x.id === id && live(x));
  if (!p) return Response.redirect(ORIGIN + "/#tout", 302);
  let html = await env.ASSETS.fetch(new URL("/index.html", request.url)).then(r => r.text());
  const url = ORIGIN + "/p/" + p.id, title = `${p.fr.name} – ${Number(p.price) >= 15 ? "Livraison offerte" : "Livraison dès 3,90 €"} | Dar Lin Maison`;
  const desc = `${p.fr.short ? p.fr.short + ". " : ""}${p.fr.desc || ""}`.slice(0, 300);
  const imgs = [...new Set([...(p.variants || []).map(v => v.img), ...(p.extraImgs || [])].filter(Boolean))].map(absImg);
  const ld = { "@context": "https://schema.org", "@type": "Product", name: p.fr.name, description: desc, sku: p.id, image: imgs, brand: { "@type": "Brand", name: p.brand || "Dar Lin Maison" },
    offers: { "@type": "Offer", url, priceCurrency: "EUR", price: Number(p.price).toFixed(2), itemCondition: "https://schema.org/NewCondition",
      availability: p.stock === 0 ? "https://schema.org/OutOfStock" : "https://schema.org/InStock", seller: { "@type": "Organization", name: "Dar Lin Maison" }, ...offerExtras(p.price) } };
  const head = `<base href="/"><link rel="canonical" href="${xesc(url)}"><meta name="description" content="${xesc(desc)}">
<meta property="og:url" content="${xesc(url)}"><meta property="og:title" content="${xesc(title)}"><meta property="og:description" content="${xesc(desc)}">${imgs[0] ? `<meta property="og:image" content="${xesc(imgs[0])}">` : ""}<meta property="og:type" content="product">
<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, "\\u003c")}</script>`;
  html = html.replace(/<title>[^<]*<\/title>/, `<title>${xesc(title)}</title>`)
    .replace(/<meta name="description"[^>]*>\s*/i, "").replace(/<meta property="og:(title|description|image|type|url)"[^>]*>\s*/gi, "").replace(/<link rel="canonical"[^>]*>\s*/i, "")
    .replace(/<head>/i, "<head>\n" + head);
  return new Response(html, { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "public, max-age=300" } });
}
