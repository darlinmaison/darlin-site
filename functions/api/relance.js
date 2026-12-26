// Désinscription en un clic des e-mails de relance (lien en bas de l'e-mail).
import { sign, takeMail } from "../../cf/relance.mjs";
const page = (msg) => new Response(`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Dar Lin Maison</title><div style="font-family:Arial,sans-serif;max-width:480px;margin:60px auto;text-align:center;color:#0b2545"><p style="letter-spacing:2px">DAR LIN MAISON</p><p>${msg}</p><p><a href="/" style="color:#0b2545">Retour à la boutique</a></p></div>`, { headers: { "Content-Type": "text/html; charset=utf-8" } });
export async function onRequestGet({ request, env }) {
  const u0 = new URL(request.url);
  if (u0.searchParams.get("mail")) {
    const m = await takeMail(env, u0.searchParams.get("mail"), u0.searchParams.get("t") || "");
    return new Response(JSON.stringify(m || { error: "not_found" }), { status: m ? 200 : 404, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });
  }
  const u = new URL(request.url), email = String(u.searchParams.get("stop") || "").toLowerCase().slice(0, 120), t = u.searchParams.get("t") || "";
  if (!email || !env.DL || t !== await sign(env, email)) return page("Lien invalide.");
  await env.DL.put("nomail:" + email, "1");
  return page("C'est noté : vous ne recevrez plus d'e-mail de relance de notre part.");
}
export const onRequestPost = onRequestGet;
