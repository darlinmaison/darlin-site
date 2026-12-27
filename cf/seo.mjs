// Outils SEO : adresse absolue des photos, échappement XML/HTML.
export const ORIGIN = "https://darlinmaison.fr";
export const absImg = n => { const s = String(n || ""); return s.startsWith("/") ? ORIGIN + s : ORIGIN + "/" + s.replace(/^img\//, ""); };
export const xesc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" }[c]));
export const live = p => p && p.active !== false && !String(p.id || "").startsWith("test-");
