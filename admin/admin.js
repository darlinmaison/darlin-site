/* Dar Lin Maison – Administration : connexion, tableau de bord, commandes, clients, produits, stock, photos, journal, sauvegarde */
(() => {
const $ = s => document.querySelector(s);
const app = $("#app");
const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const eur = c => (Number(c || 0) / 100).toLocaleString("fr-FR", { style: "currency", currency: "EUR" });
const dt = s => s ? new Date(s).toLocaleString("fr-FR", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "";
const d = s => s ? new Date(s).toLocaleDateString("fr-FR") : "";
const MODES = { market: "Retrait au marché", home: "Livraison Amiens", relay: "Point relais Mondial Relay", colissimo: "Colissimo à domicile" };
const PAY = { carte: "Carte (SumUp)", remise: "À la remise" };
const PAYST = { payee: "Payée", attente: "En attente", a_la_remise: "À encaisser", remboursee: "Remboursée" };
const SELLER = { name: "Dar Lin Maison – Ahmad TAMIM, entrepreneur individuel (EI)", addr: "21 rue d'Allonville, 80080 Amiens", ids: "SIRET 938 397 502 00023 – RCS Amiens 938 397 502", vat: "TVA non applicable, art. 293 B du CGI" };
let ME = null, STATUSES = {};

async function api(path, opts = {}) {
  const res = await fetch("/api/admin/" + path, { method: opts.method || "GET", credentials: "same-origin",
    headers: opts.body ? { "Content-Type": "application/json", "X-DL-Admin": "1" } : (opts.method && opts.method !== "GET" ? { "X-DL-Admin": "1" } : {}),
    body: opts.body ? JSON.stringify(opts.body) : undefined });
  const data = await res.json().catch(() => ({}));
  if (res.status === 401 && path !== "login") { ME = null; render(); throw new Error("auth"); }
  if (!res.ok) { const e = new Error(data.error || "erreur"); e.code = data.error; e.status = res.status; throw e; }
  return data;
}
function toast(msg) { const t = document.createElement("div"); t.className = "toast"; t.textContent = msg; document.body.appendChild(t); setTimeout(() => t.remove(), 2600); }
const ERR = { login: "E-mail ou mot de passe incorrect.", locked: "Trop d'essais. Réessayez dans 15 minutes.", wait: "Trop d'essais. Patientez quelques minutes.",
  code: "Code d'installation incorrect.", password: "Le mot de passe doit faire au moins 10 caractères.", email: "Adresse e-mail invalide.", current: "Mot de passe actuel incorrect.",
  db_missing: "La base de données n'est pas encore branchée.", no_setup_code: "Le code d'installation n'est pas configuré dans Cloudflare.", already: "Un administrateur existe déjà." };
const errMsg = e => ERR[e.code] || "Une erreur est survenue (" + esc(e.message) + ").";

/* ---------- connexion / installation ---------- */
async function boot() {
  try { const s = await api("state"); ME = s.admin; if (!ME && s.needsSetup) return setupView(s); }
  catch (e) { if (e.code === "db_missing") { app.innerHTML = `<div class="auth"><div class="card"><h1>Administration</h1><p>${ERR.db_missing}</p></div></div>`; return; } }
  render();
}
function setupView(s) {
  app.innerHTML = `<div class="auth"><div class="card"><h1>Première connexion</h1>
    <p class="muted small">Créez le compte propriétaire. Le code d'installation est celui que vous avez enregistré dans Cloudflare (ADMIN_SETUP).</p>
    ${s.setupEnabled ? "" : `<p class="err">${ERR.no_setup_code}</p>`}
    <form id="f"><label>Code d'installation</label><input name="code" type="password" required autocomplete="off">
    <label>Votre nom</label><input name="name" required autocomplete="name">
    <label>E-mail</label><input name="email" type="email" required autocomplete="username">
    <label>Mot de passe (10 caractères minimum)</label><input name="password" type="password" required minlength="10" autocomplete="new-password">
    <p class="err" id="e" hidden></p><p style="margin-top:16px"><button class="btn">Créer mon compte</button></p></form></div></div>`;
  $("#f").onsubmit = async ev => { ev.preventDefault(); const f = new FormData(ev.target);
    try { await api("setup", { method: "POST", body: Object.fromEntries(f) }); await api("login", { method: "POST", body: { email: f.get("email"), password: f.get("password") } }); boot(); }
    catch (e) { $("#e").hidden = false; $("#e").innerHTML = errMsg(e); } };
}
function loginView() {
  app.innerHTML = `<div class="auth"><div class="card"><h1>Dar Lin Maison</h1><p class="muted">Administration</p>
    <form id="f"><label>E-mail</label><input name="email" type="email" required autocomplete="username">
    <label>Mot de passe</label><input name="password" type="password" required autocomplete="current-password">
    <p class="err" id="e" hidden></p><p style="margin-top:16px"><button class="btn">Se connecter</button></p></form></div></div>`;
  $("#f").onsubmit = async ev => { ev.preventDefault(); const f = new FormData(ev.target);
    try { const r = await api("login", { method: "POST", body: Object.fromEntries(f) }); ME = r.admin; render(); }
    catch (e) { $("#e").hidden = false; $("#e").innerHTML = errMsg(e); } };
}

/* ---------- mise en page ---------- */
const NAV = [["", "Tableau de bord", "▦"], ["commandes", "Commandes", "🧾"], ["clients", "Clients", "👥"], ["produits", "Produits", "🛏"], ["boutique", "Boutique", "🏠"], ["promos", "Promotions", "🏷"], ["photos", "Photos", "🖼"], ["journal", "Journal", "🕘"], ["parametres", "Paramètres", "⚙"]];
function shell(active, inner) {
  return `<div class="layout"><aside class="side"><div class="brand">DAR LIN MAISON<small>Administration</small></div>
    ${NAV.map(([h, l, i]) => `<a href="#/${h}" class="${active === h ? "on" : ""}"><span>${i}</span>${l}</a>`).join("")}
    <div class="grow"></div><a href="/" target="_blank" rel="noopener">↗ Voir la boutique</a><a href="#" id="logout">⏻ Déconnexion</a></aside>
    <main class="main">${inner}</main></div>
    <nav class="mnav">${NAV.filter(n => !["journal", "photos", "clients", "promos"].includes(n[0])).map(([h, l, i]) => `<a href="#/${h}" class="${active === h ? "on" : ""}">${i}<br>${l}</a>`).join("")}</nav>`;
}
function bindShell() { const l = $("#logout"); if (l) l.onclick = async e => { e.preventDefault(); await api("logout", { method: "POST" }).catch(() => {}); ME = null; render(); }; }
async function render() {
  window.onbeforeunload = null;
  if (!ME) { try { const s = await api("state"); ME = s.admin; if (!ME) return s.needsSetup ? setupView(s) : loginView(); } catch (e) { return loginView(); } }
  const h = location.hash.replace(/^#\/?/, ""), [page, id] = h.split("/");
  const views = { "": dashboard, commandes: orders, commande: order, clients: customers, client: customer, produits: products, produit: product, versions: versions, photos: medias, boutique: boutique, "boutique-historique": boutiqueHistory, promos: promos, promo: promo, "promos-historique": promosHistory, categories: categories, journal: journal, parametres: settings };
  const ACTIVE = { commande: "commandes", client: "clients", produit: "produits", versions: "produits", "boutique-historique": "boutique", promo: "promos", "promos-historique": "promos", categories: "produits" };
  const fn = views[page] || dashboard;
  app.innerHTML = shell(page in views ? (ACTIVE[page] || page) : "", `<p class="muted">Chargement…</p>`); bindShell();
  try { await fn(id ? decodeURIComponent(id) : ""); } catch (e) { if (e.message !== "auth") $(".main").innerHTML = `<p class="err">${errMsg(e)}</p>`; }
}
const setMain = html => { $(".main").innerHTML = html; };
const pill = (s, label) => `<span class="pill ${esc(s)}">${esc(label || s)}</span>`;

/* ---------- tableau de bord ---------- */
async function dashboard() {
  const days = +(sessionStorage.getItem("dl_days") || 30);
  const r = await api("dashboard?days=" + days);
  const max = Math.max(1, ...r.daily.map(x => x.sales));
  const map = Object.fromEntries(r.daily.map(x => [x.day, x]));
  const series = []; for (let i = days - 1; i >= 0; i--) { const k = new Date(Date.now() - i * 864e5).toISOString().slice(0, 10); series.push([k, map[k] ? map[k].sales : 0, map[k] ? map[k].n : 0]); }
  setMain(`<div class="row"><h1>Bonjour ${esc((ME && ME.name) || "")}</h1><select id="days" class="right" style="width:auto">${[7, 30, 90, 365].map(n => `<option value="${n}" ${n === days ? "selected" : ""}>${n} derniers jours</option>`).join("")}</select></div>
    <div class="grid kpis">
      <div class="card kpi"><span>Ventes payées</span><b>${eur(r.sales)}</b></div>
      <div class="card kpi"><span>Commandes</span><b>${r.orders}</b><span>${r.paidOrders} payée${r.paidOrders>1?"s":""}</span></div>
      <div class="card kpi"><span>Panier moyen</span><b>${r.paidOrders ? eur(r.aov) : "—"}</b></div>
      <div class="card kpi"><span>À traiter maintenant</span><b>${r.pending}</b><span>${r.newCustomers} nouveau${r.newCustomers>1?"x":""} client${r.newCustomers>1?"s":""}</span></div>
    </div>
    <div class="grid two" style="margin-top:14px">
      <div class="card"><h2>Ventes par jour</h2>${r.daily.length ? `<div class="bars">${series.map(([k, v, n]) => `<i style="height:${Math.round(v / max * 100)}%" data-t="${d(k)} · ${eur(v)} · ${n} cde"></i>`).join("")}</div><div class="row small muted"><span>${d(series[0][0])}</span><span class="right">${d(series[series.length - 1][0])}</span></div>` : `<p class="empty">Aucune vente payée sur la période.</p>`}</div>
      <div class="card"><h2>Les plus vendus</h2>${r.top.length ? `<table>${r.top.map(t => `<tr><td>${esc(t.name)}</td><td class="num">${t.q}</td></tr>`).join("")}</table>` : `<p class="empty">Pas encore de vente.</p>`}</div>
    </div>
    <div class="card" style="margin-top:14px"><h2>Visites du site</h2>${hitsHTML(r.hits || {})}</div>
    <div class="card" style="margin-top:14px"><div class="row"><h2>Dernières commandes</h2><a class="right small" href="#/commandes">Tout voir</a></div>${ordersTable(r.recent)}</div>`);
  $("#days").onchange = e => { sessionStorage.setItem("dl_days", e.target.value); render(); };
  bindRows();
}
function hitsHTML(h) {
  if (!h.visite) return `<p class="empty">Pas encore de visite comptée (comptage actif depuis le 16/12/2026).</p>`;
  const steps = [["visite", "Visites"], ["produit", "Ont ouvert un produit"], ["panier", "Ont ajouté au panier"], ["commande", "Sont allés à la commande"], ["ck_infos", "Ont commencé à remplir"], ["ck_erreur", "Formulaire incomplet"], ["ck_valide", "Formulaire validé"], ["paiement", "Ont lancé le paiement"], ["carte_refus", "Carte refusée"], ["paye", "Ont payé"]];
  const src = Object.entries(h).filter(([k]) => k.startsWith("src:")).sort((a, b) => b[1] - a[1]);
  return `<table>${steps.map(([k, l]) => `<tr><td>${l}</td><td class="num">${h[k] || 0}</td></tr>`).join("")}</table><p class="small muted">Provenance : ${src.map(([k, n]) => `${esc(k.slice(4))} ${n}`).join(" · ")}</p>`;
}
function ordersTable(list) {
  if (!list.length) return `<p class="empty">Aucune commande pour le moment. Les nouvelles commandes du site apparaîtront ici automatiquement.</p>`;
  return `<table><thead><tr><th>N°</th><th>Date</th><th>Client</th><th class="hide-m">Réception</th><th>Statut</th><th class="num">Total</th></tr></thead><tbody>
    ${list.map(o => `<tr class="click" data-href="#/commande/${esc(o.id)}"><td><b>${esc(o.id)}</b>${o.test ? ` <span class="pill">test</span>` : ""}</td><td class="small">${dt(o.created_at)}</td><td>${esc(o.name)}</td><td class="hide-m small">${esc(MODES[o.mode] || o.mode)}</td><td>${pill(o.status, o.status_label)}</td><td class="num">${eur(o.total)}</td></tr>`).join("")}</tbody></table>`;
}
function bindRows() { document.querySelectorAll("tr[data-href]").forEach(tr => tr.onclick = () => { location.hash = tr.dataset.href; }); }

/* ---------- commandes ---------- */
async function orders() {
  const p = new URLSearchParams(sessionStorage.getItem("dl_of") || "");
  const r = await api("orders?" + p.toString());
  STATUSES = r.statuses;
  setMain(`<h1>Commandes</h1><div class="filters">
    <input id="q" placeholder="N°, nom, téléphone, e-mail" value="${esc(p.get("q") || "")}">
    <select id="st"><option value="">Tous les statuts</option>${Object.entries(STATUSES).map(([k, v]) => `<option value="${k}" ${p.get("status") === k ? "selected" : ""}>${v}</option>`).join("")}</select>
    <input id="from" type="date" value="${esc(p.get("from") || "")}" title="Du"><input id="to" type="date" value="${esc(p.get("to") || "")}" title="Au"></div>
    <div class="card">${ordersTable(r.orders)}</div>
    <div class="row" style="margin-top:12px">${r.page > 0 ? `<button class="btn ghost" id="prev">← Précédent</button>` : ""}${r.orders.length === 50 ? `<button class="btn ghost right" id="next">Suivant →</button>` : ""}</div>`);
  const apply = (page) => { const q = new URLSearchParams({ q: $("#q").value.trim(), status: $("#st").value, from: $("#from").value, to: $("#to").value, page: page || 0 });
    for (const [k, v] of [...q]) if (!v || v === "0") q.delete(k); sessionStorage.setItem("dl_of", q.toString()); render(); };
  let tm; $("#q").oninput = () => { clearTimeout(tm); tm = setTimeout(() => apply(), 400); };
  ["#st", "#from", "#to"].forEach(s => $(s).onchange = () => apply());
  if ($("#prev")) $("#prev").onclick = () => apply(r.page - 1);
  if ($("#next")) $("#next").onclick = () => apply(r.page + 1);
  bindRows();
}
const waLink = (phone, text) => "https://wa.me/" + String(phone || "").replace(/[^\d]/g, "").replace(/^0(\d{9})$/, "33$1") + "?text=" + encodeURIComponent(text);
const gmailLink = (to, su, body) => "https://mail.google.com/mail/?authuser=darlinmaison.amiens@gmail.com&view=cm&fs=1&to=" + encodeURIComponent(to) + "&su=" + encodeURIComponent(su) + "&body=" + encodeURIComponent(body);
function relanceText(o) {
  const first = String(o.name || "").split(" ")[0];
  return `Bonjour ${first},\n\nVotre commande ${o.id} sur Dar Lin Maison n'a pas été finalisée : le paiement ne nous est pas parvenu.\n\n` + (o.items || []).map(i => `- ${i.q} x ${i.name}${i.variant ? " (" + i.variant + ")" : ""}`).join("\n") + `\nTotal : ${eur(o.total)} (livraison comprise)\n\nVos articles vous attendent encore. Pour finaliser : https://darlinmaison.fr/#commande\n\nUn souci pendant le paiement ou une question ? Répondez simplement à cet e-mail, je vous aide.\n\nBelle journée,\nAhmad – Dar Lin Maison, Amiens`;
}
function customerMessage(o) {
  const st = { payee: "a bien été payée, merci ! Nous la préparons.", preparation: "est en cours de préparation.", expediee: "a été expédiée.", relais: "est disponible dans votre point relais.",
    livree: "a été livrée. Merci pour votre confiance !", annulee: "a été annulée.", remboursee: "a été remboursée.", nouvelle: "est bien reçue, merci !", attente: "attend le paiement." }[o.status] || "a été mise à jour.";
  return `Bonjour ${o.name || ""}, votre commande Dar Lin Maison ${o.id} (${eur(o.total)}) ${st}` + (o.tracking ? `\nN° de suivi : ${o.tracking}` : "") + (o.status === "livree" ? `\nVotre avis nous aide beaucoup : https://darlinmaison.fr/avis` : "");
}
async function order(id) {
  const r = await api("orders/" + encodeURIComponent(id));
  const o = r.order; STATUSES = r.statuses;
  const EV = { created: "Commande créée", paid: "Paiement confirmé par SumUp", stock_out: "Sortie du stock", stock_back: "Remise en stock", status: "Statut modifié", tracking: "N° de suivi", note: "Note interne modifiée", message: "Message envoyé au client", test: "Marquée test" };
  setMain(`<div class="row noprint"><a href="#/commandes" class="small">← Commandes</a></div>
    <div class="row"><h1 style="margin:8px 0">${esc(o.id)}</h1>${pill(o.status, o.status_label)}<span class="pill">${esc(PAYST[o.pay_status] || o.pay_status)}</span></div>
    <p class="muted small">${dt(o.created_at)} · ${esc(PAY[o.pay_method] || o.pay_method)} · ${esc(MODES[o.mode] || o.mode)}${o.promo_code ? " · code " + esc(o.promo_code) : ""}</p>
    <div class="grid two">
      <div class="card"><h2>Articles</h2><table>${o.items.map(i => `<tr><td>${esc(i.name)}<div class="small muted">${esc(i.variant)}</div></td><td class="num">${i.q} × ${eur(i.unit)}</td><td class="num">${eur(i.total)}</td></tr>`).join("")}
        <tr><td colspan="2">Sous-total</td><td class="num">${eur(o.subtotal)}</td></tr>
        ${o.discount ? `<tr><td colspan="2">Remises</td><td class="num">−${eur(o.discount)}</td></tr>` : ""}
        <tr><td colspan="2">Livraison</td><td class="num">${o.delivery ? eur(o.delivery) : "Offerte"}</td></tr>
        ${o.gift ? `<tr><td colspan="2">Cadeau offert : ${esc(o.gift)}</td><td class="num">0 €</td></tr>` : ""}
        <tr><td colspan="2"><b>Total</b></td><td class="num"><b>${eur(o.total)}</b></td></tr></table></div>
      <div class="card"><h2>Client</h2><p style="margin:0"><b>${esc(o.name)}</b><br>${o.phone ? `<a href="tel:${esc(o.phone)}">${esc(o.phone)}</a><br>` : ""}${o.email ? `<a href="mailto:${esc(o.email)}">${esc(o.email)}</a><br>` : ""}${esc(o.address)}</p>
        ${o.note ? `<p class="small"><b>Message du client :</b> ${esc(o.note)}</p>` : ""}
        ${o.customer_id ? `<p class="small"><a href="#/client/${o.customer_id}">Voir la fiche client</a></p>` : ""}</div>
    </div>
    <div class="grid two noprint" style="margin-top:14px">
      <div class="card"><h2>Traitement</h2>
        <label>Statut</label><select id="st">${Object.entries(STATUSES).map(([k, v]) => `<option value="${k}" ${k === o.status ? "selected" : ""}>${v}</option>`).join("")}</select>
        <label>N° de suivi (Mondial Relay)</label><input id="tr" value="${esc(o.tracking || "")}" placeholder="ex. 12345678">
        <label>Note interne (jamais visible par le client)</label><textarea id="nt" rows="3">${esc(o.internal_note || "")}</textarea>
        <div class="row" style="margin-top:14px"><button class="btn" id="save">Enregistrer</button><span id="saved" class="ok" hidden>Enregistré ✓</span></div>
        <div class="row" style="margin-top:14px">${o.phone ? `<a class="btn wa" id="wa" href="${waLink(o.phone, customerMessage(o))}" target="_blank" rel="noopener">Prévenir le client sur WhatsApp</a>` : ""}
          ${o.email && o.pay_status === "attente" ? `<a class="btn" id="relance" href="${gmailLink(o.email, "Votre panier vous attend chez Dar Lin Maison", relanceText(o))}" target="_blank" rel="noopener">Relancer par e-mail (paiement non finalisé)</a>` : ""}
          <button class="btn ghost" id="print">Imprimer la facture</button>
          <label class="small" style="margin:0;display:flex;gap:6px;align-items:center"><input type="checkbox" id="test" style="width:auto" ${o.test ? "checked" : ""}> Commande de test (exclue des statistiques)</label></div>
        ${o.status === "remboursee" && o.pay_method === "carte" ? `<p class="small muted">Le remboursement par carte se fait dans l'application SumUp (Transactions → la vente → Rembourser).</p>` : ""}
      </div>
      <div class="card"><h2>Historique</h2><ul class="timeline">${r.events.map(e => { let x = ""; try { const dd = JSON.parse(e.data || "null"); if (e.type === "status" && dd) x = `${STATUSES[dd.from] || dd.from} → ${STATUSES[dd.to] || dd.to}`; if (e.type === "tracking" && dd) x = dd.tracking; } catch (_) {}
        return `<li><b>${EV[e.type] || esc(e.type)}</b> ${esc(x)}<br><span class="muted small">${dt(e.at)} · ${esc(e.actor)}</span></li>`; }).join("")}</ul></div>
    </div>`);
  $("#save").onclick = async () => { $("#save").disabled = true;
    try { await api("orders/" + encodeURIComponent(o.id), { method: "POST", body: { status: $("#st").value, tracking: $("#tr").value, internal_note: $("#nt").value } }); toast("Commande enregistrée"); render(); }
    catch (e) { toast(errMsg(e)); $("#save").disabled = false; } };
  if ($("#relance")) $("#relance").onclick = () => { api("orders/" + encodeURIComponent(o.id), { method: "POST", body: { event: "message" } }).catch(() => {}); };
  if ($("#wa")) $("#wa").onclick = () => { api("orders/" + encodeURIComponent(o.id), { method: "POST", body: { event: "message" } }).catch(() => {}); };
  $("#test").onchange = async e => { await api("orders/" + encodeURIComponent(o.id), { method: "POST", body: { test: e.target.checked } }); toast("Enregistré"); };
  $("#print").onclick = () => printInvoice(o);
}
function printInvoice(o) {
  const w = window.open("", "_blank");
  if (!w) return toast("Autorisez les fenêtres pour imprimer.");
  w.document.write(`<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>Facture ${esc(o.id)}</title><link rel="stylesheet" href="/admin/admin.css?v=1"></head><body style="background:#fff">
    <div class="invoice"><div class="row"><div><h1>Facture</h1><p>N° F-${esc(o.id)}<br>Date : ${d(o.created_at)}</p></div>
    <div class="right small" style="text-align:right">${esc(SELLER.name)}<br>${esc(SELLER.addr)}<br>${esc(SELLER.ids)}</div></div>
    <p><b>Client :</b> ${esc(o.name)}<br>${esc(o.address || "")}${o.email ? "<br>" + esc(o.email) : ""}</p>
    <table><thead><tr><th>Article</th><th class="num">Qté</th><th class="num">Prix unitaire</th><th class="num">Total</th></tr></thead><tbody>
    ${o.items.map(i => `<tr><td>${esc(i.name)} ${i.variant ? "– " + esc(i.variant) : ""}</td><td class="num">${i.q}</td><td class="num">${eur(i.unit)}</td><td class="num">${eur(i.total)}</td></tr>`).join("")}
    ${o.discount ? `<tr><td colspan="3">Remises</td><td class="num">−${eur(o.discount)}</td></tr>` : ""}
    <tr><td colspan="3">Livraison (${esc(MODES[o.mode] || o.mode)})</td><td class="num">${o.delivery ? eur(o.delivery) : "0,00 €"}</td></tr>
    <tr><td colspan="3"><b>Total à payer</b></td><td class="num"><b>${eur(o.total)}</b></td></tr></tbody></table>
    <p class="small">${esc(SELLER.vat)}. Paiement : ${esc(PAY[o.pay_method] || o.pay_method)} – ${esc(PAYST[o.pay_status] || o.pay_status)}.</p>
    <p class="small">Merci pour votre confiance ! darlinmaison.fr</p></div><script>setTimeout(()=>print(),400)<\/script></body></html>`);
  w.document.close();
}

/* ---------- clients ---------- */
async function customers() {
  const q = sessionStorage.getItem("dl_cq") || "";
  const r = await api("customers?q=" + encodeURIComponent(q));
  setMain(`<div class="row"><h1>Clients</h1><a class="btn ghost right" href="/api/admin/customers.csv">Exporter en CSV</a></div>
    <div class="filters"><input id="q" placeholder="Nom, téléphone, e-mail" value="${esc(q)}"></div>
    <div class="card">${r.customers.length ? `<table><thead><tr><th>Client</th><th class="hide-m">Contact</th><th class="num">Cdes</th><th class="num">Total payé</th><th class="hide-m">Dernière</th></tr></thead><tbody>
    ${r.customers.map(c => `<tr class="click" data-href="#/client/${c.id}"><td><b>${esc(c.name)}</b></td><td class="hide-m small">${esc(c.phone)}<br>${esc(c.email)}</td><td class="num">${c.orders}</td><td class="num">${eur(c.spent)}</td><td class="hide-m small">${d(c.last_order)}</td></tr>`).join("")}</tbody></table>` : `<p class="empty">Aucun client pour le moment.</p>`}</div>`);
  let tm; $("#q").oninput = e => { clearTimeout(tm); tm = setTimeout(() => { sessionStorage.setItem("dl_cq", e.target.value.trim()); render(); }, 400); };
  bindRows();
}
async function customer(id) {
  const r = await api("customers/" + encodeURIComponent(id));
  const c = r.customer;
  setMain(`<a href="#/clients" class="small">← Clients</a><h1 style="margin-top:8px">${esc(c.name)}</h1>
    <div class="grid two"><div class="card"><h2>Commandes</h2>${ordersTable(r.orders.map(o => ({ ...o, name: c.name })))}</div>
    <div class="card"><h2>Coordonnées</h2><p>${esc(c.phone)}<br>${esc(c.email)}<br>${esc(c.address)}</p><p class="small muted">Client depuis le ${d(c.created_at)}</p>
    <h2 style="margin-top:18px">RGPD</h2><p class="small muted">Sur demande du client : supprime nom, téléphone, e-mail et adresse de la fiche et de ses commandes. Les montants restent pour la comptabilité.</p>
    <button class="btn danger" id="forget" ${c.forgotten ? "disabled" : ""}>Effacer les données personnelles</button></div></div>`);
  bindRows();
  $("#forget").onclick = async () => { if (!confirm("Effacer définitivement les données personnelles de ce client ?")) return; await api("customers/" + c.id + "/forget", { method: "POST" }); toast("Données effacées"); render(); };
}

/* ---------- produits, stock, photos (phase 3) ---------- */
const src = p => !p ? "" : (p.startsWith("/") ? p : "/" + p);
const slug = s => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60);
const PERR = { price: "Le prix doit être supérieur à 0.", stock: "Le stock doit être un nombre entier (ou vide = illimité).", cat: "Choisissez une catégorie.", name: "Le nom en français est obligatoire.",
  variants: "Ajoutez au moins une couleur avec sa photo.", variant_img: "Chaque couleur doit avoir un nom (FR) et une photo.", group: "Le groupe de tailles ne doit contenir que des lettres minuscules, chiffres et tirets.",
  exists: "Un produit avec cet identifiant existe déjà.", product: "Produit introuvable.", type: "Format d'image non accepté.", size: "Image trop lourde (5 Mo maximum)." };
const pErr = e => PERR[e.code] || errMsg(e);
let CAT = null;
async function loadCatalog(force) { if (!CAT || force) CAT = await api("products"); return CAT; }
const stockTxt = s => s == null ? `<span class="muted">Illimité</span>` : s === 0 ? `<span class="pill annulee">Épuisé</span>` : s <= 3 ? `<span class="pill nouvelle">${s}</span>` : String(s);

async function products() {
  const c = await loadCatalog(true);
  const q = (sessionStorage.getItem("dl_pq") || "").toLowerCase(), fc = sessionStorage.getItem("dl_pc") || "";
  const list = c.products.filter(p => (!fc || p.cat === fc) && (!q || (p.fr.name + " " + p.id + " " + (p.brand || "")).toLowerCase().includes(q)));
  const catName = id => (c.categories.find(x => x.id === id) || {}).fr || id;
  setMain(`<div class="row"><h1>Produits</h1><span class="right row"><a class="btn ghost" href="#/categories">Catégories</a><a class="btn ghost" href="#/versions">Historique</a><a class="btn" href="#/produit/nouveau">+ Nouveau produit</a></span></div>
    ${c.source === "static" ? `<p class="small muted">Le catalogue vient encore du fichier du site. Dès votre première modification ici, il sera géré depuis cette page (une copie de chaque version est gardée 90 jours).</p>` : `<p class="small muted">Dernière modification : ${dt(c.updated)}. Les changements sont visibles sur la boutique en moins d'une minute.</p>`}
    <div class="filters"><input id="q" placeholder="Rechercher un produit" value="${esc(q)}">
      <select id="fc"><option value="">Toutes les catégories</option>${c.categories.map(x => `<option value="${esc(x.id)}" ${x.id === fc ? "selected" : ""}>${esc(x.fr)}</option>`).join("")}</select></div>
    <div class="card">${list.length ? `<table class="ptable"><thead><tr><th></th><th>Produit</th><th class="num">Prix</th><th class="num">Stock</th><th>En ligne</th></tr></thead><tbody>
    ${list.map(p => `<tr data-id="${esc(p.id)}"><td class="thumbc"><img class="thumb" src="${esc(src((p.variants[0] || {}).img))}" alt="" loading="lazy"></td>
      <td><a href="#/produit/${esc(p.id)}"><b>${esc(p.fr.name)}</b></a>${p.star ? ` <span title="Coup de cœur">♥</span>` : ""}<div class="small muted">${esc(catName(p.cat))}${p.variants.length > 1 ? " · " + p.variants.length + " couleurs" : ""}</div></td>
      <td class="num">${eur(Math.round(p.price * 100))}</td>
      <td class="num"><button class="linkbtn qs" title="Modifier le stock">${stockTxt(p.stock)}</button></td>
      <td><label class="switch"><input type="checkbox" class="qa" ${p.active !== false ? "checked" : ""}><span></span></label></td></tr>`).join("")}</tbody></table>` : `<p class="empty">Aucun produit trouvé.</p>`}</div>`);
  let tm; $("#q").oninput = e => { clearTimeout(tm); tm = setTimeout(() => { sessionStorage.setItem("dl_pq", e.target.value.trim()); render(); }, 400); };
  $("#fc").onchange = e => { sessionStorage.setItem("dl_pc", e.target.value); render(); };
  document.querySelectorAll("tr[data-id]").forEach(tr => {
    const id = tr.dataset.id, p = c.products.find(x => x.id === id);
    tr.querySelector(".qa").onchange = async e => { try { await api("products/" + id + "/quick", { method: "POST", body: { active: e.target.checked } }); toast(e.target.checked ? "Produit en ligne" : "Produit masqué de la boutique"); } catch (er) { toast(pErr(er)); e.target.checked = !e.target.checked; } };
    tr.querySelector(".qs").onclick = async () => {
      const v = prompt(`Stock de « ${p.fr.name} »\nLaissez vide pour « illimité » (pas de suivi).`, p.stock == null ? "" : p.stock);
      if (v === null) return;
      try { await api("products/" + id + "/quick", { method: "POST", body: { stock: v.trim() === "" ? null : Number(v) } }); toast("Stock enregistré"); render(); } catch (er) { toast(pErr(er)); } };
  });
}

function blankProduct(c) {
  return { id: "", cat: (c.categories[0] || {}).id || "chambre", price: "", stock: null, active: false, star: false, brand: "", group: "", size: "",
    fr: { name: "", short: "", desc: "" }, en: { name: "", short: "", desc: "" }, ar: { name: "", short: "", desc: "" }, specs: [], variants: [{ fr: "", en: "", ar: "", hex: "#cccccc", img: "" }], extraImgs: [] };
}
async function product(id) {
  const c = await loadCatalog(true);
  const isNew = id === "nouveau";
  const dup = isNew && sessionStorage.getItem("dl_dup");
  let P = isNew ? (dup ? JSON.parse(dup) : blankProduct(c)) : JSON.parse(JSON.stringify(c.products.find(x => x.id === id) || null));
  sessionStorage.removeItem("dl_dup");
  if (!P) return setMain(`<a href="#/produits" class="small">← Produits</a><p class="err">Produit introuvable.</p>`);
  P.variants = P.variants || []; P.extraImgs = P.extraImgs || []; P.specs = P.specs || []; ["fr", "en", "ar"].forEach(l => P[l] = P[l] || { name: "", short: "", desc: "" });
  const stock0 = P.stock;
  const groups = [...new Set(c.products.map(x => x.group).filter(Boolean))];
  const L3 = [["fr", "Français"], ["en", "English"], ["ar", "العربية"]];
  const field = (l, k, label, area) => area ? `<label>${label}</label><textarea data-l="${l}" data-k="${k}" rows="5" ${l === "ar" ? 'dir="rtl"' : ""}>${esc(P[l][k])}</textarea>` : `<label>${label}</label><input data-l="${l}" data-k="${k}" value="${esc(P[l][k])}" ${l === "ar" ? 'dir="rtl"' : ""}>`;
  const draw = () => {
    setMain(`<a href="#/produits" class="small">← Produits</a>
    <div class="row"><h1 style="margin:8px 0">${isNew ? "Nouveau produit" : esc(P.fr.name)}</h1>${!isNew ? `<span class="right row"><a class="btn ghost" href="/#p-${esc(P.id)}" target="_blank" rel="noopener">Voir sur la boutique ↗</a><button class="btn ghost" id="dup">Dupliquer</button></span>` : ""}</div>
    <div class="grid two">
      <div class="card"><h2>Fiche</h2>
        ${field("fr", "name", "Nom du produit")}${field("fr", "short", "Phrase courte (sous le nom)")}${field("fr", "desc", "Description", true)}
        ${isNew ? `<label>Identifiant (adresse de la page)</label><input id="pid" value="${esc(P.id)}" placeholder="rempli automatiquement"><p class="small muted">darlinmaison.fr/#p-<span id="pidv">${esc(P.id)}</span> — ne pourra plus être changé.</p>` : ""}
      </div>
      <div class="card"><h2>Prix, stock, publication</h2>
        <div class="grid g2"><div><label>Prix (€)</label><input id="price" type="number" step="0.01" min="0" value="${esc(P.price)}"></div>
        <div><label>Stock (vide = illimité)</label><input id="stock" type="number" step="1" min="0" value="${P.stock == null ? "" : esc(P.stock)}"></div></div>
        <label>Catégorie</label><select id="cat">${c.categories.map(x => `<option value="${esc(x.id)}" ${x.id === P.cat ? "selected" : ""}>${esc(x.fr)}</option>`).join("")}</select>
        <label>Marque (facultatif)</label><input id="brand" value="${esc(P.brand || "")}">
        <label class="chk"><input type="checkbox" id="active" ${P.active !== false ? "checked" : ""}> En ligne sur la boutique</label>
        <label class="chk"><input type="checkbox" id="star" ${P.star ? "checked" : ""}> Coup de cœur (mis en avant sur l'accueil)</label>
        <h2 style="margin-top:18px">Tailles</h2><p class="small muted">Pour proposer plusieurs tailles, créez un produit par taille et donnez-leur le même groupe.</p>
        <div class="grid g2"><div><label>Groupe</label><input id="group" list="groups" value="${esc(P.group || "")}" placeholder="ex. drap-housse"><datalist id="groups">${groups.map(g => `<option value="${esc(g)}">`).join("")}</datalist></div>
        <div><label>Nom de la taille</label><input id="size" value="${esc(P.size || "")}" placeholder="ex. 140×190"></div></div>
      </div>
    </div>
    <div class="card" style="margin-top:14px"><div class="row"><h2>Couleurs et photos</h2><button class="btn ghost right" id="addv">+ Couleur</button></div>
      <p class="small muted">Chaque couleur a sa photo : quand le client choisit la couleur, la photo change.</p>
      <div class="vlist">${P.variants.map((v, i) => `<div class="vrow" data-i="${i}">
        <button class="pick" data-pick="v${i}" title="Choisir la photo">${v.img ? `<img src="${esc(src(v.img))}" alt="">` : "+ Photo"}</button>
        <div class="vf"><div class="grid g3"><input data-v="fr" value="${esc(v.fr)}" placeholder="Couleur (FR)"><input data-v="en" value="${esc(v.en)}" placeholder="Colour (EN)"><input data-v="ar" dir="rtl" value="${esc(v.ar)}" placeholder="اللون"></div>
        <div class="row small"><input type="color" data-v="hex" value="${esc(v.hex || "#cccccc")}" style="width:46px;padding:2px;height:32px"> pastille de couleur
          <span class="right row">${i > 0 ? `<button class="linkbtn" data-up="${i}">↑ Monter</button>` : ""}${P.variants.length > 1 ? `<button class="linkbtn warn" data-rm="${i}">Retirer</button>` : ""}</span></div></div></div>`).join("")}</div>
      <h2 style="margin-top:18px">Photos supplémentaires</h2>
      <div class="xlist">${P.extraImgs.map((x, i) => `<div class="xi"><img src="${esc(src(x))}" alt=""><button class="linkbtn warn" data-rx="${i}">Retirer</button></div>`).join("")}<button class="pick" data-pick="x">+ Photo</button></div>
    </div>
    <div class="card" style="margin-top:14px"><div class="row"><h2>Caractéristiques</h2><button class="btn ghost right" id="adds">+ Ligne</button></div>
      ${P.specs.map((s, i) => `<div class="grid g2s srow" data-i="${i}"><input data-s="label" value="${esc(s.label)}" placeholder="ex. Dimensions"><input data-s="value" value="${esc(s.value)}" placeholder="ex. 140×190 cm"><button class="linkbtn warn" data-rs="${i}">×</button></div>`).join("") || `<p class="small muted">Aucune.</p>`}
    </div>
    <details class="card" style="margin-top:14px"><summary><b>Traductions anglais et arabe</b> <span class="small muted">(facultatif, sinon le texte français est utilisé)</span></summary>
      <div class="grid two">${L3.slice(1).map(([l, n]) => `<div><h2 style="margin-top:12px">${n}</h2>${field(l, "name", "Nom")}${field(l, "short", "Phrase courte")}${field(l, "desc", "Description", true)}</div>`).join("")}</div></details>
    <div class="savebar"><span id="perr" class="err"></span><button class="btn" id="save">${isNew ? "Créer le produit" : "Enregistrer"}</button></div>`);
    bind();
  };
  const collect = () => {
    document.querySelectorAll("[data-l]").forEach(el => { P[el.dataset.l][el.dataset.k] = el.value; });
    document.querySelectorAll(".vrow").forEach(r => { const v = P.variants[+r.dataset.i]; r.querySelectorAll("[data-v]").forEach(el => v[el.dataset.v] = el.value.trim()); });
    document.querySelectorAll(".srow").forEach(r => { const s = P.specs[+r.dataset.i]; r.querySelectorAll("[data-s]").forEach(el => s[el.dataset.s] = el.value.trim()); });
    const g = s => $(s) ? $(s).value.trim() : "";
    P.price = g("#price"); P.stock = g("#stock") === "" ? null : Number(g("#stock")); P.cat = g("#cat"); P.brand = g("#brand");
    P.group = slug(g("#group")); P.size = g("#size"); P.active = $("#active").checked; P.star = $("#star").checked;
    if (isNew) P.id = slug(g("#pid") || P.fr.name);
  };
  const redraw = () => { collect(); draw(); };
  function bind() {
    if (isNew) { const sync = () => { if (!$("#pid").dataset.touched) $("#pid").value = slug(document.querySelector('[data-l="fr"][data-k="name"]').value); $("#pidv").textContent = slug($("#pid").value); };
      document.querySelector('[data-l="fr"][data-k="name"]').addEventListener("input", sync); $("#pid").oninput = () => { $("#pid").dataset.touched = 1; sync(); }; }
    $("#addv").onclick = () => { collect(); P.variants.push({ fr: "", en: "", ar: "", hex: "#cccccc", img: "" }); draw(); };
    $("#adds").onclick = () => { collect(); P.specs.push({ label: "", value: "" }); draw(); };
    document.querySelectorAll("[data-rm]").forEach(b => b.onclick = () => { collect(); P.variants.splice(+b.dataset.rm, 1); draw(); });
    document.querySelectorAll("[data-up]").forEach(b => b.onclick = () => { collect(); const i = +b.dataset.up; [P.variants[i - 1], P.variants[i]] = [P.variants[i], P.variants[i - 1]]; draw(); });
    document.querySelectorAll("[data-rs]").forEach(b => b.onclick = () => { collect(); P.specs.splice(+b.dataset.rs, 1); draw(); });
    document.querySelectorAll("[data-rx]").forEach(b => b.onclick = () => { collect(); P.extraImgs.splice(+b.dataset.rx, 1); draw(); });
    document.querySelectorAll("[data-pick]").forEach(b => b.onclick = () => { collect(); const t = b.dataset.pick;
      mediaPicker(c, path => { if (t === "x") P.extraImgs.push(path); else P.variants[+t.slice(1)].img = path; draw(); }); });
    if ($("#dup")) $("#dup").onclick = () => { collect(); const d = JSON.parse(JSON.stringify(P)); d.id = ""; d.fr.name += " (copie)"; d.active = false; sessionStorage.setItem("dl_dup", JSON.stringify(d)); location.hash = "#/produit/nouveau"; };
    $("#save").onclick = async () => {
      collect(); $("#perr").textContent = "";
      if (isNew && !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(P.id)) { $("#perr").textContent = "Donnez un nom au produit."; return; }
      $("#save").disabled = true;
      try {
        const r = await api("products/" + P.id, { method: "POST", body: { product: P, create: isNew, stockTouched: isNew || P.stock !== stock0 } });
        CAT = null; toast(isNew ? "Produit créé" + (r.product.active ? "" : " (pas encore en ligne)") : "Produit enregistré");
        if (isNew) location.hash = "#/produit/" + r.product.id; else render();
      } catch (e) { $("#perr").textContent = pErr(e); $("#save").disabled = false; }
    };
  }
  draw();
}

/* Bibliothèque de photos : photos envoyées depuis l'admin + photos déjà sur le site. Envoi converti en WebP (1600 px max). */
async function toWeb(file) {
  const bmp = await createImageBitmap(file, { imageOrientation: "from-image" });
  const sc = Math.min(1, 1600 / Math.max(bmp.width, bmp.height)), w = Math.round(bmp.width * sc), h = Math.round(bmp.height * sc);
  const cv = document.createElement("canvas"); cv.width = w; cv.height = h; cv.getContext("2d").drawImage(bmp, 0, 0, w, h);
  let type = "image/webp", blob = await new Promise(r => cv.toBlob(r, type, 0.85));
  if (!blob || blob.type !== type) { type = "image/jpeg"; blob = await new Promise(r => cv.toBlob(r, type, 0.85)); }
  const buf = new Uint8Array(await blob.arrayBuffer()); let s = "";
  for (let i = 0; i < buf.length; i += 0x8000) s += String.fromCharCode.apply(null, buf.subarray(i, i + 0x8000));
  return { name: file.name, type, w, h, data: btoa(s) };
}
async function uploadFiles(files, onEach) {
  const out = [];
  for (const f of files) { try { const r = await api("media", { method: "POST", body: await toWeb(f) }); out.push(r); onEach && onEach(r); } catch (e) { toast(f.name + " : " + pErr(e)); } }
  return out;
}
function siteImages(c) { return [...new Set(c.products.flatMap(p => [...(p.variants || []).map(v => v.img), ...(p.extraImgs || [])]).filter(Boolean))]; }
async function mediaPicker(c, done) {
  const m = await api("media");
  const box = document.createElement("div"); box.className = "modal";
  const draw = (media) => { box.innerHTML = `<div class="modal-in card"><div class="row"><h2>Choisir une photo</h2><button class="linkbtn right" id="mx">Fermer ✕</button></div>
    <label class="btn ghost" style="display:inline-flex;margin:4px 0 12px">📷 Ajouter des photos<input type="file" id="mup" accept="image/*" multiple hidden></label> <span id="mst" class="small muted"></span>
    ${media.length ? `<h2 class="small muted">Photos ajoutées</h2><div class="mgrid">${media.map(x => `<button data-p="${esc(x.url)}"><img src="${esc(x.url)}" alt="" loading="lazy"></button>`).join("")}</div>` : ""}
    <h2 class="small muted" style="margin-top:12px">Photos du site</h2><div class="mgrid">${siteImages(c).map(x => `<button data-p="${esc(x)}"><img src="${esc(src(x))}" alt="" loading="lazy"></button>`).join("")}</div></div>`;
    box.querySelector("#mx").onclick = () => box.remove();
    box.querySelectorAll("[data-p]").forEach(b => b.onclick = () => { box.remove(); done(b.dataset.p); });
    box.querySelector("#mup").onchange = async e => { const files = [...e.target.files]; box.querySelector("#mst").textContent = "Envoi en cours…";
      const up = await uploadFiles(files); if (up.length === 1) { box.remove(); done(up[0].url); return; } draw([...up.map(x => ({ url: x.url })), ...media]); };
  };
  box.onclick = e => { if (e.target === box) box.remove(); };
  draw(m.media); document.body.appendChild(box);
}
async function medias() {
  const [m, c] = await Promise.all([api("media"), loadCatalog()]);
  setMain(`<div class="row"><h1>Photos</h1><label class="btn right">📷 Ajouter des photos<input type="file" id="mup" accept="image/*" multiple hidden></label></div>
    <p class="small muted">Les photos sont réduites (1600 px) et converties en WebP pour charger vite. Ensuite, choisissez-les dans la fiche d'un produit.</p><p id="mst" class="small"></p>
    <div class="card"><h2>Photos ajoutées (${m.media.length})</h2>${m.media.length ? `<div class="mgrid">${m.media.map(x => `<figure><img src="${esc(x.url)}" alt="" loading="lazy"><figcaption class="small muted">${esc(x.name || "")}<br>${x.w || "?"}×${x.h || "?"} · ${Math.round((x.size || 0) / 1024)} Ko</figcaption></figure>`).join("")}</div>` : `<p class="empty">Aucune pour le moment.</p>`}</div>
    <div class="card" style="margin-top:14px"><h2>Photos déjà sur le site (${siteImages(c).length})</h2><div class="mgrid">${siteImages(c).map(x => `<figure><img src="${esc(src(x))}" alt="" loading="lazy"></figure>`).join("")}</div></div>`);
  $("#mup").onchange = async e => { $("#mst").textContent = "Envoi en cours…"; const up = await uploadFiles([...e.target.files]); toast(up.length + " photo(s) ajoutée(s)"); render(); };
}
async function versions() {
  const r = await api("products/history");
  setMain(`<a href="#/produits" class="small">← Produits</a><h1 style="margin-top:8px">Historique du catalogue</h1>
    <p class="small muted">Avant chaque modification, la version précédente est gardée 90 jours. « Revenir » remet le catalogue tel qu'il était avant cette modification (la version actuelle est elle aussi gardée).</p>
    <div class="card">${r.versions.length ? `<table><thead><tr><th>Date</th><th>Modification faite ensuite</th><th class="hide-m">Par</th><th></th></tr></thead><tbody>${r.versions.map(v => `<tr><td class="small">${dt(v.at)}</td><td>${esc(v.note)}</td><td class="small muted hide-m">${esc(v.by)}</td><td><button class="btn ghost" data-k="${esc(v.key)}">Revenir</button></td></tr>`).join("")}</tbody></table>` : `<p class="empty">Pas encore d'historique.</p>`}</div>`);
  document.querySelectorAll("[data-k]").forEach(b => b.onclick = async () => { if (!confirm("Remettre le catalogue comme avant cette modification ?")) return;
    try { await api("products/restore", { method: "POST", body: { key: b.dataset.k } }); CAT = null; toast("Catalogue restauré"); location.hash = "#/produits"; } catch (e) { toast(pErr(e)); } });
}

/* ---------- boutique : accueil (glisser-déposer), menu, pages, bandeau (phase 4) ---------- */
const HOME_LABELS = { hero: "Grande image d'accueil", trust: "Bandeau confiance (livraison, paiement…)", season: "Saison / événement (Noël, Black Friday…)", cats: "Catégories",
  best: "Coups de cœur", why: "Pourquoi nous choisir", small: "Petits prix", story: "Notre histoire", recent: "Vus récemment", market: "Le marché d'Amiens",
  reviews: "Avis clients", seo: "Texte de présentation (Google)", join: "Nouveautés sur WhatsApp" };
const HOME_IDS = Object.keys(HOME_LABELS);
const BUILTIN_PAGES = ["livraison", "retours", "faq", "a-propos", "cgv", "mentions-legales", "confidentialite"];
const CUSTOM = { banner: "Bannière photo + texte + bouton", products: "Sélection de produits", text: "Bloc de texte" };
const DEFAULT_NAV = [["#chambre", "Chambre", "Bedroom", "غرفة النوم"], ["#bain", "Salle de bain", "Bathroom", "الحمّام"], ["#table", "Table & cuisine", "Table & kitchen", "السفرة والمطبخ"],
  ["#rideaux", "Rideaux", "Curtains", "الستائر"], ["#affaires", "Petits prix", "Small prices", "أسعار صغيرة"], ["#marche", "Nous trouver", "Find us", "وين تلاقينا"]]
  .map(([href, fr, en, ar]) => ({ href, label_fr: fr, label_en: en, label_ar: ar, on: true }));
const SERR = { link: "Lien invalide : utilisez #page, #p-produit ou une adresse https://", image: "Photo invalide.", nav_item: "Chaque lien du menu doit avoir un nom (FR) et un lien valide.",
  slug: "Adresse de page invalide ou déjà utilisée.", page_title: "Chaque page doit avoir un titre (FR).", block: "Bloc inconnu." };
const sErr = e => SERR[e.code] || pErr(e);
const uid = () => Math.random().toString(36).slice(2, 10);
const LG = [["fr", "FR"], ["en", "EN"], ["ar", "AR"]];
const tri3 = (o, key, label, area, ph) => `<div class="grid g3">${LG.map(([l, n]) => area
  ? `<div><label>${label} (${n})</label><textarea data-t="${key}_${l}" rows="${area}" ${l === "ar" ? 'dir="rtl"' : ""} placeholder="${esc(ph || "")}">${esc(o[key + "_" + l] || "")}</textarea></div>`
  : `<div><label>${label} (${n})</label><input data-t="${key}_${l}" value="${esc(o[key + "_" + l] || "")}" ${l === "ar" ? 'dir="rtl"' : ""}></div>`).join("")}</div>`;
const readTri = (root, o) => root.querySelectorAll("[data-t]").forEach(el => { o[el.dataset.t] = el.value; });

async function boutique(tab) {
  tab = tab || "accueil";
  const [r, cat] = await Promise.all([api("site"), loadCatalog()]);
  const S0 = r.site || {}, D = r.defaults;
  let home = Array.isArray(S0.home) && S0.home.length ? JSON.parse(JSON.stringify(S0.home)) : HOME_IDS.map(id => ({ id, on: true }));
  HOME_IDS.forEach(id => { if (!home.some(b => b.id === id && !b.type)) home.push({ id, on: false }); });
  let hero = Object.assign({}, D.hero, S0.hero || {});
  let nav = Array.isArray(S0.nav) && S0.nav.length ? JSON.parse(JSON.stringify(S0.nav)) : JSON.parse(JSON.stringify(DEFAULT_NAV));
  let pages = JSON.parse(JSON.stringify(S0.pages || []));
  let topbar = Object.assign({ fr: [], en: [], ar: [] }, (S0.topbar && (S0.topbar.fr || []).length) ? S0.topbar : D.topbar);
  let open = null, dirty = false;
  const TABS = [["accueil", "Page d'accueil"], ["menu", "Menu"], ["pages", "Pages"], ["bandeau", "Bandeau du haut"]];
  const save = async (note) => {
    const site = { home, hero, nav, pages, topbar };
    try { await api("site", { method: "POST", body: { site, note } }); dirty = false; toast("Enregistré – visible sur la boutique dans moins d'une minute"); draw(); }
    catch (e) { toast(sErr(e)); }
  };
  const bar = note => `<div class="savebar"><span class="small muted">${dirty ? "Modifications non enregistrées" : ""}</span><a class="btn ghost" href="/" target="_blank" rel="noopener">Voir la boutique ↗</a><button class="btn" id="ssave" data-note="${esc(note)}">Enregistrer</button></div>`;
  const blockName = b => b.type ? `${CUSTOM[b.type]}${b.title_fr ? " : " + b.title_fr : ""}` : HOME_LABELS[b.id];
  function editPanel(b) {
    if (!b.type && b.id === "hero") return `<div class="epanel" data-edit="hero">${tri3(hero, "title", "Titre", 2, "Une ligne par ligne ; *mot* = italique")}${tri3(hero, "text", "Texte", 3)}${tri3(hero, "caption", "Petite légende")}
      <label>Photo de fond</label><div class="row"><button class="pick" data-pickhero>${hero.image1 ? `<img src="${esc(src(hero.image1))}" alt="">` : "+ Photo"}</button></div></div>`;
    if (!b.type) return `<div class="epanel"><p class="small muted">Ce bloc se remplit tout seul (produits, saison, avis…). Vous pouvez l'afficher, le masquer ou le déplacer.</p></div>`;
    let h = `<div class="epanel" data-edit="${esc(b.uid)}">${tri3(b, "eyebrow", "Petit titre")}${tri3(b, "title", "Titre")}`;
    if (b.type !== "products") h += tri3(b, "text", "Texte", 4, "Paragraphes séparés par une ligne vide. **gras**, *italique*, - liste, [texte](#lien)");
    if (b.type === "banner") h += `${tri3(b, "btn", "Texte du bouton")}<label>Lien du bouton</label><input data-f="link" value="${esc(b.link || "")}" placeholder="#chambre, #p-couette-patous, #page-ma-page ou https://…">
      <label>Photo</label><div class="row"><button class="pick" data-pickb>${b.image ? `<img src="${esc(src(b.image))}" alt="">` : "+ Photo"}</button>${b.image ? `<button class="linkbtn warn" data-noimg>Retirer la photo</button>` : ""}</div>`;
    if (b.type === "products") h += `<label>Produits (12 maximum, dans l'ordre)</label><div class="chips">${(b.ids || []).map((id, i) => { const p = cat.products.find(x => x.id === id);
      return `<span class="chip">${esc(p ? p.fr.name : id)} <button class="linkbtn warn" data-rmid="${i}">×</button></span>`; }).join("") || `<span class="small muted">Aucun produit choisi.</span>`}</div>
      <select data-addid><option value="">+ Ajouter un produit…</option>${cat.products.filter(p => p.active !== false && !(b.ids || []).includes(p.id)).map(p => `<option value="${esc(p.id)}">${esc(p.fr.name)}</option>`).join("")}</select>`;
    return h + `</div>`;
  }
  function collectOpen() {
    const el = document.querySelector(".epanel[data-edit]"); if (!el) return;
    const key = el.dataset.edit, o = key === "hero" ? hero : home.find(b => b.uid === key); if (!o) return;
    readTri(el, o); el.querySelectorAll("[data-f]").forEach(x => o[x.dataset.f] = x.value.trim());
  }
  function draw() {
    let inner = "";
    if (tab === "accueil") inner = `<p class="small muted">Glissez les blocs pour changer l'ordre (ou utilisez ↑ ↓), activez ou masquez-les, puis enregistrez.</p>
      <div class="blist" id="blist">${home.map((b, i) => `<div class="brow ${b.on === false ? "off" : ""}" draggable="true" data-i="${i}">
        <div class="bhead"><span class="grip" title="Glisser">⋮⋮</span><b class="bname">${esc(blockName(b))}</b>
        <span class="right row"><button class="linkbtn" data-mv="${i}:-1" ${i === 0 ? "disabled" : ""}>↑</button><button class="linkbtn" data-mv="${i}:1" ${i === home.length - 1 ? "disabled" : ""}>↓</button>
        <button class="linkbtn" data-open="${i}">${open === i ? "Fermer" : "Modifier"}</button>${b.type ? `<button class="linkbtn warn" data-del="${i}">Supprimer</button>` : ""}
        <label class="switch"><input type="checkbox" data-on="${i}" ${b.on !== false ? "checked" : ""}><span></span></label></span></div>
        ${open === i ? editPanel(b) : ""}</div>`).join("")}</div>
      <div class="row" style="margin-top:12px">${Object.entries(CUSTOM).map(([k, v]) => `<button class="btn ghost" data-add="${k}">+ ${v}</button>`).join("")}</div>${bar("Page d'accueil")}`;
    if (tab === "menu") inner = `<p class="small muted">Liens du menu en haut du site. Le lien de la saison (Noël, Black Friday…) s'ajoute tout seul au début.</p>
      <div class="blist">${nav.map((n, i) => `<div class="brow ${n.on === false ? "off" : ""}" data-n="${i}"><div class="grid g4">
        ${LG.map(([l, nm]) => `<div><label>Nom (${nm})</label><input data-nl="label_${l}" value="${esc(n["label_" + l] || "")}" ${l === "ar" ? 'dir="rtl"' : ""}></div>`).join("")}
        <div><label>Lien</label><input data-nl="href" value="${esc(n.href)}" list="links"></div></div>
        <div class="row small" style="margin-top:6px"><button class="linkbtn" data-nmv="${i}:-1" ${i === 0 ? "disabled" : ""}>↑ Monter</button><button class="linkbtn" data-nmv="${i}:1" ${i === nav.length - 1 ? "disabled" : ""}>↓ Descendre</button>
        <button class="linkbtn warn" data-ndel="${i}">Retirer</button><label class="switch right"><input type="checkbox" data-non="${i}" ${n.on !== false ? "checked" : ""}><span></span></label></div></div>`).join("")}</div>
      <datalist id="links">${[["#tout", "Tous les produits"], ["#chambre"], ["#bain"], ["#table"], ["#rideaux"], ["#affaires"], ["#marche"], ["#cadeaux"], ["#faq"], ["#livraison"], ["#a-propos"],
        ...pages.map(p => ["#page-" + p.slug, p.title_fr]), ...cat.products.filter(p => p.active !== false).map(p => ["#p-" + p.id, p.fr.name])].map(([h, t]) => `<option value="${esc(h)}">${esc(t || "")}</option>`).join("")}</datalist>
      <div class="row" style="margin-top:12px"><button class="btn ghost" id="nadd" ${nav.length >= 12 ? "disabled" : ""}>+ Lien</button><button class="btn ghost" id="nreset">Revenir au menu d'origine</button></div>${bar("Menu")}`;
    if (tab === "pages") inner = `<p class="small muted">Créez des pages (guide des tailles, entretien du linge, offre spéciale…). Adresse : darlinmaison.fr/#page-…<br>Pour <b>remplacer le texte d'une page existante</b>, donnez-lui exactement l'adresse : livraison, retours, faq ou a-propos.</p>
      <div class="blist">${pages.map((p, i) => `<div class="brow ${p.on === false ? "off" : ""}" data-p="${i}">
        <div class="bhead"><b class="bname">${esc(p.title_fr || "Nouvelle page")}</b><span class="small muted">#${BUILTIN_PAGES.includes(p.slug) ? "" : "page-"}${esc(p.slug)}</span>
        <span class="right row"><a class="linkbtn" href="/#${BUILTIN_PAGES.includes(p.slug) ? "" : "page-"}${esc(p.slug)}" target="_blank" rel="noopener">Voir ↗</a><button class="linkbtn" data-popen="${i}">${open === "p" + i ? "Fermer" : "Modifier"}</button><button class="linkbtn warn" data-pdel="${i}">Supprimer</button>
        <label class="switch"><input type="checkbox" data-pon="${i}" ${p.on !== false ? "checked" : ""}><span></span></label></span></div>
        ${open === "p" + i ? `<div class="epanel" data-pedit="${i}">${tri3(p, "title", "Titre")}<label>Adresse</label><input data-pf="slug" value="${esc(p.slug)}">
          ${tri3(p, "body", "Contenu", 10, "## Titre\n\nParagraphe… **gras**, *italique*\n\n- élément de liste\n\n[lien](#chambre)")}
          <label class="chk"><input type="checkbox" data-pf="footer" ${p.footer ? "checked" : ""}> Afficher le lien en bas du site (colonne Aide)</label></div>` : ""}</div>`).join("") || `<p class="empty">Aucune page pour le moment.</p>`}</div>
      <div class="row" style="margin-top:12px"><button class="btn ghost" id="padd">+ Nouvelle page</button></div>${bar("Pages")}`;
    if (tab === "bandeau") inner = `<p class="small muted">Messages qui défilent tout en haut du site. Un message par ligne (6 maximum).</p>
      <div class="grid g3">${LG.map(([l, n]) => `<div><label>${n}</label><textarea id="tb_${l}" rows="7" ${l === "ar" ? 'dir="rtl"' : ""}>${esc((topbar[l] || []).join("\n"))}</textarea></div>`).join("")}</div>${bar("Bandeau")}`;
    setMain(`<div class="row"><h1>Boutique</h1><a class="btn ghost right" href="#/boutique-historique">Historique</a></div>
      <div class="tabs">${TABS.map(([k, l]) => `<a href="#/boutique/${k}" class="${k === tab ? "on" : ""}">${l}</a>`).join("")}</div><div class="card">${inner}</div>`);
    bindAll();
  }
  const mark = () => { dirty = true; const s = document.querySelector(".savebar .small"); if (s) s.textContent = "Modifications non enregistrées"; };
  function bindAll() {
    document.querySelectorAll("input,textarea,select").forEach(el => el.addEventListener("input", mark));
    const q = (sel, fn) => document.querySelectorAll(sel).forEach(fn);
    $("#ssave").onclick = () => { collectOpen(); collectTab(); save($("#ssave").dataset.note); };
    // accueil
    q("[data-on]", el => el.onchange = () => { home[+el.dataset.on].on = el.checked; el.closest(".brow").classList.toggle("off", !el.checked); mark(); });
    q("[data-mv]", el => el.onclick = () => { collectOpen(); const [i, d] = el.dataset.mv.split(":").map(Number); [home[i], home[i + d]] = [home[i + d], home[i]]; if (open === i) open = i + d; dirty = true; draw(); });
    q("[data-open]", el => el.onclick = () => { collectOpen(); const i = +el.dataset.open; open = open === i ? null : i; draw(); });
    q("[data-del]", el => el.onclick = () => { if (!confirm("Supprimer ce bloc de la page d'accueil ?")) return; home.splice(+el.dataset.del, 1); open = null; dirty = true; draw(); });
    q("[data-add]", el => el.onclick = () => { collectOpen(); home.splice(1, 0, { type: el.dataset.add, uid: uid(), on: true, ids: [] }); open = 1; dirty = true; draw(); });
    q("[data-pickhero]", el => el.onclick = () => { collectOpen(); mediaPicker(cat, p => { hero.image1 = p; dirty = true; draw(); }); });
    q("[data-pickb]", el => el.onclick = () => { collectOpen(); const b = home[open]; mediaPicker(cat, p => { b.image = p; dirty = true; draw(); }); });
    q("[data-noimg]", el => el.onclick = () => { collectOpen(); home[open].image = ""; dirty = true; draw(); });
    q("[data-rmid]", el => el.onclick = () => { collectOpen(); home[open].ids.splice(+el.dataset.rmid, 1); dirty = true; draw(); });
    q("[data-addid]", el => el.onchange = () => { collectOpen(); const b = home[open]; b.ids = b.ids || []; if (el.value && b.ids.length < 12) b.ids.push(el.value); dirty = true; draw(); });
    // glisser-déposer (ordinateur)
    let from = null;
    q(".brow[draggable]", el => {
      el.ondragstart = e => { from = +el.dataset.i; el.classList.add("drag"); e.dataTransfer.effectAllowed = "move"; };
      el.ondragend = () => el.classList.remove("drag");
      el.ondragover = e => { e.preventDefault(); el.classList.add("over"); };
      el.ondragleave = () => el.classList.remove("over");
      el.ondrop = e => { e.preventDefault(); const to = +el.dataset.i; if (from === null || from === to) return; collectOpen(); const [m] = home.splice(from, 1); home.splice(to, 0, m); open = null; from = null; dirty = true; draw(); };
    });
    // menu
    q("[data-nmv]", el => el.onclick = () => { collectTab(); const [i, d] = el.dataset.nmv.split(":").map(Number); [nav[i], nav[i + d]] = [nav[i + d], nav[i]]; dirty = true; draw(); });
    q("[data-ndel]", el => el.onclick = () => { collectTab(); nav.splice(+el.dataset.ndel, 1); dirty = true; draw(); });
    q("[data-non]", el => el.onchange = () => { nav[+el.dataset.non].on = el.checked; el.closest(".brow").classList.toggle("off", !el.checked); mark(); });
    if ($("#nadd")) $("#nadd").onclick = () => { collectTab(); nav.push({ label_fr: "", label_en: "", label_ar: "", href: "#", on: true }); dirty = true; draw(); };
    if ($("#nreset")) $("#nreset").onclick = () => { if (!confirm("Remettre le menu d'origine ?")) return; nav = JSON.parse(JSON.stringify(DEFAULT_NAV)); dirty = true; draw(); };
    // pages
    q("[data-popen]", el => el.onclick = () => { collectTab(); const k = "p" + el.dataset.popen; open = open === k ? null : k; draw(); });
    q("[data-pdel]", el => el.onclick = () => { if (!confirm("Supprimer cette page ? (vous pourrez la récupérer dans l'historique)")) return; pages.splice(+el.dataset.pdel, 1); open = null; dirty = true; draw(); });
    q("[data-pon]", el => el.onchange = () => { pages[+el.dataset.pon].on = el.checked; mark(); });
    if ($("#padd")) $("#padd").onclick = () => { collectTab(); let n = 1; while (pages.some(p => p.slug === "page-" + n)) n++; pages.push({ slug: "page-" + n, title_fr: "", on: true, footer: false }); open = "p" + (pages.length - 1); dirty = true; draw(); };
    const pt = document.querySelector('[data-pedit] [data-t="title_fr"]'), ps = document.querySelector('[data-pf="slug"]');
    if (pt && ps) pt.addEventListener("input", () => { if (!ps.dataset.touched && /^page-\d+$|^$/.test(ps.value) || ps.dataset.auto) { ps.value = slug(pt.value); ps.dataset.auto = 1; } });
    if (ps) ps.addEventListener("input", () => { ps.dataset.touched = 1; delete ps.dataset.auto; });
  }
  function collectTab() {
    document.querySelectorAll("[data-n]").forEach(row => { const n = nav[+row.dataset.n]; row.querySelectorAll("[data-nl]").forEach(el => n[el.dataset.nl] = el.value.trim()); });
    const pe = document.querySelector("[data-pedit]");
    if (pe) { const p = pages[+pe.dataset.pedit]; readTri(pe, p); p.slug = slug(pe.querySelector('[data-pf="slug"]').value) || p.slug; p.footer = pe.querySelector('[data-pf="footer"]').checked; }
    if ($("#tb_fr")) LG.forEach(([l]) => topbar[l] = $("#tb_" + l).value.split("\n").map(x => x.trim()).filter(Boolean).slice(0, 6));
  }
  window.onbeforeunload = () => dirty ? true : undefined;
  draw();
}
async function boutiqueHistory() {
  const r = await api("site/history");
  setMain(`<a href="#/boutique" class="small">← Boutique</a><h1 style="margin-top:8px">Historique de la mise en page</h1>
    <p class="small muted">Chaque enregistrement garde la version précédente 90 jours.</p>
    <div class="card">${r.versions.length ? `<table><tbody>${r.versions.map(v => `<tr><td class="small">${dt(v.at)}</td><td>${esc(v.note)}</td><td class="small muted hide-m">${esc(v.by)}</td><td><button class="btn ghost" data-k="${esc(v.key)}">Revenir</button></td></tr>`).join("")}</tbody></table>` : `<p class="empty">Pas encore d'historique.</p>`}</div>`);
  document.querySelectorAll("[data-k]").forEach(b => b.onclick = async () => { if (!confirm("Remettre la mise en page comme avant cette modification ?")) return;
    try { await api("site/restore", { method: "POST", body: { key: b.dataset.k } }); toast("Mise en page restaurée"); location.hash = "#/boutique"; } catch (e) { toast(sErr(e)); } });
}

/* ---------- promotions et réglages (phase 5) ---------- */
const PTYPES = { code: "Code promo (le client le tape)", pack: "Lot : X articles pour Y €", bogo: "X achetés = Y offerts", percent_qty: "-X % dès N articles", percent: "-X % automatique", amount_qty: "-X € dès N articles" };
const PRERR = { type: "Choisissez un type.", id: "Nom interne invalide.", label: "Le texte affiché (FR) est obligatoire.", dates: "La date de fin est avant la date de début.", code: "Le code doit faire 3 à 30 lettres/chiffres, sans espace.",
  code_exists: "Ce code existe déjà.", exists: "Une promotion avec ce nom existe déjà.", gift: "Donnez le nom du cadeau (FR).", whatsapp: "Numéro WhatsApp invalide (ex. 33781055149).", email: "E-mail invalide.", season: "Saison invalide." };
const FIELD = { percent: "le pourcentage (1 à 90)", amount: "le montant", qty: "le nombre d'articles du lot (2 à 50)", price: "le prix du lot", buy: "le nombre d'articles achetés", get: "le nombre d'articles offerts", minQty: "le nombre minimum d'articles",
  deliveryFee: "les frais de livraison Amiens", freeDeliveryFrom: "le seuil de livraison offerte Amiens", relayFee: "les frais point relais", relayFreeFrom: "le seuil de livraison offerte point relais", instagram: "le lien Instagram", facebook: "le lien Facebook" };
const prErr = e => { const [c, f] = String(e.code || "").split(":"); return c === "value" ? `Vérifiez ${FIELD[f] || f}.` : (PRERR[c] || SERR[c] || pErr(e)); };
const promoLive = p => { const d = new Date().toISOString().slice(0, 10); if (p.active === false) return ["annulee", "Désactivée"]; if (p.start && p.start > d) return ["attente", "Programmée"]; if (p.end && p.end < d) return ["annulee", "Terminée"]; return ["payee", "Active"]; };
const promoSum = p => ({ code: `${p.code} : ${p.percent ? "-" + p.percent + " %" : "-" + eur(Math.round(p.amount * 100))}${p.minOrder ? " dès " + eur(Math.round(p.minOrder * 100)) : ""}`,
  pack: `${p.qty} pour ${eur(Math.round(p.price * 100))}`, bogo: `${p.buy} achetés = ${p.get} offert${p.get > 1 ? "s" : ""}`, percent_qty: `-${p.percent} % dès ${p.minQty} articles`, percent: `-${p.percent} %`, amount_qty: `-${eur(Math.round(p.amount * 100))} dès ${p.minQty} articles` }[p.type] || p.type);
async function promos() {
  const [r, c] = await Promise.all([api("promos"), loadCatalog()]);
  setMain(`<div class="row"><h1>Promotions</h1><span class="right row"><a class="btn ghost" href="#/promos-historique">Historique</a><a class="btn" href="#/promo/nouvelle">+ Nouvelle promotion</a></span></div>
    <p class="small muted">Les prix et remises sont toujours recalculés par le serveur au moment du paiement : un client ne peut pas tricher.</p>
    <div class="card">${r.promos.length ? `<table><thead><tr><th>Promotion</th><th class="hide-m">Règle</th><th class="hide-m">Dates</th><th>État</th><th>Active</th></tr></thead><tbody>
    ${r.promos.map(p => { const [k, l] = promoLive(p); return `<tr data-id="${esc(p.id)}"><td><a href="#/promo/${esc(p.id)}"><b>${esc(p.label_fr)}</b></a><div class="small muted">${esc(PTYPES[p.type] || p.type)}</div></td>
      <td class="hide-m small">${esc(promoSum(p))}</td><td class="hide-m small">${p.start ? d(p.start) : "—"} → ${p.end ? d(p.end) : "—"}</td><td>${pill(k, l)}</td>
      <td><label class="switch"><input type="checkbox" class="qa" ${p.active !== false ? "checked" : ""}><span></span></label></td></tr>`; }).join("")}</tbody></table>` : `<p class="empty">Aucune promotion.</p>`}</div>`);
  document.querySelectorAll("tr[data-id] .qa").forEach(el => el.onchange = async () => { try { await api("promos/" + el.closest("tr").dataset.id, { method: "POST", body: { quick: true, active: el.checked } }); toast("Enregistré"); render(); } catch (e) { toast(prErr(e)); el.checked = !el.checked; } });
}
async function promo(id) {
  const [r, c] = await Promise.all([api("promos"), loadCatalog()]);
  const isNew = id === "nouvelle";
  const P = isNew ? { id: "", type: "code", active: true, label_fr: "", label_en: "", label_ar: "", products: [], categories: [], percent: 10, minOrder: 0 } : JSON.parse(JSON.stringify(r.promos.find(x => x.id === id) || null));
  if (!P) return setMain(`<a href="#/promos" class="small">← Promotions</a><p class="err">Promotion introuvable.</p>`);
  P.products = P.products || []; P.categories = P.categories || [];
  const n = (k, label, step) => `<div><label>${label}</label><input type="number" data-k="${k}" step="${step || 1}" min="0" value="${P[k] == null ? "" : esc(P[k])}"></div>`;
  const draw = () => {
    const t = P.type;
    setMain(`<a href="#/promos" class="small">← Promotions</a><h1 style="margin:8px 0">${isNew ? "Nouvelle promotion" : esc(P.label_fr)}</h1>
    <div class="grid two"><div class="card"><h2>Règle</h2>
      <label>Type</label><select id="ptype">${Object.entries(PTYPES).map(([k, v]) => `<option value="${k}" ${k === t ? "selected" : ""}>${v}</option>`).join("")}</select>
      <div class="grid g2">
      ${t === "code" ? `<div><label>Code</label><input data-k="code" value="${esc(P.code || "")}" placeholder="ex. NOEL10" style="text-transform:uppercase"></div>
        <div><label>Remise</label><div class="row" style="flex-wrap:nowrap"><input type="number" data-k="${P.amount && !P.percent ? "amount" : "percent"}" value="${esc(P.amount && !P.percent ? P.amount : (P.percent || ""))}" step="0.01" min="0"><select id="unit" style="width:auto"><option value="percent">%</option><option value="amount" ${P.amount && !P.percent ? "selected" : ""}>€</option></select></div></div>
        ${n("minOrder", "Commande minimum (€)", 0.01)}` : ""}
      ${t === "pack" ? n("qty", "Nombre d'articles") + n("price", "Prix du lot (€)", 0.01) : ""}
      ${t === "bogo" ? n("buy", "Achetés") + n("get", "Offerts") : ""}
      ${t === "percent_qty" ? n("minQty", "Dès (articles)") + n("percent", "Remise (%)") : ""}
      ${t === "percent" ? n("percent", "Remise (%)") : ""}
      ${t === "amount_qty" ? n("minQty", "Dès (articles)") + n("amount", "Remise (€)", 0.01) : ""}
      <div><label>Début (facultatif)</label><input type="date" data-k="start" value="${esc(P.start || "")}"></div><div><label>Fin incluse (facultatif)</label><input type="date" data-k="end" value="${esc(P.end || "")}"></div></div>
      <label class="chk"><input type="checkbox" id="pact" ${P.active !== false ? "checked" : ""}> Promotion active</label>
      ${isNew ? `<label>Nom interne</label><input id="pid" value="${esc(P.id)}" placeholder="rempli automatiquement">` : ""}</div>
    <div class="card"><h2>Texte affiché au client</h2>${tri3(P, "label", "Texte", 0)}
      ${t !== "code" ? `<h2 style="margin-top:18px">S'applique à</h2><p class="small muted">Rien de coché = toute la boutique.</p>
        <div class="row">${c.categories.map(x => `<label class="chk" style="margin:4px 10px 0 0"><input type="checkbox" data-cat="${esc(x.id)}" ${P.categories.includes(x.id) ? "checked" : ""}> ${esc(x.fr)}</label>`).join("")}</div>
        <label>Produits précis</label><div class="chips">${P.products.map((pid, i) => { const p = c.products.find(x => x.id === pid); return `<span class="chip">${esc(p ? p.fr.name : pid)} <button class="linkbtn warn" data-rmp="${i}">×</button></span>`; }).join("") || `<span class="small muted">Aucun.</span>`}</div>
        <select id="addp"><option value="">+ Ajouter un produit…</option>${c.products.filter(p => !P.products.includes(p.id)).map(p => `<option value="${esc(p.id)}">${esc(p.fr.name)}</option>`).join("")}</select>` : `<p class="small muted" style="margin-top:14px">Le code s'applique à tout le panier (hors livraison).</p>`}
    </div></div>
    <div class="savebar"><span id="perr" class="err"></span><button class="btn" id="psave">${isNew ? "Créer la promotion" : "Enregistrer"}</button></div>`);
    $("#ptype").onchange = e => { collect(); P.type = e.target.value; draw(); };
    if ($("#unit")) $("#unit").onchange = e => { collect(); const v = P.percent || P.amount; if (e.target.value === "amount") { P.amount = v; delete P.percent; } else { P.percent = v; delete P.amount; } draw(); };
    document.querySelectorAll("[data-rmp]").forEach(b => b.onclick = () => { collect(); P.products.splice(+b.dataset.rmp, 1); draw(); });
    if ($("#addp")) $("#addp").onchange = e => { collect(); if (e.target.value) P.products.push(e.target.value); draw(); };
    $("#psave").onclick = async () => { collect(); $("#perr").textContent = "";
      const pid = isNew ? slug($("#pid").value || P.code || P.label_fr) : P.id;
      if (!pid) { $("#perr").textContent = "Donnez un texte à la promotion."; return; }
      try { await api("promos/" + pid, { method: "POST", body: { promo: P, create: isNew } }); toast(isNew ? "Promotion créée" : "Promotion enregistrée"); location.hash = "#/promos"; }
      catch (e) { $("#perr").textContent = prErr(e); } };
  };
  const collect = () => {
    document.querySelectorAll("[data-k]").forEach(el => { const k = el.dataset.k; P[k] = el.type === "number" ? (el.value === "" ? null : Number(el.value)) : el.value.trim(); });
    readTri(document, P); if ($("#pact")) P.active = $("#pact").checked;
    if (document.querySelector("[data-cat]")) P.categories = [...document.querySelectorAll("[data-cat]:checked")].map(x => x.dataset.cat);
    if (P.code) P.code = P.code.toUpperCase();
  };
  draw();
}
async function promosHistory() {
  const r = await api("promos/history");
  setMain(`<a href="#/promos" class="small">← Promotions</a><h1 style="margin-top:8px">Historique des promotions</h1>
    <div class="card">${r.versions.length ? `<table><tbody>${r.versions.map(v => `<tr><td class="small">${dt(v.at)}</td><td>${esc(v.note)}</td><td class="small muted hide-m">${esc(v.by)}</td><td><button class="btn ghost" data-k="${esc(v.key)}">Revenir</button></td></tr>`).join("")}</tbody></table>` : `<p class="empty">Pas encore d'historique.</p>`}</div>`);
  document.querySelectorAll("[data-k]").forEach(b => b.onclick = async () => { if (!confirm("Remettre les promotions comme avant cette modification ?")) return;
    try { await api("promos/restore", { method: "POST", body: { key: b.dataset.k } }); toast("Promotions restaurées"); location.hash = "#/promos"; } catch (e) { toast(prErr(e)); } });
}
const SEASON_OPTS = [["auto", "Automatique selon la date"], ["off", "Aucune"], ["blackfriday", "Black Friday"], ["noel", "Noël"], ["blanc", "Mois du blanc (janvier)"], ["ramadan", "Ramadan & Aïd"], ["valentin", "Saint-Valentin"],
  ["printemps", "Printemps"], ["meres", "Fête des mères"], ["ete", "Été"], ["rentree", "Rentrée"], ["automne", "Automne"]];
async function shopSettingsCard() {
  const r = await api("settings"); const s = r.shop || {};
  const m = (k, label) => `<div><label>${label}</label><input type="number" step="0.01" min="0" data-s="${k}" value="${esc(s[k] ?? "")}"></div>`;
  return `<div class="card" id="shopcard" style="margin-top:14px"><h2>Livraison, cadeau, contact</h2>
    <div class="grid g2">${m("deliveryFee", "Livraison à Amiens (€)")}${m("freeDeliveryFrom", "Offerte à Amiens dès (€)")}${m("relayFee", "Point relais (€)")}${m("relayFreeFrom", "Point relais offert dès (€)")}</div>
    <p class="small muted">Mettez 0 dans les deux frais pour « livraison toujours offerte ».</p>
    <label class="chk"><input type="checkbox" data-s="cardPayment" ${s.cardPayment !== false ? "checked" : ""}> Paiement par carte (SumUp) proposé</label>
    <label class="chk"><input type="checkbox" data-s="giftOn" ${s.giftFrom > 0 ? "checked" : ""}> Cadeau offert</label>
    <div class="grid g2"><div><label>Dès (€) – 0,01 = avec chaque commande</label><input type="number" step="0.01" min="0" data-s="giftFrom" value="${esc(s.giftFrom || 0.01)}"></div><div><label>Cadeau (FR)</label><input data-s="gift_fr" value="${esc(s.gift_fr || "")}"></div>
      <div><label>Cadeau (EN)</label><input data-s="gift_en" value="${esc(s.gift_en || "")}"></div><div><label>Cadeau (AR)</label><input dir="rtl" data-s="gift_ar" value="${esc(s.gift_ar || "")}"></div></div>
    <label>Saison / événement affiché</label><select id="season">${SEASON_OPTS.map(([k, l]) => `<option value="${k}" ${((r.season || {}).mode || "auto") === k ? "selected" : ""}>${l}</option>`).join("")}</select>
    <div class="grid g2"><div><label>WhatsApp (format international, sans +)</label><input data-s="whatsapp" value="${esc(s.whatsapp || "")}"></div><div><label>Téléphone affiché</label><input data-s="phoneDisplay" value="${esc(s.phoneDisplay || "")}"></div>
      <div><label>E-mail affiché</label><input data-s="email" value="${esc(s.email || "")}"></div><div><label>Instagram</label><input data-s="instagram" value="${esc(s.instagram || "")}"></div><div><label>Facebook</label><input data-s="facebook" value="${esc(s.facebook || "")}"></div></div>
    <p class="err" id="serr"></p><p><button class="btn" id="ssave2">Enregistrer les réglages</button></p></div>
    <div class="card" style="margin-top:14px"><h2>Google</h2><p class="small">Chaque produit a maintenant sa propre page lisible par Google (ex. <a href="/p/couette-patous" target="_blank" rel="noopener">darlinmaison.fr/p/couette-patous</a>).</p>
      <p class="small">Plan du site : <a href="/sitemap.xml" target="_blank" rel="noopener">darlinmaison.fr/sitemap.xml</a> — à déclarer dans Google Search Console.</p>
      <p class="small">Flux produits : <a href="/feed.xml" target="_blank" rel="noopener">darlinmaison.fr/feed.xml</a> — à déclarer dans Google Merchant Center pour apparaître gratuitement dans Google Shopping.</p></div>`;
}
function bindShopSettings() {
  const b = $("#ssave2"); if (!b) return;
  b.onclick = async () => { const shop = {}; document.querySelectorAll("#shopcard [data-s]").forEach(el => { shop[el.dataset.s] = el.type === "checkbox" ? el.checked : el.value.trim(); });
    $("#serr").textContent = "";
    try { await api("settings", { method: "POST", body: { shop, season: { mode: $("#season").value } } }); toast("Réglages enregistrés – visibles sur la boutique dans moins d'une minute"); }
    catch (e) { $("#serr").textContent = prErr(e); } };
}

/* ---------- catégories ---------- */
async function categories() {
  const [r, c] = await Promise.all([api("categories"), loadCatalog()]);
  let list = r.categories.map(x => ({ ...x }));
  const CERR = { cat_id: "Identifiant de catégorie invalide ou déjà utilisé.", cat_name: "Chaque catégorie doit avoir un nom (FR).", cat_img: "Chaque catégorie doit avoir une photo.", categories: "Entre 1 et 12 catégories." };
  const draw = () => {
    setMain(`<a href="#/produits" class="small">← Produits</a><h1 style="margin-top:8px">Catégories</h1>
      <p class="small muted">Les catégories apparaissent sur l'accueil, dans le menu (s'il n'a pas été personnalisé) et en bas du site. Une catégorie qui contient des produits ne peut pas être retirée.</p>
      <div class="blist">${list.map((x, i) => `<div class="brow" data-i="${i}"><div class="vrow" style="border:0;padding:0">
        <button class="pick" data-pick="${i}">${x.img ? `<img src="${esc(src(x.img))}" alt="">` : "+ Photo"}</button>
        <div class="vf"><div class="grid g3"><div><label>Nom (FR)</label><input data-c="fr" value="${esc(x.fr)}"></div><div><label>Nom (EN)</label><input data-c="en" value="${esc(x.en || "")}"></div><div><label>Nom (AR)</label><input dir="rtl" data-c="ar" value="${esc(x.ar || "")}"></div></div>
        <div class="row small"><span class="muted">#${esc(x.id)} · ${x.n || 0} produit(s)</span><span class="right row"><button class="linkbtn" data-up="${i}" ${i ? "" : "disabled"}>↑</button><button class="linkbtn" data-dn="${i}" ${i < list.length - 1 ? "" : "disabled"}>↓</button>
          ${x.n ? "" : `<button class="linkbtn warn" data-rm="${i}">Retirer</button>`}</span></div></div></div></div>`).join("")}</div>
      <div class="row" style="margin-top:12px"><button class="btn ghost" id="cadd" ${list.length >= 12 ? "disabled" : ""}>+ Nouvelle catégorie</button></div>
      <div class="savebar"><span id="cerr" class="err"></span><button class="btn" id="csave">Enregistrer</button></div>`);
    document.querySelectorAll("[data-pick]").forEach(b => b.onclick = () => { collect(); mediaPicker(c, p => { list[+b.dataset.pick].img = p; draw(); }); });
    document.querySelectorAll("[data-up]").forEach(b => b.onclick = () => { collect(); const i = +b.dataset.up; [list[i - 1], list[i]] = [list[i], list[i - 1]]; draw(); });
    document.querySelectorAll("[data-dn]").forEach(b => b.onclick = () => { collect(); const i = +b.dataset.dn; [list[i + 1], list[i]] = [list[i], list[i + 1]]; draw(); });
    document.querySelectorAll("[data-rm]").forEach(b => b.onclick = () => { collect(); list.splice(+b.dataset.rm, 1); draw(); });
    $("#cadd").onclick = () => { collect(); const name = prompt("Nom de la nouvelle catégorie (en français) :"); if (!name) return; const id = slug(name);
      if (!id || list.some(x => x.id === id)) return toast("Ce nom est déjà utilisé."); list.push({ id, fr: name.trim(), en: "", ar: "", img: "", n: 0 }); draw(); };
    $("#csave").onclick = async () => { collect(); $("#cerr").textContent = "";
      try { await api("categories", { method: "POST", body: { categories: list.map(({ n, ...x }) => x) } }); CAT = null; toast("Catégories enregistrées – visibles sur la boutique dans moins d'une minute"); render(); }
      catch (e) { $("#cerr").textContent = String(e.code || "").startsWith("cat_used") ? "Une catégorie retirée contient encore des produits." : (CERR[e.code] || errMsg(e)); } };
  };
  const collect = () => document.querySelectorAll(".brow[data-i]").forEach(row => { const x = list[+row.dataset.i]; row.querySelectorAll("[data-c]").forEach(el => x[el.dataset.c] = el.value.trim()); });
  draw();
}

/* ---------- journal & paramètres ---------- */
async function journal() {
  const r = await api("activity");
  const A = { login: "Connexion", setup: "Installation", password: "Mot de passe modifié", order_update: "Commande modifiée", customer_forget: "Client effacé (RGPD)", customers_export: "Export clients", backup: "Sauvegarde téléchargée",
    product_save: "Produit modifié", product_create: "Produit créé", product_quick: "Produit (stock / en ligne)", catalog_restore: "Catalogue restauré", media_upload: "Photo ajoutée", site_save: "Mise en page modifiée", site_restore: "Mise en page restaurée",
    categories_save: "Catégories modifiées", promo_save: "Promotion modifiée", promo_create: "Promotion créée", promos_restore: "Promotions restaurées", settings_save: "Réglages modifiés" };
  setMain(`<h1>Journal d'activité</h1><div class="card">${r.activity.length ? `<table><tbody>${r.activity.map(a => `<tr><td class="small">${dt(a.at)}</td><td>${esc(A[a.action] || a.action)}</td><td class="small muted">${esc(a.admin)}</td><td class="small muted hide-m">${esc((a.details || "").slice(0, 80))}</td></tr>`).join("")}</tbody></table>` : `<p class="empty">Rien pour le moment.</p>`}</div>`);
}
async function settings() {
  setMain(`<h1>Paramètres</h1><div class="grid two">
    <div class="card"><h2>Mot de passe</h2><form id="pw"><label>Mot de passe actuel</label><input name="current" type="password" required autocomplete="current-password">
      <label>Nouveau mot de passe (10 caractères minimum)</label><input name="password" type="password" required minlength="10" autocomplete="new-password">
      <p class="err" id="e" hidden></p><p style="margin-top:14px"><button class="btn">Changer le mot de passe</button></p></form></div>
    <div class="card"><h2>Sauvegarde</h2><p class="small muted">Télécharge toutes les commandes, clients et l'historique dans un fichier. Cloudflare garde aussi un historique automatique de la base (Time Travel) permettant de la restaurer à un instant passé.</p>
      <a class="btn ghost" href="/api/admin/backup">Télécharger une sauvegarde</a>
      <h2 style="margin-top:20px">Compte</h2><p class="small">${esc(ME.name)} · ${esc(ME.email)} · ${esc(ME.role === "owner" ? "Propriétaire" : ME.role)}</p></div></div>
    ${await shopSettingsCard()}
    <p class="small muted" style="margin-top:14px">Sur téléphone : <a href="#/clients">Clients</a> · <a href="#/promos">Promotions</a> · <a href="#/photos">Photos</a> · <a href="#/journal">Journal</a></p>`);
  bindShopSettings();
  $("#pw").onsubmit = async ev => { ev.preventDefault(); const f = new FormData(ev.target);
    try { await api("password", { method: "POST", body: Object.fromEntries(f) }); toast("Mot de passe modifié"); ev.target.reset(); $("#e").hidden = true; }
    catch (e) { $("#e").hidden = false; $("#e").innerHTML = errMsg(e); } };
}

window.addEventListener("hashchange", () => { if (ME) render(); });
boot();
})();
