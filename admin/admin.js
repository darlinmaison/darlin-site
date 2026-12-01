/* Dar Lin Maison – Administration : connexion, tableau de bord, commandes, clients, produits, stock, photos, journal, sauvegarde */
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
const NAV = [["", "Tableau de bord", "▦"], ["commandes", "Commandes", "🧾"], ["clients", "Clients", "👥"], ["produits", "Produits", "🛏"], ["photos", "Photos", "🖼"], ["journal", "Journal", "🕘"], ["parametres", "Paramètres", "⚙"]];
function shell(active, inner) {
  return `<div class="layout"><aside class="side"><div class="brand">DAR LIN MAISON<small>Administration</small></div>
    ${NAV.map(([h, l, i]) => `<a href="#/${h}" class="${active === h ? "on" : ""}"><span>${i}</span>${l}</a>`).join("")}
    <div class="grow"></div><a href="/" target="_blank" rel="noopener">↗ Voir la boutique</a><a href="#" id="logout">⏻ Déconnexion</a></aside>
    <main class="main">${inner}</main></div>
    <nav class="mnav">${NAV.filter(n => !["journal", "photos"].includes(n[0])).map(([h, l, i]) => `<a href="#/${h}" class="${active === h ? "on" : ""}">${i}<br>${l}</a>`).join("")}</nav>`;
}
function bindShell() { const l = $("#logout"); if (l) l.onclick = async e => { e.preventDefault(); await api("logout", { method: "POST" }).catch(() => {}); ME = null; render(); }; }
async function render() {
  if (!ME) { try { const s = await api("state"); ME = s.admin; if (!ME) return s.needsSetup ? setupView(s) : loginView(); } catch (e) { return loginView(); } }
  const h = location.hash.replace(/^#\/?/, ""), [page, id] = h.split("/");
  const views = { "": dashboard, commandes: orders, commande: order, clients: customers, client: customer, produits: products, produit: product, versions: versions, photos: medias, journal: journal, parametres: settings };
  const ACTIVE = { commande: "commandes", client: "clients", produit: "produits", versions: "produits" };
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
  setMain(`<div class="row"><h1>Produits</h1><span class="right row"><a class="btn ghost" href="#/versions">Historique</a><a class="btn" href="#/produit/nouveau">+ Nouveau produit</a></span></div>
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

/* ---------- journal & paramètres ---------- */
async function journal() {
  const r = await api("activity");
  const A = { login: "Connexion", setup: "Installation", password: "Mot de passe modifié", order_update: "Commande modifiée", customer_forget: "Client effacé (RGPD)", customers_export: "Export clients", backup: "Sauvegarde téléchargée",
    product_save: "Produit modifié", product_create: "Produit créé", product_quick: "Produit (stock / en ligne)", catalog_restore: "Catalogue restauré", media_upload: "Photo ajoutée" };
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
