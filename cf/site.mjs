// Mise en page de la boutique (accueil, menu, pages, bandeau), modifiée dans /admin et gardée dans Cloudflare KV.
const KEY = "site:layout";
export const HOME_IDS = ["hero", "trust", "season", "cats", "best", "why", "small", "story", "recent", "market", "reviews", "seo", "join"];
export const IMG_RX = /^(img\/[A-Za-z0-9._\-\/]{1,120}|\/media\/[a-z0-9]{8,24}\.(webp|jpg|png))$/;
export const HREF_RX = /^(#[a-z0-9-]{1,80}|https:\/\/[^\s"'<>]{3,300})$/;
const LANGS = ["fr", "en", "ar"];
const clip = (v, n) => String(v == null ? "" : v).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "").trim().slice(0, n);

export async function readSite(env) {
  if (!env.DL) return {};
  return (await env.DL.get(KEY, "json")) || {};
}
export async function writeSite(env, site, actor, note) {
  const prev = await env.DL.get(KEY);
  const at = new Date().toISOString();
  if (prev) await env.DL.put("sitehist:" + at, prev, { expirationTtl: 86400 * 90, metadata: { by: actor, note: String(note || "").slice(0, 120), at } });
  await env.DL.put(KEY, JSON.stringify({ ...site, updated: at, by: actor }));
}
const tri = (o, key, n) => Object.fromEntries(LANGS.map(l => [key + "_" + l, clip(o && o[key + "_" + l], n)]));

// Vérifie et nettoie la mise en page envoyée par l'administration. Renvoie { site } ou { error }.
export function cleanSite(b) {
  if (!b || typeof b !== "object") return { error: "site" };
  const out = {};
  if (Array.isArray(b.home)) {
    if (b.home.length > 40) return { error: "home" };
    out.home = [];
    for (const x of b.home) {
      if (x && HOME_IDS.includes(x.id) && !x.type) { out.home.push({ id: x.id, on: x.on !== false }); continue; }
      if (!x || !["banner", "products", "text"].includes(x.type)) return { error: "block" };
      const blk = { type: x.type, uid: /^[a-z0-9]{4,12}$/.test(String(x.uid)) ? x.uid : Math.random().toString(36).slice(2, 10), on: x.on !== false,
        ...tri(x, "eyebrow", 60), ...tri(x, "title", 120), ...tri(x, "text", 4000) };
      if (x.type === "banner") {
        blk.image = clip(x.image, 160); if (blk.image && !IMG_RX.test(blk.image)) return { error: "image" };
        Object.assign(blk, tri(x, "btn", 40)); blk.link = clip(x.link, 300); if (blk.link && !HREF_RX.test(blk.link)) return { error: "link" };
      }
      if (x.type === "products") blk.ids = (Array.isArray(x.ids) ? x.ids : []).map(i => clip(i, 60)).filter(i => /^[a-z0-9]+(-[a-z0-9]+)*$/.test(i)).slice(0, 12);
      out.home.push(blk);
    }
  }
  if (b.hero && typeof b.hero === "object") {
    out.hero = { ...tri(b.hero, "title", 120), ...tri(b.hero, "text", 400), ...tri(b.hero, "caption", 120), image1: clip(b.hero.image1, 160) };
    if (out.hero.image1 && !IMG_RX.test(out.hero.image1)) return { error: "image" };
  }
  if (Array.isArray(b.nav)) {
    if (b.nav.length > 12) return { error: "nav" };
    out.nav = [];
    for (const n of b.nav) {
      const it = { ...tri(n, "label", 40), href: clip(n && n.href, 300), on: !n || n.on !== false };
      if (!it.label_fr || !HREF_RX.test(it.href)) return { error: "nav_item" };
      out.nav.push(it);
    }
  }
  if (b.topbar && typeof b.topbar === "object") {
    out.topbar = Object.fromEntries(LANGS.map(l => [l, (Array.isArray(b.topbar[l]) ? b.topbar[l] : []).map(x => clip(x, 120)).filter(Boolean).slice(0, 6)]));
  }
  if (Array.isArray(b.pages)) {
    if (b.pages.length > 30) return { error: "pages" };
    out.pages = []; const seen = new Set();
    for (const pg of b.pages) {
      const slug = clip(pg && pg.slug, 50);
      if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug) || seen.has(slug)) return { error: "slug" };
      seen.add(slug);
      const it = { slug, on: pg.on !== false, footer: !!pg.footer, ...tri(pg, "title", 120), ...tri(pg, "body", 20000) };
      if (!it.title_fr) return { error: "page_title" };
      out.pages.push(it);
    }
  }
  return { site: out };
}
