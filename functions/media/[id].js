// Photos ajoutées depuis /admin (Médias), gardées dans Cloudflare KV.
export async function onRequestGet({ params, env }) {
  const id = String(params.id || "");
  if (!/^[a-z0-9]{8,24}\.(webp|jpg|png)$/.test(id) || !env.DL) return new Response("", { status: 404 });
  const { value, metadata } = await env.DL.getWithMetadata("media:" + id, "arrayBuffer");
  if (!value) return new Response("", { status: 404 });
  return new Response(value, { headers: { "Content-Type": (metadata && metadata.type) || "image/webp", "Cache-Control": "public, max-age=31536000, immutable" } });
}
