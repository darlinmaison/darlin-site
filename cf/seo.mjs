// Outils SEO : adresse absolue des photos, échappement XML/HTML.
export const ORIGIN = "https://darlinmaison.fr";
export const absImg = n => { const s = String(n || ""); return s.startsWith("/") ? ORIGIN + s : ORIGIN + "/" + s.replace(/^img\//, ""); };
export const xesc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" }[c]));
export const live = p => p && p.active !== false && !String(p.id || "").startsWith("test-");
// Livraison et retours pour les données produit Google (Fiches de marchand).
export const offerExtras = price => ({
  shippingDetails: { "@type": "OfferShippingDetails",
    shippingRate: { "@type": "MonetaryAmount", value: Number(price) >= 15 ? 0 : 3.9, currency: "EUR" },
    shippingDestination: { "@type": "DefinedRegion", addressCountry: "FR" },
    deliveryTime: { "@type": "ShippingDeliveryTime",
      handlingTime: { "@type": "QuantitativeValue", minValue: 0, maxValue: 2, unitCode: "DAY" },
      transitTime: { "@type": "QuantitativeValue", minValue: 3, maxValue: 5, unitCode: "DAY" } } },
  hasMerchantReturnPolicy: { "@type": "MerchantReturnPolicy", applicableCountry: "FR",
    returnPolicyCategory: "https://schema.org/MerchantReturnFiniteReturnWindow", merchantReturnDays: 14,
    returnMethod: "https://schema.org/ReturnByMail", returnFees: "https://schema.org/ReturnFeesCustomerResponsibility" }
});
