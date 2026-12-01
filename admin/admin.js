/* Dar Lin Maison – Administration (phase 2 : connexion, tableau de bord, commandes, clients, journal, sauvegarde) */
(() => {
const $ = s => document.querySelector(s);
const app = $("#app");
const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const eur = c => (Number(c || 0) / 100).toLocaleString("fr-FR", { style: "currency", currency: "EUR" });
const dt = s => s ? new Date(s).toLocaleString("fr-FR", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "";
const d = s => s ? new Date(s).toLocaleDateString("fr-FR") : "";
const MODES = { market: "Retrait au marché", home: "Livraison Amiens", relay: "Point relais Mondial Relay" };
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
const NAV = [["", "Tableau de bord", "▦"], ["commandes", "Commandes", "🧾"], ["clients", "Clients", "👥"], ["produits", "Produits", "🛏"], ["journal", "Journal", "🕘"], ["parametres", "Paramètres", "⚙"]];
function shell(active, inner) {
  return `<div class="layout"><aside class="side"><div class="brand">DAR LIN MAISON<small>Administration</small></div>
    ${NAV.map(([h, l, i]) => `<a href="#/${h}" class="${active === h ? "on" : ""}"><span>${i}</span>${l}</a>`).join("")}
    <div class="grow"></div><a href="/" target="_blank" rel="noopener">↗ Voir la boutique</a><a href="#" id="logout">⏻ Déconnexion</a></aside>
    <main class="main">${inner}</main></div>
    <nav class="mnav">${NAV.filter(n => n[0] !== "journal").map(([h, l, i]) => `<a href="#/${h}" class="${active === h ? "on" : ""}">${i}<br>${l}</a>`).join("")}</nav>`;
}
function bindShell() { const l = $("#logout"); if (l) l.onclick = async e => { e.preventDefault(); await api("logout", { method: "POST" }).catch(() => {}); ME = null; render(); }; }
async function render() {
  if (!ME) { try { const s = await api("state"); ME = s.admin; if (!ME) return s.needsSetup ? setupView(s) : loginView(); } catch (e) { return loginView(); } }
  const h = location.hash.replace(/^#\/?/, ""), [page, id] = h.split("/");
  const views = { "": dashboard, commandes: orders, commande: order, clients: customers, client: customer, produits: products, journal: journal, parametres: settings };
  const fn = views[page] || dashboard;
  app.innerHTML = shell(page in views ? (page === "commande" ? "commandes" : page === "client" ? "clients" : page) : "", `<p class="muted">Chargement…</p>`); bindShell();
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
    <div class="card" style="margin-top:14px"><div class="row"><h2>Dernières commandes</h2><a class="right small" href="#/commandes">Tout voir</a></div>${ordersTable(r.recent)}</div>`);
  $("#days").onchange = e => { sessionStorage.setItem("dl_days", e.target.value); render(); };
  bindRows();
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
function customerMessage(o) {
  const st = { payee: "a bien été payée, merci ! Nous la préparons.", preparation: "est en cours de préparation.", expediee: "a été expédiée.", relais: "est disponible dans votre point relais.",
    livree: "a été livrée. Merci pour votre confiance !", annulee: "a été annulée.", remboursee: "a été remboursée.", nouvelle: "est bien reçue, merci !", attente: "attend le paiement." }[o.status] || "a été mise à jour.";
  return `Bonjour ${o.name || ""}, votre commande Dar Lin Maison ${o.id} (${eur(o.total)}) ${st}` + (o.tracking ? `\nN° de suivi : ${o.tracking}` : "") + (o.status === "livree" ? `\nVotre avis nous aide beaucoup : https://darlinmaison.fr/avis` : "");
}
async function order(id) {
  const r = await api("orders/" + encodeURIComponent(id));
  const o = r.order; STATUSES = r.statuses;
  const EV = { created: "Commande créée", paid: "Paiement confirmé par SumUp", status: "Statut modifié", tracking: "N° de suivi", note: "Note interne modifiée", message: "Message envoyé au client", test: "Marquée test" };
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

/* ---------- produits (phase 3) ---------- */
async function products() {
  setMain(`<h1>Produits</h1><div class="card"><p>La gestion des produits, des stocks et des photos arrive dans cet espace à la prochaine étape.</p>
    <p>En attendant, vous pouvez toujours modifier les produits, prix et promotions dans l'ancien éditeur :</p><p><a class="btn" href="/admin-cms/" target="_blank" rel="noopener">Ouvrir l'éditeur de contenu</a></p></div>`);
}

/* ---------- journal & paramètres ---------- */
async function journal() {
  const r = await api("activity");
  const A = { login: "Connexion", setup: "Installation", password: "Mot de passe modifié", order_update: "Commande modifiée", customer_forget: "Client effacé (RGPD)", customers_export: "Export clients", backup: "Sauvegarde téléchargée" };
  setMain(`<h1>Journal d'activité</h1><div class="card">${r.activity.length ? `<table><tbody>${r.activity.map(a => `<tr><td class="small">${dt(a.at)}</td><td>${esc(A[a.action] || a.action)}</td><td class="small muted">${esc(a.admin)}</td><td class="small muted hide-m">${esc((a.details || "").slice(0, 80))}</td></tr>`).join("")}</tbody></table>` : `<p class="empty">Rien pour le moment.</p>`}</div>`);
}
async function settings() {
  setMain(`<h1>Paramètres</h1><div class="grid two">
    <div class="card"><h2>Mot de passe</h2><form id="pw"><label>Mot de passe actuel</label><input name="current" type="password" required autocomplete="current-password">
      <label>Nouveau mot de passe (10 caractères minimum)</label><input name="password" type="password" required minlength="10" autocomplete="new-password">
      <p class="err" id="e" hidden></p><p style="margin-top:14px"><button class="btn">Changer le mot de passe</button></p></form></div>
    <div class="card"><h2>Sauvegarde</h2><p class="small muted">Télécharge toutes les commandes, clients et l'historique dans un fichier. Cloudflare garde aussi un historique automatique de la base (Time Travel) permettant de la restaurer à un instant passé.</p>
      <a class="btn ghost" href="/api/admin/backup">Télécharger une sauvegarde</a>
      <h2 style="margin-top:20px">Compte</h2><p class="small">${esc(ME.name)} · ${esc(ME.email)} · ${esc(ME.role === "owner" ? "Propriétaire" : ME.role)}</p></div></div>`);
  $("#pw").onsubmit = async ev => { ev.preventDefault(); const f = new FormData(ev.target);
    try { await api("password", { method: "POST", body: Object.fromEntries(f) }); toast("Mot de passe modifié"); ev.target.reset(); $("#e").hidden = true; }
    catch (e) { $("#e").hidden = false; $("#e").innerHTML = errMsg(e); } };
}

window.addEventListener("hashchange", () => { if (ME) render(); });
boot();
})();
