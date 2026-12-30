window.DL_BOOT = function(DATA){
"use strict";
const S = DATA.settings, SHOP = S.shop, E = window.DLEngine, SITE = DATA.site || {};
const PALL = DATA.products.filter(p => p.active !== false), P = PALL.filter(p => !String(p.id).startsWith("test-")), CATS = S.categories, PROMOS = DATA.promos || [], REV = (DATA.reviews || []).filter(r => r.id!=="mxc6a6mncgsxv").slice().sort((a,b)=>String(b.date||"").localeCompare(String(a.date||"")));
const C = { relayFee: E.cents(SHOP.relayFee != null ? SHOP.relayFee : 5.9), relayFreeFrom: E.cents(SHOP.relayFreeFrom || 60), whatsapp: SHOP.whatsapp, phoneDisplay: SHOP.phoneDisplay, email: SHOP.email, instagram: SHOP.instagram, facebook: SHOP.facebook,
  deliveryFee: E.cents(SHOP.deliveryFee), freeDeliveryFrom: E.cents(SHOP.freeDeliveryFrom), cardPayment: !!SHOP.cardPayment , colissimoFee: E.cents(SHOP.colissimoFee != null ? SHOP.colissimoFee : 11.9), mrBrand: String(SHOP.mrBrand || "BDTEST  "), colissimoFreeFrom: E.cents(SHOP.colissimoFreeFrom || 30)};
const pc = p => E.cents(p.price);
const $ = (s, el=document) => el.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const store = {
  get(k, d){ try{ const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; }catch(e){ return d; } },
  set(k, v){ try{ localStorage.setItem(k, JSON.stringify(v)); }catch(e){} }
};

/* ---------- textes ---------- */
const T = {
  fr: {
    top1:"Livraison offerte partout en France", top2:"Livraison à domicile sur Amiens", top3:"Commande facile par WhatsApp",
    nav_chambre:"Chambre", nav_bain:"Salle de bain", nav_table:"Table & cuisine", nav_rideaux:"Rideaux", nav_affaires:"Petits prix", nav_marche:"Nous trouver",
    search:"Rechercher un produit (drap, nappe, serviette…)", cart:"Panier", menu:"Menu", lang:"العربية",
    hero_eyebrow:"Linge de maison · Amiens",
    hero_h:"Dormez bien,<br><em>vivez doux.</em>",
    hero_p:"Parures, draps, serviettes, nappes et rideaux de grandes marques, à petits prix. À retirer au marché ou livrés chez vous à Amiens.",
    hero_cta:"Découvrir la boutique", hero_cta2:"Commander sur WhatsApp", hero_cap:"Parure 3 pièces · 25 €",
    cats_eyebrow:"Nos univers", cats_h:"Toute la maison, pièce par pièce", items:"articles",
    best_eyebrow:"Coups de cœur", best_h:"Nos coups de cœur", see_all:"Tout voir",
    small_eyebrow:"Petits prix", small_h:"À moins de 5 €",
    why_eyebrow:"Pourquoi Dar Lin Maison",
    why1_h:"Grandes marques", why1_p:"Gérard Pasquier, Amphora, Hygie : du linge de qualité, neuf et emballé.",
    why2_h:"Petits prix", why2_p:"Des prix justes toute l'année, et des lots pour les articles du quotidien.",
    why3_h:"Livraison offerte", why3_p:"Partout en France en point relais Mondial Relay.",
    why4_h:"14 jours pour changer d'avis", why4_p:"Article neuf dans son emballage ? On l'échange ou on vous rembourse.",
    mk_eyebrow:"On se voit au marché", mk_day:"Dimanche", mk_h:"Marché d'Amiens Nord", mk_p:"Retrouvez tout le stand Dar Lin Maison chaque dimanche matin. Commandez en ligne, on vous met votre colis de côté : vous passez, vous payez, vous repartez.",
    mk_list1:"Commandez avant samedi 20 h", mk_list2:"Votre commande vous attend au stand", mk_list3:"Paiement sur place",
    mk_map:"Ouvrir dans Google Maps",
    join_h:"Les nouveautés d'abord sur WhatsApp", join_p:"Arrivages, lots, pièces uniques : écrivez-nous « Nouveautés » et recevez les photos avant tout le monde.",
    join_btn:"Écrire « Nouveautés »",
    f_shop:"Boutique", f_help:"Aide", f_legal:"Informations légales", f_contact:"Contact",
    f_about:"Dar Lin Maison, la maison du linge. Une boutique familiale d'Amiens, sur les marchés et en ligne.",
    f_rights:"Tous droits réservés", f_vat:"Prix en euros, toutes taxes comprises.",
    faq:"Questions fréquentes", livraison:"Livraison", retours:"Retours & échanges", about:"Qui sommes-nous", contact_us:"Nous contacter",
    mentions:"Mentions légales", cgv:"Conditions générales de vente", privacy:"Confidentialité",
    add:"Ajouter au panier", added:"Ajouté au panier", wa_order:"Commander sur WhatsApp", colour:"Coloris", qty:"Quantité",
    perk1:"Livraison offerte partout en France", perk2:"Colissimo à domicile partout en France", perk3:"Retour ou échange sous 14 jours", perk4:"Article neuf, emballage d'origine",
    details:"Détails", also:"Vous aimerez aussi", brand:"Marque",
    pack:"Lot de {n} : {p}",
    all:"Tout", sort:"Trier", sort_pop:"Recommandés", sort_up:"Prix croissant", sort_down:"Prix décroissant",
    all_products:"Toute la boutique", affaires_p:"Le linge du quotidien à moins de 5 €, et des lots encore plus malins.",
    results:"Résultats pour « {q} »", no_results:"Aucun produit trouvé. Essayez « drap », « nappe » ou « serviette ».",
    cart_empty:"Votre panier est vide.", continue:"Continuer mes achats", subtotal:"Sous-total", pack_saving:"Remise lots", checkout:"Valider ma commande", remove:"Supprimer",
    co_h:"Ma commande", co_mode:"Mode de réception", co_market:"Retrait au marché d'Amiens Nord", co_market_s:"Gratuit · dimanche matin, au stand Dar Lin Maison",
    co_home:"Livraison à domicile (Amiens)", co_home_s:"{fee} · offerte dès {free} · sous 48 h ouvrées",
    co_relay:"Point relais Mondial Relay (toute la France)", co_relay_s:"{fee} · offert dès {free} · expédié sous 48 h, livré en 3 à 5 jours", co_relay_addr:"Votre adresse complète (code postal + ville) : nous choisissons le point relais le plus proche et vous le confirmons sur WhatsApp",
    co_you:"Vos coordonnées", co_name:"Prénom et nom", co_phone:"Téléphone", co_email:"E-mail (pour la confirmation, facultatif)", co_addr:"Adresse de livraison", co_note:"Un message pour nous ? (facultatif)",
    co_pay:"Paiement", co_pay_txt:"Vous payez à la remise de la commande : espèces ou carte bancaire.", co_card_soon:"Paiement en ligne par carte : bientôt disponible.", co_card:"Payer par carte en ligne",
    co_delivery:"Livraison", co_free:"Offerte", co_total:"Total", co_send:"Envoyer ma commande sur WhatsApp",
    co_after:"WhatsApp s'ouvre avec votre commande déjà écrite : il ne reste qu'à appuyer sur Envoyer. Nous confirmons la disponibilité dans la journée.",
    co_agree:"J'ai lu et j'accepte les conditions générales de vente.", co_fill:"Complétez les champs en orange pour continuer.",
    co_wa_hidden:"Si WhatsApp ne s'ouvre pas, écrivez-nous au {tel} en copiant ce message :", copy:"Copier", copied:"Copié",
    order_hello:"Bonjour Dar Lin Maison, je souhaite commander :",
    low:"Plus que {n} en stock", co_pickup:"Retrait au marché", soldout:"Épuisé", stock_err:"Un article de votre panier n'est plus disponible en quantité suffisante. Réduisez la quantité puis réessayez.", code:"Code promo", apply:"Appliquer", code_ok:"Code appliqué ✓", code_bad:"Ce code n'existe pas ou n'est plus valable.", code_min:"Ce code est valable dès {m} d'achat.",
    pay_card:"Payer maintenant par carte", pay_card_s:"Carte bancaire, Apple Pay ou Google Pay · paiement sécurisé SumUp", pay_cash:"Payer à la remise", pay_now:"Payer par carte",
    pay_after:"Paiement sécurisé par SumUp : Dar Lin Maison ne voit jamais vos données bancaires.", pay_loading:"Préparation du paiement…", pay_error:"Le paiement n'a pas pu démarrer. Réessayez ou commandez sur WhatsApp.",
    buy_now:"Acheter maintenant", ask_q:"Une question sur ce produit ? Écrivez-nous", trust:"Livraison offerte · Retour sous 14 jours · Paiement sécurisé", together:"Souvent acheté ensemble", add_p:"Ajouter · {p}", acc_ship:"Livraison et retours", acc_ship_t:"Livraison offerte partout en France en point relais Mondial Relay (3 à 5 jours ouvrés), ou à domicile avec Colissimo. Vous avez 14 jours après réception pour retourner un article neuf, non lavé, dans son emballage.", acc_pay:"Paiement sécurisé", order_ok_h:"Commande bien reçue !", order_ok_p:"Votre commande n° {ref} est enregistrée. Nous vous contactons rapidement pour confirmer la livraison.", paid_ok_p:"Paiement reçu, commande n° {ref}. Nous préparons votre colis et vous tenons informé(e).", co_confirm:"Valider ma commande", co_after2:"Vous payez à la livraison. Nous confirmons votre commande rapidement.", order_err:"La commande n'a pas pu être envoyée. Vérifiez votre connexion et réessayez.", thanks_h:"Merci pour votre commande !", thanks_p:"Votre paiement est bien reçu (réf. {ref}). Envoyez-nous la commande sur WhatsApp pour convenir de la livraison.", thanks_wa:"Envoyer ma commande sur WhatsApp",
    legal_ar:""
  },
  en: {
    top1:"Free delivery all over France", top2:"Home delivery in Amiens", top3:"Easy ordering on WhatsApp",
    nav_chambre:"Bedroom", nav_bain:"Bathroom", nav_table:"Table & kitchen", nav_rideaux:"Curtains", nav_affaires:"Small prices", nav_marche:"Find us",
    search:"Search a product (sheet, tablecloth, towel…)", cart:"Cart", menu:"Menu", lang:"English",
    hero_eyebrow:"Home linen · Amiens",
    hero_h:"Sleep well,<br><em>live softly.</em>",
    hero_p:"Bed linen, sheets, towels, tablecloths and curtains from trusted brands, at small prices.",
    hero_cta:"Shop now", hero_cta2:"Order on WhatsApp", hero_cap:"",
    cats_eyebrow:"Our collections", cats_h:"The whole home, room by room", items:"items",
    best_eyebrow:"Favourites", best_h:"Our favourites", see_all:"See all",
    small_eyebrow:"Small prices", small_h:"Under €5",
    why_eyebrow:"Why Dar Lin Maison",
    why1_h:"Trusted brands", why1_p:"Gérard Pasquier, Amphora, Hygie: quality home linen, brand new and in its packaging.",
    why2_h:"Small prices", why2_p:"Fair prices all year round, and bundle deals on everyday items.",
    why3_h:"Free delivery", why3_p:"All over France to a Mondial Relay pickup point.",
    why4_h:"14 days to change your mind", why4_p:"Item new and still packed? We exchange it or refund you.",
    mk_eyebrow:"See you at the market", mk_day:"Sunday", mk_h:"Amiens Nord market", mk_p:"Find the whole Dar Lin Maison stall every Sunday morning. Order online and we set your parcel aside: you drop by, pay and go.",
    mk_list1:"Order before Saturday 8 pm", mk_list2:"Your order waits for you at the stall", mk_list3:"Pay on the spot",
    mk_map:"Open in Google Maps",
    join_h:"New arrivals first on WhatsApp", join_p:"New stock, bundles, one-off pieces: send us “New” and get the photos before everyone else.",
    join_btn:"Send “New”",
    f_shop:"Shop", f_help:"Help", f_legal:"Legal information", f_contact:"Contact",
    f_about:"Dar Lin Maison, the home of linen. A family shop from Amiens, at the markets and online.",
    f_rights:"All rights reserved", f_vat:"Prices in euros, all taxes included.",
    faq:"FAQ", livraison:"Delivery", retours:"Returns & exchanges", about:"About us", contact_us:"Contact us",
    mentions:"Legal notice", cgv:"Terms of sale", privacy:"Privacy",
    add:"Add to cart", added:"Added to cart", wa_order:"Order on WhatsApp", colour:"Colour", qty:"Quantity",
    perk1:"Free delivery all over France", perk2:"Colissimo home delivery all over France", perk3:"Return or exchange within 14 days", perk4:"Brand new, original packaging",
    details:"Details", also:"You may also like", brand:"Brand",
    pack:"Bundle of {n}: {p}",
    all:"All", sort:"Sort", sort_pop:"Recommended", sort_up:"Price: low to high", sort_down:"Price: high to low",
    all_products:"All products", affaires_p:"Everyday linen under €5, and even smarter bundles.",
    results:"Results for “{q}”", no_results:"No product found. Try “sheet”, “tablecloth” or “towel”.",
    cart_empty:"Your cart is empty.", continue:"Continue shopping", subtotal:"Subtotal", pack_saving:"Bundle discount", checkout:"Checkout", remove:"Remove",
    co_h:"My order", co_mode:"How would you like to receive it?", co_market:"Pickup at the Amiens Nord market", co_market_s:"Free · Sunday morning, at the Dar Lin Maison stall",
    co_home:"Home delivery (Amiens)", co_home_s:"{fee} · free from {free} · within 48 working hours",
    co_relay:"Mondial Relay pickup point (all of France)", co_relay_s:"{fee} · free from {free} · shipped within 48 h, delivered in 3–5 days", co_relay_addr:"Your full address (postcode + town): we pick the nearest pickup point and confirm it on WhatsApp",
    co_you:"Your details", co_name:"First and last name", co_phone:"Phone", co_email:"Email (for the confirmation, optional)", co_addr:"Delivery address", co_note:"A message for us? (optional)",
    co_pay:"Payment", co_pay_txt:"You pay when you receive your order: cash or card.", co_card_soon:"Online card payment: coming soon.", co_card:"Pay by card online",
    co_delivery:"Delivery", co_free:"Free", co_total:"Total", co_send:"Send my order on WhatsApp",
    co_after:"WhatsApp opens with your order already written: just press Send. We confirm availability the same day.",
    co_agree:"I have read and accept the terms of sale.", co_fill:"Fill in the fields in orange to continue.",
    co_wa_hidden:"If WhatsApp doesn't open, message us at {tel} and copy this text:", copy:"Copy", copied:"Copied",
    order_hello:"Bonjour Dar Lin Maison, je souhaite commander :",
    low:"Only {n} left", co_pickup:"Market pickup", soldout:"Sold out", stock_err:"An item in your basket is no longer available in that quantity. Please reduce the quantity and try again.", code:"Promo code", apply:"Apply", code_ok:"Code applied ✓", code_bad:"This code doesn't exist or has expired.", code_min:"This code is valid from {m}.",
    pay_card:"Pay now by card", pay_card_s:"Bank card, Apple Pay or Google Pay · secure payment by SumUp", pay_cash:"Pay on delivery", pay_now:"Pay by card",
    pay_after:"Secure payment by SumUp: Dar Lin Maison never sees your card details.", pay_loading:"Preparing payment…", pay_error:"Payment could not start. Try again or order on WhatsApp.",
    buy_now:"Buy now", ask_q:"A question about this product? Message us", trust:"Free delivery · 14-day returns · Secure payment", together:"Frequently bought together", add_p:"Add · {p}", acc_ship:"Delivery and returns", acc_ship_t:"Free delivery all over France to a Mondial Relay pickup point (3 to 5 working days), or to your door with Colissimo. You have 14 days after delivery to return an unused, unwashed item in its packaging.", acc_pay:"Secure payment", order_ok_h:"Order received!", order_ok_p:"Your order no. {ref} is saved. We will contact you shortly to confirm delivery.", paid_ok_p:"Payment received, order no. {ref}. We are preparing your parcel and will keep you posted.", co_confirm:"Place my order", co_after2:"You pay on delivery. We confirm your order quickly.", order_err:"The order could not be sent. Check your connection and try again.", thanks_h:"Thank you for your order!", thanks_p:"We've received your payment (ref. {ref}). Send us the order on WhatsApp to arrange delivery.", thanks_wa:"Send my order on WhatsApp",
    legal_ar:"These legal texts are in French, the official language of contracts in France."
  },
  ar: {
    top1:"توصيل مجاني لكل فرنسا", top2:"توصيل للبيت داخل أميان", top3:"اطلب بسهولة عن طريق واتساب",
    nav_chambre:"غرفة النوم", nav_bain:"الحمّام", nav_table:"السفرة والمطبخ", nav_rideaux:"الستائر", nav_affaires:"أسعار صغيرة", nav_marche:"وين تلاقينا",
    search:"دوّر على منتج (شرشف، مفرش، منشفة…)", cart:"السلة", menu:"القائمة", lang:"Français",
    hero_eyebrow:"مفروشات البيت · أميان",
    hero_h:"نوم هني،<br><em>وحياة ناعمة.</em>",
    hero_p:"أطقم شراشف، مناشف، مفارش وستائر من ماركات معروفة وبأسعار صغيرة. استلمها من السوق أو منوصلها لبيتك بأميان.",
    hero_cta:"اكتشف المتجر", hero_cta2:"اطلب على واتساب", hero_cap:"طقم ٣ قطع · ٢٥ €",
    cats_eyebrow:"أقسامنا", cats_h:"كل البيت، غرفة غرفة", items:"منتج",
    best_eyebrow:"الأكثر طلباً", best_h:"المفضّلة عنا", see_all:"شوف الكل",
    small_eyebrow:"أسعار صغيرة", small_h:"أقل من ٥ €",
    why_eyebrow:"ليش دار لين ميزون",
    why1_h:"ماركات معروفة", why1_p:"Gérard Pasquier وAmphora وHygie: مفروشات بجودة عالية، جديدة وبكرتونتها.",
    why2_h:"أسعار صغيرة", why2_p:"أسعار منيحة طول السنة، وعروض بالجملة لأغراض كل يوم.",
    why3_h:"توصيل مجاني", why3_p:"لكل فرنسا لنقطة استلام Mondial Relay.",
    why4_h:"١٤ يوم لتغيّر رأيك", why4_p:"المنتج جديد وبكرتونته؟ منبدّله أو منرجّعلك مصاريك.",
    mk_eyebrow:"منشوفك بالسوق", mk_day:"الأحد", mk_h:"سوق أميان الشمالية", mk_p:"لاقي كل بسطة دار لين ميزون كل أحد الصبح. اطلب أونلاين ومنخبّيلك طلبك: بتمرق، بتدفع، وبتاخده.",
    mk_list1:"اطلب قبل السبت الساعة ٨ المسا", mk_list2:"طلبك بيستناك عالبسطة", mk_list3:"الدفع بالسوق",
    mk_map:"افتح بخرائط غوغل",
    join_h:"الجديد بيوصلك أول على واتساب", join_p:"بضاعة جديدة، عروض، قطع محدودة: ابعتلنا «جديد» وبتوصلك الصور قبل الكل.",
    join_btn:"ابعت «جديد»",
    f_shop:"المتجر", f_help:"مساعدة", f_legal:"معلومات قانونية", f_contact:"تواصل معنا",
    f_about:"دار لين ميزون، بيت المفروشات. متجر عائلي من أميان، بالأسواق وأونلاين.",
    f_rights:"جميع الحقوق محفوظة", f_vat:"الأسعار باليورو وشاملة الضرائب.",
    faq:"أسئلة متكررة", livraison:"التوصيل", retours:"الإرجاع والتبديل", about:"مين نحنا", contact_us:"تواصل معنا",
    mentions:"البيانات القانونية", cgv:"شروط البيع", privacy:"الخصوصية",
    add:"زيد عالسلة", added:"انضاف عالسلة", wa_order:"اطلب على واتساب", colour:"اللون", qty:"الكمية",
    perk1:"توصيل مجاني لكل فرنسا", perk2:"Colissimo للبيت بكل فرنسا", perk3:"إرجاع أو تبديل خلال ١٤ يوم", perk4:"منتج جديد بكرتونته الأصلية",
    details:"التفاصيل", also:"ممكن يعجبك كمان", brand:"الماركة",
    pack:"عرض {n} قطع: {p}",
    all:"الكل", sort:"رتّب", sort_pop:"الأكثر طلباً", sort_up:"السعر من الأقل", sort_down:"السعر من الأعلى",
    all_products:"كل المتجر", affaires_p:"أغراض البيت اليومية بأقل من ٥ €، وعروض أحسن كمان.",
    results:"نتائج «{q}»", no_results:"ما لقينا شي. جرّب «شرشف» أو «مفرش» أو «منشفة».",
    cart_empty:"سلتك فاضية.", continue:"كمّل تسوّق", subtotal:"المجموع", pack_saving:"خصم العروض", checkout:"أكّد الطلب", remove:"شيل",
    co_h:"طلبي", co_mode:"طريقة الاستلام", co_market:"استلام من سوق أميان الشمالية", co_market_s:"مجاني · الأحد الصبح عند بسطة دار لين ميزون",
    co_home:"توصيل للبيت (أميان)", co_home_s:"{fee} · مجاني من {free} · خلال ٤٨ ساعة عمل",
    co_relay:"نقطة استلام Mondial Relay (كل فرنسا)", co_relay_s:"{fee} · مجاني من {free} · منبعته خلال ٤٨ ساعة وبيوصل بـ ٣ لـ ٥ أيام", co_relay_addr:"عنوانك الكامل (الرمز البريدي + المدينة): منختار أقرب نقطة استلام ومنأكدلك ياها عالواتساب",
    co_you:"معلوماتك", co_name:"الاسم والكنية", co_phone:"رقم التلفون", co_email:"الإيميل (للتأكيد، اختياري)", co_addr:"عنوان التوصيل", co_note:"بدك تقلنا شي؟ (اختياري)",
    co_pay:"الدفع", co_pay_txt:"بتدفع وقت تستلم: كاش أو بطاقة بنكية.", co_card_soon:"الدفع بالبطاقة أونلاين: قريباً.", co_card:"ادفع بالبطاقة أونلاين",
    co_delivery:"التوصيل", co_free:"مجاني", co_total:"المجموع الكلي", co_send:"ابعت طلبي على واتساب",
    co_after:"رح ينفتح واتساب وطلبك مكتوب جاهز: بس اضغط إرسال. منأكدلك التوفر بنفس اليوم.",
    co_agree:"قريت ووافقت على شروط البيع.", co_fill:"عبّي الخانات الملوّنة لتكمّل.",
    co_wa_hidden:"إذا ما انفتح واتساب، ابعتلنا على {tel} وانسخ هالرسالة:", copy:"انسخ", copied:"انتسخ",
    order_hello:"مرحبا دار لين ميزون، بدي اطلب:",
    low:"باقي {n} بس", co_pickup:"استلام من السوق", soldout:"خلصت", stock_err:"في قطعة بالسلة ما بقى منها هالكمية. نقّص الكمية وجرّب مرة تانية.", code:"كود الخصم", apply:"طبّق", code_ok:"انطبق الكود ✓", code_bad:"هالكود مش موجود أو انتهى.", code_min:"هالكود بيمشي من {m} وطالع.",
    pay_card:"ادفع هلق بالبطاقة", pay_card_s:"بطاقة بنكية، Apple Pay أو Google Pay · دفع آمن عبر SumUp", pay_cash:"ادفع وقت الاستلام", pay_now:"ادفع بالبطاقة",
    pay_after:"الدفع آمن عبر SumUp: دار لين ميزون ما بتشوف معلومات بطاقتك أبداً.", pay_loading:"عم نجهّز الدفع…", pay_error:"ما زبط الدفع. جرّب مرة تانية أو اطلب على واتساب.",
    buy_now:"اشتري هلق", ask_q:"عندك سؤال عن هالمنتج؟ راسلنا", trust:"توصيل مجاني · إرجاع خلال ١٤ يوم · دفع آمن", together:"بينشروا مع بعض", add_p:"زيد · {p}", acc_ship:"التوصيل والإرجاع", acc_ship_t:"التوصيل مجاني لكل فرنسا لنقطة استلام Mondial Relay (٣ لـ ٥ أيام عمل)، أو للبيت مع Colissimo. عندك ١٤ يوم بعد الاستلام لترجّع القطعة جديدة وما انغسلت وبكيسها.", acc_pay:"دفع آمن", order_ok_h:"وصلنا طلبك!", order_ok_p:"طلبك رقم {ref} انسجّل. منتواصل معك قريباً لنأكد التوصيل.", paid_ok_p:"وصلنا الدفع، طلب رقم {ref}. عم نجهّز طردك ومنخبّرك.", co_confirm:"أكّد طلبي", co_after2:"بتدفع وقت التوصيل. منأكد طلبك بسرعة.", order_err:"ما قدرنا نبعت الطلب. تأكد من الإنترنت وجرّب مرة تانية.", thanks_h:"شكراً على طلبك!", thanks_p:"وصلنا الدفع (رقم {ref}). ابعتلنا الطلب على واتساب لنتفق على التوصيل.", thanks_wa:"ابعت طلبي على واتساب",
    legal_ar:"النص القانوني مكتوب بالفرنسية لأنه هي اللغة الرسمية للعقد بفرنسا."
  }
};Object.assign(T.fr, {chat_wa:"Nous écrire par e-mail", rv_note:"Nous publions tous les avis réels, positifs comme négatifs, sans les modifier.", pay_error:"Le paiement n'a pas pu démarrer. Réessayez dans un instant.", co_relay_addr:"Votre point relais", co_relay_s:"Offert · choisissez votre point relais sur la carte · livré en 3 à 5 jours", co_colis:"Colissimo à domicile (toute la France)", co_colis_s:"{fee} · livré dans votre boîte aux lettres en 2 jours ouvrables après expédition", co_home:"Livraison à domicile (Amiens et alentours)", co_home_s:"Offerte · livrée par nos soins sous 48 h ouvrées"});
Object.assign(T.en, {chat_wa:"Email us", rv_note:"We publish every genuine review, positive or negative, without editing it.", pay_error:"Payment could not start. Please try again in a moment.", co_relay_addr:"Your pickup point", co_relay_s:"Free · choose your pickup point on the map · delivered in 3–5 days", co_colis:"Colissimo home delivery (all of France)", co_colis_s:"{fee} · delivered to your letterbox within 2 working days of dispatch", co_home:"Home delivery (Amiens area)", co_home_s:"Free · delivered by us within 48 working hours"});
Object.assign(T.ar, {chat_wa:"راسلنا عالإيميل", rv_note:"منحط كل التقييمات الحقيقية، الحلوة والسيئة، بدون ما نغيّر فيها.", pay_error:"ما زبط يبلّش الدفع. جرّب كمان شوي.", co_relay_addr:"نقطة الاستلام", co_relay_s:"مجاني · اختار نقطة الاستلام عالخريطة · بيوصل بـ ٣ لـ ٥ أيام", co_colis:"Colissimo للبيت (كل فرنسا)", co_colis_s:"{fee} · بيوصل لصندوق البريد خلال يومين عمل بعد الإرسال", co_home:"توصيل للبيت (أميان وحواليها)", co_home_s:"مجاني · منوصّله نحنا خلال ٤٨ ساعة عمل"});

let lang = store.get("dl_lang", "fr"); if(!T[lang]) lang = "fr";
const t = (k, vars) => { let s = (T[lang][k] ?? T.fr[k] ?? k); if(vars) for(const v in vars) s = s.replace("{"+v+"}", vars[v]); return s; };
const L = o => o[lang] || o.fr;
const eur = c => (c/100).toLocaleString(lang==="ar" ? "fr-FR" : "fr-FR", {style:"currency", currency:"EUR", minimumFractionDigits: c%100 ? 2 : 0});
const IMGV = "p4"; const img = n => { const u = /[\/.]/.test(String(n)) ? String(n) : "img/" + n + ".jpg"; return /^img\//.test(u) && !u.includes("?") ? u + "?v=" + IMGV : u; };
const absImg = n => { const s = img(n); return s.startsWith("/") ? "https://darlinmaison.fr" + s : "https://darlinmaison.fr/" + s.replace(/^img\//,""); };
const waURL = text => "https://wa.me/" + C.whatsapp + "?text=" + encodeURIComponent(text);

/* textes ajoutés : confiance, entretien, tailles, assistant */
const X = {
  fr: {
    tr1_h:"Livraison sur Amiens", tr1_p:"Sous 48 h, offerte dès {free}",
    tr2_h:"Paiement sécurisé", tr2_p:"Carte, Apple Pay, Google Pay",
    tr3_h:"Expédié sous 48 h", tr3_p:"Livré en 3 à 5 jours en point relais",
    tr4_h:"14 jours pour changer d'avis", tr4_p:"Échange ou remboursement",
    care_h:"Conseils d'entretien", size_h:"Guide des tailles", pay_h:"Paiement 100 % sécurisé",
    pay_list:"Carte bancaire · Apple Pay · Google Pay",
    photo_note:"Photo du produit réel dans son emballage d'origine.",
    chat_open:"Une question ?", chat_title:"Assistant Dar Lin Maison", chat_hi:"Bonjour 👋 Je réponds tout de suite aux questions les plus fréquentes. Choisissez un sujet :",
    chat_more:"Autre question", chat_wa:"Parler à Ahmad sur WhatsApp", chat_back:"Autres questions",
    lang_name:"Français",
    rv_h:"Ce que disent nos clients", rv_none:"Soyez le premier à donner votre avis !", rv_count:"{n} avis", rv_verified:"Achat vérifié", rv_write:"Donner mon avis",
    rv_form_h:"Votre avis sur Dar Lin Maison", rv_name:"Prénom (et initiale du nom)", rv_city:"Ville (facultatif)", rv_prod:"Produit acheté (facultatif)", rv_text:"Votre avis", rv_send:"Envoyer mon avis",
    rv_note:"Votre avis nous est envoyé sur WhatsApp. Nous publions tous les avis réels, positifs comme négatifs, sans les modifier.", rv_rate:"Votre note", rv_all:"Tous les avis", rv_google:"Avis Google",
    ship_left:"Plus que {m} pour la livraison offerte 🚚", ship_ok:"Livraison offerte en point relais partout en France ✓",
    upsell:"Petit plus pour votre panier", add_s:"Ajouter", recent:"Vus récemment",
    eta:"Commandez aujourd'hui : livré à Amiens d'ici le {d}, ou à retirer dimanche au marché.",
    story_eyebrow:"Notre histoire", story_h:"Du marché d'Amiens à votre maison",
    story_p:"Dar Lin Maison, c'est une petite maison familiale née sur les marchés d'Amiens. Chaque semaine, nous sélectionnons du linge neuf de marques reconnues et nous le proposons à des prix justes. Pas d'intermédiaire, pas de surprise : vous voyez le vrai produit, dans son emballage d'origine, et vous pouvez nous écrire à tout moment.",
    story_cta:"Nous rencontrer au marché",
    rev_h:"Vous avez acheté chez nous ?", rev_p:"Votre avis aide d'autres familles d'Amiens à nous découvrir. Ça prend 30 secondes.", rev_btn:"Laisser un avis",
    pay_icons:"Paiements acceptés", zoom:"Agrandir la photo", close:"Fermer"
  },
  en: {
    tr1_h:"Delivery in Amiens", tr1_p:"Within 48 h, free from {free}",
    tr2_h:"Secure payment", tr2_p:"Card, Apple Pay, Google Pay",
    tr3_h:"Shipped within 48 h", tr3_p:"Delivered in 3–5 days to a pickup point",
    tr4_h:"14 days to change your mind", tr4_p:"Exchange or refund",
    care_h:"Care guide", size_h:"Size guide", pay_h:"100% secure payment",
    pay_list:"Bank card · Apple Pay · Google Pay",
    photo_note:"Photo of the real product in its original packaging.",
    chat_open:"A question?", chat_title:"Dar Lin Maison assistant", chat_hi:"Hello 👋 I can answer the most common questions right away. Pick a topic:",
    chat_more:"Something else", chat_wa:"Talk to Ahmad on WhatsApp", chat_back:"Other questions",
    lang_name:"English",
    rv_h:"What our customers say", rv_none:"Be the first to leave a review!", rv_count:"{n} reviews", rv_verified:"Verified purchase", rv_write:"Write a review",
    rv_form_h:"Your review of Dar Lin Maison", rv_name:"First name (and last initial)", rv_city:"Town (optional)", rv_prod:"Product bought (optional)", rv_text:"Your review", rv_send:"Send my review",
    rv_note:"Your review is sent to us on WhatsApp. We publish every genuine review, positive or negative, without editing it.", rv_rate:"Your rating", rv_all:"All reviews", rv_google:"Google reviews",
    ship_left:"Only {m} more for free delivery 🚚", ship_ok:"Free delivery to a pickup point anywhere in France ✓",
    upsell:"A little extra for your cart", add_s:"Add", recent:"Recently viewed",
    eta:"Order today: delivered in Amiens by {d}, or collect it on Sunday at the market.",
    story_eyebrow:"Our story", story_h:"From the Amiens market to your home",
    story_p:"Dar Lin Maison is a small family business born at the markets of Amiens. Every week we select brand-new linen from trusted brands and offer it at fair prices. No middleman, no surprises: you see the real product in its original packaging, and you can message us anytime.",
    story_cta:"Meet us at the market",
    rev_h:"Bought from us?", rev_p:"Your review helps other families in Amiens discover us. It takes 30 seconds.", rev_btn:"Leave a review",
    pay_icons:"Accepted payments", zoom:"Enlarge photo", close:"Close"
  },
  ar: {
    tr1_h:"توصيل بأميان", tr1_p:"خلال ٤٨ ساعة، مجاني من {free}",
    tr2_h:"دفع آمن", tr2_p:"بطاقة، Apple Pay، Google Pay",
    tr3_h:"منبعته خلال ٤٨ ساعة", tr3_p:"بيوصل بـ ٣ لـ ٥ أيام لنقطة Mondial Relay",
    tr4_h:"١٤ يوم لتغيّر رأيك", tr4_p:"تبديل أو استرجاع المصاري",
    care_h:"نصائح الغسيل", size_h:"دليل المقاسات", pay_h:"دفع آمن ١٠٠٪",
    pay_list:"بطاقة بنكية · Apple Pay · Google Pay",
    photo_note:"صورة المنتج الحقيقي بكرتونته الأصلية.",
    chat_open:"عندك سؤال؟", chat_title:"مساعد دار لين ميزون", chat_hi:"أهلاً 👋 بجاوبك فوراً على الأسئلة المتكررة. اختار موضوع:",
    chat_more:"سؤال تاني", chat_wa:"احكي مع أحمد على واتساب", chat_back:"أسئلة تانية",
    lang_name:"العربية",
    rv_h:"شو بيقولوا زباينّا", rv_none:"كون أول واحد بيكتب رأيه!", rv_count:"{n} تقييم", rv_verified:"شراء مؤكد", rv_write:"اكتب رأيك",
    rv_form_h:"رأيك بدار لين ميزون", rv_name:"الاسم (وأول حرف من الكنية)", rv_city:"المدينة (اختياري)", rv_prod:"شو اشتريت؟ (اختياري)", rv_text:"رأيك", rv_send:"ابعت رأيي",
    rv_note:"رأيك بيوصلنا على واتساب. منحط كل التقييمات الحقيقية، الحلوة والسيئة، بدون ما نغيّر فيها.", rv_rate:"تقييمك", rv_all:"كل التقييمات", rv_google:"تقييمات غوغل",
    ship_left:"باقي {m} وبيصير التوصيل مجاني 🚚", ship_ok:"التوصيل صار مجاني لنقطة استلام بكل فرنسا ✓",
    upsell:"شي صغير بيكمّل سلتك", add_s:"زيد", recent:"شفتهن مؤخراً",
    eta:"اطلب اليوم: بيوصلك بأميان لحد {d}، أو استلمه الأحد من السوق.",
    story_eyebrow:"قصتنا", story_h:"من سوق أميان لبيتك",
    story_p:"دار لين ميزون مشروع عائلي صغير انولد بأسواق أميان. كل أسبوع منختار مفروشات جديدة من ماركات معروفة ومنبيعها بأسعار منيحة. بلا وسيط وبلا مفاجآت: بتشوف المنتج الحقيقي بكرتونته الأصلية، وفيك تحكينا بأي وقت.",
    story_cta:"تعال شوفنا بالسوق",
    rev_h:"اشتريت من عنا؟", rev_p:"رأيك بيساعد عائلات تانية بأميان تتعرف علينا. بياخد ٣٠ ثانية بس.", rev_btn:"اكتب رأيك",
    pay_icons:"طرق الدفع", zoom:"كبّر الصورة", close:"سكّر"
  }
};
for(const k in X) Object.assign(T[k], X[k]);

/* textes v8 : tailles, livraison, cadeau, Noël, newsletter, avis directs */
const Y = {
  fr: { acct:"S'inscrire · -10 %", nl_foot_h:"-10 % sur votre 1ère commande", nl_foot_p:"Nouveautés, arrivages et offres réservées aux inscrits.", gift_every:"1 {n} offerte avec chaque commande", size:"Taille", from:"Dès {p}", sizes_n:"{n} tailles",
    tr1_h:"Livraison partout en France", tr1_p:"Point relais, offerte dès {free}",
    ship_relay:"<b>Partout en France</b> · point relais {fee}, offert dès {free} · reçu entre le {a} et le {b}",
    ship_home:"<b>Amiens</b> · livraison {fee} (offerte dès {free}) d'ici le {d}",
    gift_left:"Plus que {m} pour recevoir un cadeau 🎁", gift_ok:"🎁 Cadeau offert : {g}", gift_line:"Cadeau offert", gift_perk:"Un cadeau offert dès {g} d'achat ({n})",
    xmas_eyebrow:"Noël 2026", xmas_h:"Idées cadeaux de Noël", xmas_p:"Des cadeaux utiles et douillets, à petits prix, livrés partout en France.", x10:"Moins de 10 €", x25:"De 10 à 25 €", x35:"Couvertures douillettes", xmas_cta:"Voir toutes les idées cadeaux", xmas_title:"Idées cadeaux de Noël",
    nl_h:"-10 % sur votre 1ère commande 🎁", nl_p:"Inscrivez-vous pour recevoir nos nouveautés et nos offres en avant-première.", nl_email:"Votre adresse e-mail", nl_btn:"Je m'inscris",
    nl_consent:"J'accepte de recevoir les offres de Dar Lin Maison par e-mail (désinscription possible à tout moment).", nl_done:"Merci ! Voici votre code :", nl_done_p:"Il est déjà ajouté à votre panier (dès 20 € d'achat).", nl_err:"Vérifiez votre e-mail et cochez la case.", nl_bar:"-10 % sur votre 1ère commande", nl_copy:"Copier le code",
    rv_photo:"Ajouter une photo (facultatif)", rv_send:"Publier mon avis",
    rv_note:"Votre avis est publié directement sur le site. Nous publions tous les avis, positifs comme négatifs ; seuls les messages injurieux, hors sujet ou publicitaires sont supprimés. Aucune contrepartie n'est accordée en échange d'un avis.",
    rv_thanks:"Merci ! Votre avis est en ligne.", rv_fail:"Envoi impossible pour le moment. Réessayez dans une minute.", rv_sending:"Envoi…",
    seo_h:"Linge de maison de marque à petits prix, livré partout en France" },
  en: { acct:"Sign up · 10% off", nl_foot_h:"10% off your 1st order", nl_foot_p:"New arrivals and subscriber-only offers.", gift_every:"1 free {n} with every order", size:"Size", from:"From {p}", sizes_n:"{n} sizes",
    tr1_h:"Delivery all over France", tr1_p:"Pickup point, free from {free}",
    ship_relay:"<b>All over France</b> · pickup point {fee}, free from {free} · arrives between {a} and {b}",
    ship_home:"<b>Amiens</b> · delivery {fee} (free from {free}) by {d}",
    gift_left:"Only {m} more for a free gift 🎁", gift_ok:"🎁 Free gift: {g}", gift_line:"Free gift", gift_perk:"A free gift with orders from {g} ({n})",
    xmas_eyebrow:"Christmas 2026", xmas_h:"Christmas gift ideas", xmas_p:"Useful, cosy gifts at small prices, delivered all over France.", x10:"Under €10", x25:"€10 to €25", x35:"Cosy blankets", xmas_cta:"See all gift ideas", xmas_title:"Christmas gift ideas",
    nl_h:"10% off your 1st order 🎁", nl_p:"Sign up to get our new arrivals and offers first.", nl_email:"Your email address", nl_btn:"Sign up",
    nl_consent:"I agree to receive Dar Lin Maison offers by email (unsubscribe at any time).", nl_done:"Thank you! Here is your code:", nl_done_p:"It's already added to your cart (orders from €20).", nl_err:"Check your email and tick the box.", nl_bar:"10% off your 1st order", nl_copy:"Copy code",
    rv_photo:"Add a photo (optional)", rv_send:"Publish my review",
    rv_note:"Your review is published directly on the site. We publish every review, positive or negative; only abusive, off-topic or promotional messages are removed. Nothing is offered in exchange for a review.",
    rv_thanks:"Thank you! Your review is live.", rv_fail:"Couldn't send it right now. Try again in a minute.", rv_sending:"Sending…",
    seo_h:"Branded home linen at small prices, delivered all over France" },
  ar: { acct:"سجّل · خصم ١٠٪", nl_foot_h:"خصم ١٠٪ على أول طلب", nl_foot_p:"بضاعة جديدة وعروض بس للمسجّلين.", gift_every:"{n} هدية مع كل طلب", size:"المقاس", from:"من {p}", sizes_n:"{n} مقاسات",
    tr1_h:"توصيل لكل فرنسا", tr1_p:"لنقطة استلام، مجاني من {free}",
    ship_relay:"<b>لكل فرنسا</b> · نقطة استلام {fee}، مجانية من {free} · بيوصل بين {a} و{b}",
    ship_home:"<b>أميان</b> · توصيل {fee} (مجاني من {free}) لحد {d}",
    gift_left:"باقي {m} وبتاخد هدية 🎁", gift_ok:"🎁 هدية مجانية: {g}", gift_line:"هدية مجانية", gift_perk:"هدية مجانية لكل طلب من {g} ({n})",
    xmas_eyebrow:"عيد الميلاد 2026", xmas_h:"أفكار هدايا للعيد", xmas_p:"هدايا مفيدة ودافية بأسعار صغيرة، منوصلها لكل فرنسا.", x10:"أقل من 10 €", x25:"من 10 لـ 25 €", x35:"بطانيات دافية", xmas_cta:"شوف كل أفكار الهدايا", xmas_title:"أفكار هدايا للعيد",
    nl_h:"خصم ١٠٪ على أول طلب 🎁", nl_p:"سجّل لتوصلك البضاعة الجديدة والعروض قبل الكل.", nl_email:"إيميلك", nl_btn:"سجّلني",
    nl_consent:"موافق إنه توصلني عروض Dar Lin Maison عالإيميل (فيني ألغي بأي وقت).", nl_done:"شكراً! هاد كودك:", nl_done_p:"انضاف لسلّتك (للطلبات من 20 €).", nl_err:"تأكد من الإيميل وعلّم عالمربع.", nl_bar:"خصم ١٠٪ على أول طلب", nl_copy:"انسخ الكود",
    rv_photo:"ضيف صورة (اختياري)", rv_send:"انشر رأيي",
    rv_note:"رأيك بينزل مباشرة عالموقع. منحط كل التقييمات، الحلوة والسيئة؛ بس منشيل المسبّات والسبام والكلام اللي ما إله علاقة. وما منعطي أي مقابل للتقييم.",
    rv_thanks:"شكراً! رأيك صار عالموقع.", rv_fail:"ما زبط الإرسال هلق. جرّب بعد دقيقة.", rv_sending:"عم يتبعت…",
    seo_h:"مفروشات بيت من ماركات معروفة بأسعار صغيرة، لكل فرنسا" }
};
for(const k in Y) Object.assign(T[k], Y[k]);
const FREE_SHIP = C.deliveryFee === 0 && E.cents(SHOP.relayFee || 0) === 0;
const FREE_FROM = () => FREE_SHIP ? 0 : C.relayFreeFrom;
const LO = () => FREE_SHIP ? T3("Livraison offerte","Free delivery","توصيل مجاني") : T3(`Livraison offerte dès ${eur(C.relayFreeFrom)}`,`Free delivery from ${eur(C.relayFreeFrom)}`,`توصيل مجاني من ${eur(C.relayFreeFrom)}`);
const shipFor = net => FREE_SHIP || net >= C.relayFreeFrom ? 0 : C.relayFee;
if(FREE_SHIP){ C.relayFee = 0;
  Object.assign(T.fr, { tr1_h:"Livraison offerte", tr1_p:"Partout en France, en point relais", perk2:"Livraison offerte en point relais partout en France",
    co_home_s:"Offerte · sous 48 h ouvrées", co_relay_s:"Offert · expédié sous 48 h, livré en 3 à 5 jours",
    ship_relay:"<b>Livraison offerte partout en France</b> en point relais · reçue entre le {a} et le {b}", ship_home:"<b>Amiens</b> · livraison offerte à domicile d'ici le {d}", ship_ok:"🚚 Livraison offerte partout en France" });
  Object.assign(T.en, { tr1_h:"Free delivery", tr1_p:"All over France, to a pickup point", perk2:"Free delivery to a pickup point anywhere in France",
    co_home_s:"Free · within 48 working hours", co_relay_s:"Free · shipped within 48 h, delivered in 3–5 days",
    ship_relay:"<b>Free delivery all over France</b> to a pickup point · arrives between {a} and {b}", ship_home:"<b>Amiens</b> · free home delivery by {d}", ship_ok:"🚚 Free delivery all over France" });
  Object.assign(T.ar, { tr1_h:"توصيل مجاني", tr1_p:"لكل فرنسا، لنقطة استلام", perk2:"توصيل مجاني لنقطة استلام بكل فرنسا",
    co_home_s:"مجاني · خلال ٤٨ ساعة عمل", co_relay_s:"مجاني · منبعته خلال ٤٨ ساعة وبيوصل بـ ٣ لـ ٥ أيام",
    ship_relay:"<b>توصيل مجاني لكل فرنسا</b> لنقطة استلام · بيوصل بين {a} و{b}", ship_home:"<b>أميان</b> · توصيل مجاني للبيت لحد {d}", ship_ok:"🚚 توصيل مجاني لكل فرنسا" });
}
const feeFr = (fee, free) => fee ? `Frais : ${eur(fee)}, offerts dès ${eur(free)} d'achat.` : "Livraison offerte.";
const GIFT_FROM = E.cents(SHOP.giftFrom || 0);
const GIFT_EVERY = GIFT_FROM > 0 && GIFT_FROM <= 100;
const giftPerk = () => GIFT_EVERY ? t("gift_every",{n:esc(giftName())}) : t("gift_perk",{g:eur(GIFT_FROM), n:esc(giftName())});
const giftName = () => SHOP["gift_"+lang] || SHOP.gift_fr || "";
const giftOK = r => GIFT_FROM > 0 && r.net >= GIFT_FROM;
const GROUP = g => P.filter(x => x.group === g).sort((a,b) => a.price - b.price);
const isPrimary = p => !p.group || GROUP(p.group)[0].id === p.id;
const uniq = list => list.filter(isPrimary);
function addDays(n){ const d = new Date(); let k = 0; while(k < n){ d.setDate(d.getDate()+1); if(d.getDay()!==0 && d.getDay()!==6) k++; } return d.toLocaleDateString(lang==="ar"?"ar":lang==="en"?"en-GB":"fr-FR", {weekday:"short", day:"numeric", month:"numeric"}); }
T.fr.lang = "Français"; T.ar.lang = "العربية"; T.en.lang = "English";
const LANGS = [["fr","FR"],["en","EN"],["ar","ع"]];
const LBL = (o, key) => (o && (o[key+"_"+lang] || o[key+"_fr"] || o[key+"_ar"])) || "";
const SPEC = {en:{"Dimensions":"Size","Contenu":"Contents","Matière":"Material","Dos":"Back","Format":"Size","Offre":"Offer","Pose":"Hanging"},
  ar:{"Dimensions":"المقاسات","Contenu":"المحتوى","Matière":"القماش","Dos":"الظهر","Format":"الحجم","Offre":"العرض","Pose":"التركيب"}};
const specLabel = l => (SPEC[lang] && SPEC[lang][l]) || l;
/* entretien par catégorie */
const CARE = {
  fr:{chambre:["Lavez avant la première utilisation.","Coton : 40 °C, couleurs séparées. Polyester : 30 °C.","Séchage à basse température, retirez vite pour éviter les plis.","Repassage doux, de préférence légèrement humide."],
      bain:["Lavez 2 ou 3 fois avant la 1re utilisation : l'éponge devient plus absorbante.","Lavage à 40 °C, sans adoucissant (il bouche les fibres).","Séchage en machine à basse température pour un toucher moelleux.","Ne pas repasser."],
      table:["Nappes anti-taches : essuyez avec une éponge humide.","Lavage à 30 °C, pas d'eau de Javel.","Nappe cirée : nettoyage à l'éponge uniquement, ne pas laver en machine.","Torchons et lavettes : 60 °C pour une hygiène parfaite."],
      rideaux:["Lavage délicat à 30 °C, essorage léger.","Suspendez encore humide : les plis tombent tout seuls.","Repassage doux si besoin, sur l'envers.","Retirez les œillets du tambour avec un filet de lavage."]},
  en:{chambre:["Wash before first use.","Cotton: 40 °C, colours separately. Polyester: 30 °C.","Tumble dry low and remove quickly to avoid creases.","Iron gently, ideally while slightly damp."],
      bain:["Wash 2 or 3 times before first use: terry becomes more absorbent.","Wash at 40 °C without fabric softener (it clogs the fibres).","Tumble dry low for a fluffy feel.","Do not iron."],
      table:["Stain-resistant tablecloths: wipe with a damp sponge.","Wash at 30 °C, no bleach.","Oilcloth: sponge clean only, do not machine wash.","Tea towels and cloths: 60 °C for perfect hygiene."],
      rideaux:["Gentle wash at 30 °C, light spin.","Hang while still damp: creases fall out on their own.","Iron gently on the reverse if needed.","Use a laundry bag to protect the eyelets."]},
  ar:{chambre:["اغسله قبل أول استعمال.","القطن: ٤٠ درجة، والألوان لحال. البوليستر: ٣٠ درجة.","نشّف على حرارة خفيفة وطلّعه بسرعة لما يتكرمش.","كوي خفيف، ويفضّل وهو رطب شوي."],
      bain:["اغسل المنشفة ٢ أو ٣ مرات قبل أول استعمال: بتصير تنشّف أحسن.","غسيل على ٤٠ درجة بدون منعّم (بيسكّر الخيوط).","نشّف بالنشافة على حرارة خفيفة لتضل ناعمة.","لا تكويها."],
      table:["المفارش ضد البقع: امسحها بإسفنجة رطبة.","غسيل على ٣٠ درجة، بدون كلور.","المفرش المشمّع: بالإسفنجة بس، لا تحطه بالغسالة.","الفوط والممسحات: ٦٠ درجة لنظافة كاملة."],
      rideaux:["غسيل خفيف على ٣٠ درجة وعصر خفيف.","علّقها وهي رطبة: الكرمشة بتروح لحالها.","كوي خفيف عالقفا إذا لزم.","حطها بكيس غسيل لتحمي الحلقات."]}
};
const SIZES = {
  fr:"<tr><th>Lit 1 place (90×190)</th><td>Drap housse 90×190 · drap plat 180×290</td></tr><tr><th>Lit 2 places (140×190)</th><td>Drap housse 140×190 · drap plat 240×300</td></tr><tr><th>King (160×200)</th><td>Drap housse 160×200 · drap plat 240×300</td></tr><tr><th>XL King (180×200)</th><td>Drap housse 180×200 · drap plat 270×300</td></tr><tr><th>Matelas épais</th><td>Bonnet 25 cm : tient jusqu'à 25 cm d'épaisseur</td></tr>",
  en:"<tr><th>Single (90×190)</th><td>Fitted sheet 90×190 · flat sheet 180×290</td></tr><tr><th>Double (140×190)</th><td>Fitted sheet 140×190 · flat sheet 240×300</td></tr><tr><th>King (160×200)</th><td>Fitted sheet 160×200 · flat sheet 240×300</td></tr><tr><th>XL King (180×200)</th><td>Fitted sheet 180×200 · flat sheet 270×300</td></tr><tr><th>Thick mattress</th><td>25 cm pocket: fits mattresses up to 25 cm</td></tr>",
  ar:"<tr><th>تخت مفرد (90×190)</th><td>شرشف مطاط 90×190 · شرشف عادي 180×290</td></tr><tr><th>تخت مزدوج (140×190)</th><td>شرشف مطاط 140×190 · شرشف عادي 240×300</td></tr><tr><th>كينغ (160×200)</th><td>شرشف مطاط 160×200 · شرشف عادي 240×300</td></tr><tr><th>XL كينغ (180×200)</th><td>شرشف مطاط 180×200 · شرشف عادي 270×300</td></tr><tr><th>فرشة سميكة</th><td>جيب ٢٥ سم: بيركب على فرشة لحد ٢٥ سم</td></tr>"
};
/* questions fréquentes : page FAQ + assistant */
const FAQ = {
  fr:[["Comment se passe la livraison ?","Partout en France : en point relais Mondial Relay (offert, livré en 3 à 5 jours ouvrés, vous choisissez votre point sur la carte) ou à domicile avec Colissimo. Nous expédions sous 48 h ouvrées et vous recevez le numéro de suivi."],
      ["Comment payer ?","En ligne par carte bancaire, Apple Pay ou Google Pay (paiement sécurisé SumUp)."],
      ["Les produits sont-ils neufs ?","Oui. Tous nos articles sont neufs, dans leur emballage d'origine de marque (Gérard Pasquier, Amphora, Hygie…)."],
      ["Quelle taille de drap housse choisir ?","Mesurez votre matelas : 140×190 pour un lit 2 places classique, 160×200 pour un King, 180×200 pour un XL King. Nos draps housse ont un bonnet de 25 cm, idéal pour les matelas épais."],
      ["Puis-je retourner un article ?","Oui, vous avez 14 jours pour l'échanger ou être remboursé, s'il est neuf et dans son emballage."],
      ["Où vous trouver ?","Chaque dimanche matin au marché d'Amiens Nord (Le Colvert)."],
      ["Avez-vous un code promo ?","Oui : MERCI10 donne -10 % dès 20 € d'achat. Des lots (2 serviettes pour 5 €, 3 torchons pour 5 €…) s'appliquent automatiquement au panier."],
      ["Parlez-vous arabe ?","Oui ! نعم، منحكي عربي. Écrivez-nous dans la langue que vous préférez."]],
  en:[["How does delivery work?","All over France: to a Mondial Relay pickup point (free, 3–5 working days, you choose your point on the map) or to your door with Colissimo. We ship within 48 working hours and send you the tracking number."],
      ["How can I pay?","Online by bank card, Apple Pay or Google Pay (secure SumUp payment)."],
      ["Are the products new?","Yes. All our items are brand new, in their original branded packaging (Gérard Pasquier, Amphora, Hygie…)."],
      ["Which fitted sheet size should I choose?","Measure your mattress: 140×190 for a standard double, 160×200 for a King, 180×200 for an XL King. Our fitted sheets have a 25 cm pocket, ideal for thick mattresses."],
      ["Can I return an item?","Yes, you have 14 days to exchange it or get a refund, if it is new and in its packaging."],
      ["Where can I find you?","Every Sunday morning at the Amiens Nord market (Le Colvert)."],
      ["Do you have a promo code?","Yes: MERCI10 gives 10% off from €20. Bundles (2 towels for €5, 3 tea towels for €5…) apply automatically in the cart."],
      ["Do you speak other languages?","Yes! French, English and Arabic. Write to us in the language you prefer."]],
  ar:[["كيف بيصير التوصيل؟","لكل فرنسا: لنقطة استلام Mondial Relay (مجاني، ٣ لـ ٥ أيام عمل، وبتختار نقطتك عالخريطة) أو للبيت مع Colissimo. منبعت خلال ٤٨ ساعة عمل وبيوصلك رقم التتبّع."],
      ["كيف بدفع؟","أونلاين بالبطاقة البنكية أو Apple Pay أو Google Pay (دفع آمن عبر SumUp)."],
      ["البضاعة جديدة؟","أكيد. كل منتجاتنا جديدة وبكرتونتها الأصلية من الماركة (Gérard Pasquier، Amphora، Hygie…)."],
      ["أي مقاس شرشف مطاط آخد؟","قيس فرشتك: 140×190 للتخت المزدوج العادي، 160×200 للكينغ، 180×200 للـ XL كينغ. الشراشف عنا جيبها ٢٥ سم، منيحة للفرشات السميكة."],
      ["فيني رجّع شي؟","أكيد، عندك ١٤ يوم لتبدّله أو تسترجع مصاريك، إذا كان جديد وبكرتونته."],
      ["وين بلاقيكم؟","كل أحد الصبح بسوق أميان الشمالية (Le Colvert)."],
      ["في كود خصم؟","إيه: MERCI10 بيعطيك خصم ١٠٪ من ٢٠ € وطالع. والعروض (منشفتين بـ ٥ €، ٣ فوط بـ ٥ €…) بتنحسب لحالها بالسلة."],
      ["بتحكوا عربي؟","أكيد! منحكي عربي وفرنساوي وإنكليزي. ابعتلنا باللغة اللي بتريحك."]]
};
const PAYICONS = `<span class="payicons" role="img" aria-label="CB, Visa, Mastercard, Apple Pay, Google Pay"><svg class="pi" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" role="img" viewBox="0 0 38 24" width="38" height="24"><path fill="#000" opacity=".07" d="M35 0H3C1.3 0 0 1.3 0 3v18c0 1.7 1.4 3 3 3h32c1.7 0 3-1.3 3-3V3c0-1.7-1.4-3-3-3z"/><path fill="url(#pi-cartes_bancaires-bg)" d="M35 1c1.1 0 2 .9 2 2v18c0 1.1-.9 2-2 2H3c-1.1 0-2-.9-2-2V3c0-1.1.9-2 2-2h32"/><path d="M359.76,172.39L377.69,176.41C391.283,180.103 404.573,185.387 417.56,192.26L436.24,204.32C444.133,210.28 451.377,216.933 457.97,224.28C468.75,236.533 477.46,250.08 484.1,264.92C491.547,282.307 496.263,300.463 498.25,319.39L498.88,325.76C498.884,325.797 498.885,325.833 498.885,325.87C498.885,326.477 498.387,326.978 497.78,326.98L488.04,327.03L463.22,327.01L364.28,327.01L314.43,327.03C314.189,327.03 313.99,327.229 313.99,327.47L313.97,358.76C313.97,359.149 314.291,359.47 314.68,359.47L347.03,359.44L392.51,359.36L455.5,359.39L476.03,359.37L497.93,359.27C497.934,359.27 497.938,359.27 497.942,359.27C498.436,359.27 498.842,359.676 498.842,360.17C498.842,360.19 498.841,360.21 498.84,360.23C497.793,375.25 495.07,389.85 490.67,404.03C481.463,433.73 465.017,458.42 441.33,478.1C434.7,482.97 427.99,488.11 421.1,492.01C414.607,495.677 407.88,499.007 400.92,502C390.773,505.96 380.283,509.25 369.45,511.87C358.57,514.083 347.61,515.697 336.57,516.71C323.27,517.67 310.147,517.68 297.2,516.74C284.933,515.8 273.123,514.087 261.77,511.6L238.33,504.64L222.81,498.06C213.743,493.66 205.42,488.693 197.84,483.16C194.92,481.02 191.367,478.213 187.18,474.74C179.267,467.567 172.037,459.82 165.49,451.5C149.837,429.727 139.937,405.473 135.79,378.74C134.997,373.607 134.313,368.713 133.74,364.06C133.493,359.447 133.287,355.093 133.12,351C130.62,288.62 154.03,229.02 209.21,195.62C221.257,188.393 234.053,182.7 247.6,178.54C266.753,172.68 286.397,169.49 306.53,168.97C310.04,168.99 313.69,168.59 316.97,168.67C332.75,169.1 344.72,169.82 359.76,172.39Z" fill="#fff" transform="matrix(.0373 0 0 .0321 1 1)"/><path d="M543.53,178.39L564.53,178.48L615.29,178.46L626.64,178.39L658.03,178.43L695.21,178.41L715.29,178.46L742.47,178.47C754.77,178.27 765.197,178.96 773.75,180.54C775.25,180.813 778.343,181.547 783.03,182.74C791.683,185.62 799.43,190.06 806.27,196.06C821.137,209.253 829.46,225.9 831.24,246C831.54,249.353 831.53,254.247 831.21,260.68C830.883,262.76 830.52,264.863 830.12,266.99C826.12,288.283 815.17,304.643 797.27,316.07C791.15,319.983 784.14,322.75 776.24,324.37C766.087,326.103 757.34,326.973 750,326.98C729.9,327.007 709.807,327.017 689.72,327.01L640.23,327.03L610.96,327.03L552.22,327.08L529.14,326.99C528.66,326.99 528.42,326.75 528.42,326.27L528.39,210.79L528.46,182.34L528.39,178.97C528.39,178.966 528.39,178.963 528.39,178.959C528.385,178.641 528.647,178.375 528.971,178.37C528.974,178.37 528.977,178.37 528.98,178.37L543.53,178.39Z" fill="#fff" transform="matrix(.0373 0 0 .0321 1 1)"/><path d="M544.02,359.28L600.29,359.41L629.53,359.47L686.76,359.42C710.667,359.473 734.58,359.523 758.5,359.57C761.013,359.57 764.993,359.987 770.44,360.82C794.68,363.74 814.59,379.34 824.72,401.32C830.253,413.787 832.43,426.597 831.25,439.75C828.89,466.217 816.147,486.057 793.02,499.27C777.79,506.54 761.85,507.5 745.02,507.51C735.833,507.517 726.643,507.513 717.45,507.5L680.94,507.51L653.28,507.52L592.8,507.63L585.32,507.53L539.82,507.52L529.54,507.64C528.88,507.58 528.55,507.367 528.55,507C528.557,475.087 528.537,443.147 528.49,411.18L528.47,360.61C528.47,359.71 528.917,359.263 529.81,359.27L544.02,359.28Z" fill="#fff" transform="matrix(.0373 0 0 .0321 1 1)"/><defs><linearGradient id="pi-cartes_bancaires-bg" x1="1" y1="23" x2="37" y2="1" gradientUnits="userSpaceOnUse"><stop stop-color="#003087"/><stop offset=".32" stop-color="#005AA8"/><stop offset=".5" stop-color="#E7DFDC"/><stop offset=".74" stop-color="#C8102E"/><stop offset="1" stop-color="#B00020"/></linearGradient></defs></svg><svg class="pi" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" role="img" viewBox="0 0 38 24" width="38" height="24" fill="none"><rect x=".5" y=".5" width="37" height="23" rx="2.5" stroke="#000" stroke-opacity=".07" fill="none"/><path d="M35 0H3C1.3 0 0 1.3 0 3V21C0 22.7 1.4 24 3 24H35C36.7 24 38 22.7 38 21V3C38 1.3 36.6 0 35 0Z" fill="#142FBD" style="fill:#142FBD;fill:color(display-p3 0.0784 0.1843 0.7412);fill-opacity:1;"/><path d="M35 1C36.1 1 37 1.9 37 3V21C37 22.1 36.1 23 35 23H3C1.9 23 1 22.1 1 21V3C1 1.9 1.9 1 3 1H35Z" fill="#1532CB" style="fill:#1532CB;fill:color(display-p3 0.0824 0.1961 0.7961);fill-opacity:1;"/><path d="M29.5944 10.2167H29.2778C28.8556 11.2722 28.5389 11.8 28.2222 13.3833H30.2278C29.9111 11.8 29.9111 11.0611 29.5944 10.2167V10.2167ZM32.6556 16.4444H30.8611C30.7556 16.4444 30.7556 16.4444 30.65 16.3389L30.4389 15.3889L30.3333 15.1778H27.8C27.6944 15.1778 27.5889 15.1778 27.5889 15.3889L27.2722 16.3389C27.2722 16.4444 27.1667 16.4444 27.1667 16.4444H24.95L25.1611 15.9167L28.2222 8.73889C28.2222 8.21111 28.5389 8 29.0667 8H30.65C30.7556 8 30.8611 8 30.8611 8.21111L32.3389 15.0722C32.4444 15.4944 32.55 15.8111 32.55 16.2333C32.6556 16.3389 32.6556 16.3389 32.6556 16.4444V16.4444ZM18.5111 16.1278L18.9333 14.2278C19.0389 14.2278 19.1444 14.3333 19.1444 14.3333C19.8833 14.65 20.6222 14.8611 21.3611 14.7556C21.5722 14.7556 21.8889 14.65 22.1 14.5444C22.6278 14.3333 22.6278 13.8056 22.2056 13.3833C21.9944 13.1722 21.6778 13.0667 21.3611 12.8556C20.9389 12.6444 20.5167 12.4333 20.2 12.1167C18.9333 11.0611 19.3556 9.58333 20.0944 8.84444C20.7278 8.42222 21.0444 8 21.8889 8C23.1556 8 24.5278 8 25.1611 8.21111H25.2667C25.1611 8.84444 25.0556 9.37222 24.8444 10.0056C24.3167 9.79444 23.7889 9.58333 23.2611 9.58333C22.9444 9.58333 22.6278 9.58333 22.3111 9.68889C22.1 9.68889 21.9944 9.79444 21.8889 9.9C21.6778 10.1111 21.6778 10.4278 21.8889 10.6389L22.4167 11.0611C22.8389 11.2722 23.2611 11.4833 23.5778 11.6944C24.1056 12.0111 24.6333 12.5389 24.7389 13.1722C24.95 14.1222 24.6333 14.9667 23.7889 15.6C23.2611 16.0222 23.05 16.2333 22.3111 16.2333C20.8333 16.2333 19.6722 16.3389 18.7222 16.0222C18.6167 16.2333 18.6167 16.2333 18.5111 16.1278V16.1278ZM14.8167 16.4444C14.9222 15.7056 14.9222 15.7056 15.0278 15.3889C15.5556 13.0667 16.0833 10.6389 16.5056 8.31667C16.6111 8.10556 16.6111 8 16.8222 8H18.7222C18.5111 9.26667 18.3 10.2167 17.9833 11.3778C17.6667 12.9611 17.35 14.5444 16.9278 16.1278C16.9278 16.3389 16.8222 16.3389 16.6111 16.3389L14.8167 16.4444ZM5 8.21111C5 8.10556 5.21111 8 5.31667 8H8.90556C9.43333 8 9.85556 8.31667 9.96111 8.84444L10.9111 13.4889C10.9111 13.5944 10.9111 13.5944 11.0167 13.7C11.0167 13.5944 11.1222 13.5944 11.1222 13.5944L13.3389 8.21111C13.2333 8.10556 13.3389 8 13.4444 8H15.6611C15.6611 8.10556 15.6611 8.10556 15.5556 8.21111L12.2833 15.9167C12.1778 16.1278 12.1778 16.2333 12.0722 16.3389C11.9667 16.4444 11.7556 16.3389 11.5444 16.3389H9.96111C9.85556 16.3389 9.75 16.3389 9.75 16.1278L8.06111 9.58333C7.85 9.37222 7.53333 9.05556 7.11111 8.95C6.47778 8.63333 5.31667 8.42222 5.10556 8.42222L5 8.21111Z" fill="white" style="fill:white;fill-opacity:1;"/></svg><svg class="pi" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" role="img" viewBox="0 0 38 24" width="38" height="24" fill="none"><rect x=".5" y=".5" width="37" height="23" rx="2.5" stroke="#000" stroke-opacity=".07" fill="none"/><path d="M35 0H3C1.3 0 0 1.3 0 3V21C0 22.7 1.4 24 3 24H35C36.7 24 38 22.7 38 21V3C38 1.3 36.6 0 35 0Z" fill="#1C1C1C" style="fill:#1C1C1C;fill:color(display-p3 0.1098 0.1098 0.1098);fill-opacity:1;"/><path d="M35 1C36.1 1 37 1.9 37 3V21C37 22.1 36.1 23 35 23H3C1.9 23 1 22.1 1 21V3C1 1.9 1.9 1 3 1H35Z" fill="#232323" style="fill:#232323;fill:color(display-p3 0.1373 0.1373 0.1373);fill-opacity:1;"/><path d="M14.6364 19.2727C18.8538 19.2727 22.2727 15.8538 22.2727 11.6364C22.2727 7.41892 18.8538 4 14.6364 4C10.4189 4 7 7.41892 7 11.6364C7 15.8538 10.4189 19.2727 14.6364 19.2727Z" fill="#EB001B" style="fill:#EB001B;fill:color(display-p3 0.9216 0.0000 0.1059);fill-opacity:1;"/><path d="M23.3637 19.2727C27.5811 19.2727 31 15.8538 31 11.6364C31 7.41892 27.5811 4 23.3637 4C19.1462 4 15.7273 7.41892 15.7273 11.6364C15.7273 15.8538 19.1462 19.2727 23.3637 19.2727Z" fill="#F79E1B" style="fill:#F79E1B;fill:color(display-p3 0.9686 0.6196 0.1059);fill-opacity:1;"/><path d="M22.2727 11.6362C22.2727 9.01797 20.9637 6.72706 19 5.41797C17.0364 6.83615 15.7273 9.12706 15.7273 11.6362C15.7273 14.1452 17.0364 16.5452 19 17.8543C20.9637 16.5452 22.2727 14.2543 22.2727 11.6362Z" fill="#FF5F00" style="fill:#FF5F00;fill:color(display-p3 1.0000 0.3725 0.0000);fill-opacity:1;"/></svg><svg class="pi" aria-hidden="true" version="1.1" xmlns="http://www.w3.org/2000/svg" role="img" x="0" y="0" width="38" height="24" viewBox="0 0 165.521 105.965" xml:space="preserve"><path fill="#000" d="M150.698 0H14.823c-.566 0-1.133 0-1.698.003-.477.004-.953.009-1.43.022-1.039.028-2.087.09-3.113.274a10.51 10.51 0 0 0-2.958.975 9.932 9.932 0 0 0-4.35 4.35 10.463 10.463 0 0 0-.975 2.96C.113 9.611.052 10.658.024 11.696a70.22 70.22 0 0 0-.022 1.43C0 13.69 0 14.256 0 14.823v76.318c0 .567 0 1.132.002 1.699.003.476.009.953.022 1.43.028 1.036.09 2.084.275 3.11a10.46 10.46 0 0 0 .974 2.96 9.897 9.897 0 0 0 1.83 2.52 9.874 9.874 0 0 0 2.52 1.83c.947.483 1.917.79 2.96.977 1.025.183 2.073.245 3.112.273.477.011.953.017 1.43.02.565.004 1.132.004 1.698.004h135.875c.565 0 1.132 0 1.697-.004.476-.002.952-.009 1.431-.02 1.037-.028 2.085-.09 3.113-.273a10.478 10.478 0 0 0 2.958-.977 9.955 9.955 0 0 0 4.35-4.35c.483-.947.789-1.917.974-2.96.186-1.026.246-2.074.274-3.11.013-.477.02-.954.022-1.43.004-.567.004-1.132.004-1.699V14.824c0-.567 0-1.133-.004-1.699a63.067 63.067 0 0 0-.022-1.429c-.028-1.038-.088-2.085-.274-3.112a10.4 10.4 0 0 0-.974-2.96 9.94 9.94 0 0 0-4.35-4.35A10.52 10.52 0 0 0 156.939.3c-1.028-.185-2.076-.246-3.113-.274a71.417 71.417 0 0 0-1.431-.022C151.83 0 151.263 0 150.698 0z" /><path fill="#FFF" d="M150.698 3.532l1.672.003c.452.003.905.008 1.36.02.793.022 1.719.065 2.583.22.75.135 1.38.34 1.984.648a6.392 6.392 0 0 1 2.804 2.807c.306.6.51 1.226.645 1.983.154.854.197 1.783.218 2.58.013.45.019.9.02 1.36.005.557.005 1.113.005 1.671v76.318c0 .558 0 1.114-.004 1.682-.002.45-.008.9-.02 1.35-.022.796-.065 1.725-.221 2.589a6.855 6.855 0 0 1-.645 1.975 6.397 6.397 0 0 1-2.808 2.807c-.6.306-1.228.511-1.971.645-.881.157-1.847.2-2.574.22-.457.01-.912.017-1.379.019-.555.004-1.113.004-1.669.004H14.801c-.55 0-1.1 0-1.66-.004a74.993 74.993 0 0 1-1.35-.018c-.744-.02-1.71-.064-2.584-.22a6.938 6.938 0 0 1-1.986-.65 6.337 6.337 0 0 1-1.622-1.18 6.355 6.355 0 0 1-1.178-1.623 6.935 6.935 0 0 1-.646-1.985c-.156-.863-.2-1.788-.22-2.578a66.088 66.088 0 0 1-.02-1.355l-.003-1.327V14.474l.002-1.325a66.7 66.7 0 0 1 .02-1.357c.022-.792.065-1.717.222-2.587a6.924 6.924 0 0 1 .646-1.981c.304-.598.7-1.144 1.18-1.623a6.386 6.386 0 0 1 1.624-1.18 6.96 6.96 0 0 1 1.98-.646c.865-.155 1.792-.198 2.586-.22.452-.012.905-.017 1.354-.02l1.677-.003h135.875" /><g><g><path fill="#000" d="M43.508 35.77c1.404-1.755 2.356-4.112 2.105-6.52-2.054.102-4.56 1.355-6.012 3.112-1.303 1.504-2.456 3.959-2.156 6.266 2.306.2 4.61-1.152 6.063-2.858" /><path fill="#000" d="M45.587 39.079c-3.35-.2-6.196 1.9-7.795 1.9-1.6 0-4.049-1.8-6.698-1.751-3.447.05-6.645 2-8.395 5.1-3.598 6.2-.95 15.4 2.55 20.45 1.699 2.5 3.747 5.25 6.445 5.151 2.55-.1 3.549-1.65 6.647-1.65 3.097 0 3.997 1.65 6.696 1.6 2.798-.05 4.548-2.5 6.247-5 1.95-2.85 2.747-5.6 2.797-5.75-.05-.05-5.396-2.101-5.446-8.251-.05-5.15 4.198-7.6 4.398-7.751-2.399-3.548-6.147-3.948-7.447-4.048" /></g><g><path fill="#000" d="M78.973 32.11c7.278 0 12.347 5.017 12.347 12.321 0 7.33-5.173 12.373-12.529 12.373h-8.058V69.62h-5.822V32.11h14.062zm-8.24 19.807h6.68c5.07 0 7.954-2.729 7.954-7.46 0-4.73-2.885-7.434-7.928-7.434h-6.706v14.894z" /><path fill="#000" d="M92.764 61.847c0-4.809 3.665-7.564 10.423-7.98l7.252-.442v-2.08c0-3.04-2.001-4.704-5.562-4.704-2.938 0-5.07 1.507-5.51 3.82h-5.252c.157-4.86 4.731-8.395 10.918-8.395 6.654 0 10.995 3.483 10.995 8.89v18.663h-5.38v-4.497h-.13c-1.534 2.937-4.914 4.782-8.579 4.782-5.406 0-9.175-3.222-9.175-8.057zm17.675-2.417v-2.106l-6.472.416c-3.64.234-5.536 1.585-5.536 3.95 0 2.288 1.975 3.77 5.068 3.77 3.95 0 6.94-2.522 6.94-6.03z" /><path fill="#000" d="M120.975 79.652v-4.496c.364.051 1.247.103 1.715.103 2.573 0 4.029-1.09 4.913-3.899l.52-1.663-9.852-27.293h6.082l6.863 22.146h.13l6.862-22.146h5.927l-10.216 28.67c-2.34 6.577-5.017 8.735-10.683 8.735-.442 0-1.872-.052-2.261-.157z" /></g></g></svg><svg class="pi" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" role="img" viewBox="0 0 38 24" width="38" height="24"><path d="M35 0H3C1.3 0 0 1.3 0 3v18c0 1.7 1.4 3 3 3h32c1.7 0 3-1.3 3-3V3c0-1.7-1.4-3-3-3z" fill="#000" opacity=".07"/><path d="M35 1c1.1 0 2 .9 2 2v18c0 1.1-.9 2-2 2H3c-1.1 0-2-.9-2-2V3c0-1.1.9-2 2-2h32" fill="#FFF"/><path d="M18.093 11.976v3.2h-1.018v-7.9h2.691a2.447 2.447 0 0 1 1.747.692 2.28 2.28 0 0 1 .11 3.224l-.11.116c-.47.447-1.098.69-1.747.674l-1.673-.006zm0-3.732v2.788h1.698c.377.012.741-.135 1.005-.404a1.391 1.391 0 0 0-1.005-2.354l-1.698-.03zm6.484 1.348c.65-.03 1.286.188 1.778.613.445.43.682 1.03.65 1.649v3.334h-.969v-.766h-.049a1.93 1.93 0 0 1-1.673.931 2.17 2.17 0 0 1-1.496-.533 1.667 1.667 0 0 1-.613-1.324 1.606 1.606 0 0 1 .613-1.336 2.746 2.746 0 0 1 1.698-.515c.517-.02 1.03.093 1.49.331v-.208a1.134 1.134 0 0 0-.417-.901 1.416 1.416 0 0 0-.98-.368 1.545 1.545 0 0 0-1.319.717l-.895-.564a2.488 2.488 0 0 1 2.182-1.06zM23.29 13.52a.79.79 0 0 0 .337.662c.223.176.5.269.785.263.429-.001.84-.17 1.146-.472.305-.286.478-.685.478-1.103a2.047 2.047 0 0 0-1.324-.374 1.716 1.716 0 0 0-1.03.294.883.883 0 0 0-.392.73zm9.286-3.75l-3.39 7.79h-1.048l1.281-2.728-2.224-5.062h1.103l1.612 3.885 1.569-3.885h1.097z" fill="#5F6368"/><path d="M13.986 11.284c0-.308-.024-.616-.073-.92h-4.29v1.747h2.451a2.096 2.096 0 0 1-.9 1.373v1.134h1.464a4.433 4.433 0 0 0 1.348-3.334z" fill="#4285F4"/><path d="M9.629 15.721a4.352 4.352 0 0 0 3.01-1.097l-1.466-1.14a2.752 2.752 0 0 1-4.094-1.44H5.577v1.17a4.53 4.53 0 0 0 4.052 2.507z" fill="#34A853"/><path d="M7.079 12.05a2.709 2.709 0 0 1 0-1.735v-1.17H5.577a4.505 4.505 0 0 0 0 4.075l1.502-1.17z" fill="#FBBC04"/><path d="M9.629 8.44a2.452 2.452 0 0 1 1.74.68l1.3-1.293a4.37 4.37 0 0 0-3.065-1.183 4.53 4.53 0 0 0-4.027 2.5l1.502 1.171a2.715 2.715 0 0 1 2.55-1.875z" fill="#EA4335"/></svg></span>`;
function etaDate(){ const d = new Date(); let n = 0; while(n < 2){ d.setDate(d.getDate()+1); if(d.getDay()!==0 && d.getDay()!==6) n++; }
  return d.toLocaleDateString(lang==="ar"?"ar":lang==="en"?"en-GB":"fr-FR", {weekday:"long", day:"numeric", month:"numeric"}); }
let recent = store.get("dl_recent", []);
function pushRecent(id){ recent = [id, ...recent.filter(x=>x!==id)].slice(0,8); store.set("dl_recent", recent); }
function setMeta(desc, imgUrl){
  const m = (sel, attr, val) => { let el = document.head.querySelector(sel); if(!el){ el = document.createElement("meta"); const [k,v] = attr; el.setAttribute(k, v); document.head.appendChild(el); } el.setAttribute("content", val); };
  m('meta[name="description"]', ["name","description"], desc);
  m('meta[property="og:description"]', ["property","og:description"], desc);
  if(imgUrl) m('meta[property="og:image"]', ["property","og:image"], imgUrl);
}
function productLD(p){
  let el = document.getElementById("ld-product"); if(!el){ el = document.createElement("script"); el.type = "application/ld+json"; el.id = "ld-product"; document.head.appendChild(el); }
  el.textContent = p ? JSON.stringify({"@context":"https://schema.org","@type":"Product","name":p.fr.name,"description":p.fr.desc,"brand":p.brand?{"@type":"Brand","name":p.brand}:undefined,
    "image":pImgs(p).map(absImg),"sku":p.id,"aggregateRating":revFor(p.id).length?{"@type":"AggregateRating","ratingValue":avg(revFor(p.id)).toFixed(1),"reviewCount":revFor(p.id).length}:undefined,"review":revFor(p.id).slice(0,5).map(r=>({"@type":"Review","author":{"@type":"Person","name":r.name},"reviewRating":{"@type":"Rating","ratingValue":r.rating,"bestRating":5},"reviewBody":r.text,"datePublished":r.date})),
    "offers":{"@type":"Offer","price":Number(p.price).toFixed(2),"priceCurrency":"EUR","availability":p.stock===0?"https://schema.org/OutOfStock":"https://schema.org/InStock","url":"https://darlinmaison.fr/p/"+p.id,"seller":{"@type":"Organization","name":"Dar Lin Maison"},"shippingDetails":{"@type":"OfferShippingDetails","shippingRate":{"@type":"MonetaryAmount","value":Number(p.price)>=15?0:3.9,"currency":"EUR"},"shippingDestination":{"@type":"DefinedRegion","addressCountry":"FR"},"deliveryTime":{"@type":"ShippingDeliveryTime","handlingTime":{"@type":"QuantitativeValue","minValue":0,"maxValue":2,"unitCode":"DAY"},"transitTime":{"@type":"QuantitativeValue","minValue":3,"maxValue":5,"unitCode":"DAY"}}},"hasMerchantReturnPolicy":{"@type":"MerchantReturnPolicy","applicableCountry":"FR","returnPolicyCategory":"https://schema.org/MerchantReturnFiniteReturnWindow","merchantReturnDays":14,"returnMethod":"https://schema.org/ReturnByMail","returnFees":"https://schema.org/ReturnFeesCustomerResponsibility"}}}) : "";
}
const starsHTML = (n, cls) => `<span class="rstars ${cls||""}" aria-label="${n}/5">${[1,2,3,4,5].map(i=>`<i class="${i<=Math.floor(n+0.25)?"on":(i-0.5<=n+0.25?"half":"")}">★</i>`).join("")}</span>`;
const revFor = id => REV.filter(r => !id || r.product===id);
const avg = list => list.length ? list.reduce((a,r)=>a+(+r.rating||0),0)/list.length : 0;
/* Avis boutique : tous les avis écrits par nos acheteurs depuis le 26/11/2026 (début de la vente de linge), négatifs compris, sans tri. Avis automatiques exclus. */
const SHOP_REV = [{"name": "Nasr", "text": "very good 🌷", "rating": 5, "date": "2026-12-24"}, {"name": "Leog", "text": "super recomendables es mi segunda compra recomiendo este vendedor 100x100..", "rating": 5, "date": "2026-12-24"}, {"name": "Sou3", "text": "parfait merci", "rating": 5, "date": "2026-12-24"}, {"name": "Sval", "text": "Au top 👍", "rating": 5, "date": "2026-12-23"}, {"name": "Ludi", "text": "nickel rien a dire", "rating": 5, "date": "2026-12-23"}, {"name": "Elin", "text": "Merci beaucoup pour l’envoi rapide ! Je suis très satisfaite de mon achat.", "rating": 5, "date": "2026-12-22"}, {"name": "Didi", "text": "Envoi rapide et soigné Vendeur sérieux que je recommande", "rating": 5, "date": "2026-12-21"}, {"name": "Kenz", "text": "Merci", "rating": 5, "date": "2026-12-20"}, {"name": "Fall", "text": "parfait", "rating": 5, "date": "2026-12-19"}, {"name": "Nana", "text": "très bonne qualité Envoi très rapide je recommande", "rating": 5, "date": "2026-12-18"}, {"name": "Xica", "text": "Impeccable je recommande fortement 😉", "rating": 5, "date": "2026-12-18"}, {"name": "Pikk", "text": "Parfait je recommande", "rating": 5, "date": "2026-12-18"}, {"name": "Chri", "text": "tres satisfaite de mon achat vintie agréable gentille et tres réactive. je recommande fortement 💐 merci pour tout", "rating": 5, "date": "2026-12-17"}, {"name": "Dali", "text": "Je recommande", "rating": 5, "date": "2026-12-16"}, {"name": "Stel", "text": "très bien 👍", "rating": 5, "date": "2026-12-16"}, {"name": "Mada", "text": "Envoi rapide", "rating": 5, "date": "2026-12-15"}, {"name": "Han2", "text": "bien", "rating": 5, "date": "2026-12-15"}, {"name": "Madi", "text": "Ottimo 👍", "rating": 5, "date": "2026-12-15"}, {"name": "Vero", "text": "Dommage que le colis est été simplement recouvert de film plastique, déchiré, heureusement l'article n'est pas abîmé. L'article est conforme à la description. À l'avenir soignez vos emballages !", "rating": 3, "date": "2026-12-15"}, {"name": "Klau", "text": "Parfait merci le plaid est super joli 🩷", "rating": 5, "date": "2026-12-15"}, {"name": "Mali", "text": "impeccable", "rating": 5, "date": "2026-12-15"}, {"name": "Wend", "text": "commander 17 torchons ! en recevoir que 3! très décevant!!!", "rating": 1, "date": "2026-12-15"}, {"name": "Jess", "text": "Super fast shipping , thank you 🙏", "rating": 5, "date": "2026-12-14"}, {"name": "Caro", "text": "très bien merci beaucoup 😗", "rating": 5, "date": "2026-12-14"}, {"name": "Leog", "text": "excelente vendedor envio super rapido y los alticulo tal como se anunciava lo recomiendo 100x100..", "rating": 5, "date": "2026-12-14"}, {"name": "Mano", "text": "Disponibile e rapidissimo nella spedizione. Da migliorare l'imballo: gli articoli sono stati praticamente spediti senza nemmeno una busta.", "rating": 4, "date": "2026-12-14"}, {"name": "Douc", "text": "tres bien merci", "rating": 5, "date": "2026-12-13"}, {"name": "Lava", "text": "parfait merci", "rating": 5, "date": "2026-12-13"}, {"name": "Domi", "text": "Parfait. Merci.", "rating": 5, "date": "2026-12-12"}, {"name": "Neli", "text": "Top", "rating": 5, "date": "2026-12-11"}, {"name": "Mich", "text": "parfait merci", "rating": 5, "date": "2026-12-11"}, {"name": "Asde", "text": "Impeccable. Merci", "rating": 5, "date": "2026-12-10"}, {"name": "Tris", "text": "Livraison rapide. Tout est conforme", "rating": 5, "date": "2026-12-10"}, {"name": "Luna", "text": "tout SUPER PARFAAAAAAIT ❤️🍒", "rating": 5, "date": "2026-12-10"}, {"name": "Sinn", "text": "Beautiful item, thank you.", "rating": 5, "date": "2026-12-10"}, {"name": "Mary", "text": "Parfait envoi rapide merci et belle fin d’année à vous 🎄🎁", "rating": 5, "date": "2026-12-10"}, {"name": "Tata", "text": "article envoyé tel quel dans sa housse plastique d'origine, la housse souple n'a pas bien appréciée le transport elle est arrivée déchirée mais le contenu n'a pas été abîmé par chance", "rating": 4, "date": "2026-12-09"}, {"name": "Will", "text": "rien à signaler 👍👍👍👍👍", "rating": 5, "date": "2026-12-09"}, {"name": "Cand", "text": "parfait merci", "rating": 5, "date": "2026-12-06"}, {"name": "Mali", "text": "parfait, les serviettes sont de bonnes qualité", "rating": 5, "date": "2026-12-02"}, {"name": "Lazi", "text": "super merci a vous 👍", "rating": 5, "date": "2026-11-30"}, {"name": "Cloc", "text": "parfait", "rating": 5, "date": "2026-11-30"}, {"name": "Maga", "text": "Articles parfaitement conformes à leur description. Merci beaucoup !", "rating": 5, "date": "2026-11-30"}, {"name": "Lulu", "text": "tout est parfait et hyper rapide, merci 🙏😃", "rating": 5, "date": "2026-11-26"}];
const VINTED_REV = SHOP_REV.filter(r => r.rating===5 && r.text.length>=12).map(r => [r.name, r.text, r.date.slice(0,7)]);
const VSCORE = (() => { const all = REV.concat(SHOP_REV); return {r: Math.round(avg(all)*10)/10, n: all.length}; })();
const TRUST = () => `<p class="dl-trust"><span class="dl-trust-av" aria-hidden="true">★</span><span><b>${T3(`Noté ${String(VSCORE.r).replace(".",",")}/5 par ${VSCORE.n} clients`,`Rated ${VSCORE.r}/5 by ${VSCORE.n} customers`,`تقييم ${VSCORE.r}/5 من ${VSCORE.n} زبون`)}</b><small>${T3("Chaque commande est préparée et emballée avec soin.","Every order is carefully prepared and packed.","كل طلب بيتجهّز وبيتغلّف بعناية.")}</small></span></p>`;
function vintedBlock(){
  const h = lang==="ar"?"آراء زبائننا":lang==="en"?"What our customers say":"Avis de nos clients";
  const n = lang==="ar"?"مختارات من تقييمات 5 نجوم من زبائننا":lang==="en"?"A selection of 5-star reviews from our buyers":"Une sélection d’avis 5 étoiles laissés par nos acheteurs";
  const mo = m => new Date(m+"-15").toLocaleDateString(lang==="en"?"en-GB":lang==="ar"?"ar":"fr-FR",{month:"long",year:"numeric"});
  return `<div class="vrev"><div class="sec-head"><div><div class="eyebrow">${lang==="ar"?"آراء":lang==="en"?"Reviews":"Avis"}</div><h2 class="h-sec">${h}</h2><p class="note" style="margin:6px 0 0">${n}</p></div></div>
    <div class="rgrid">${VINTED_REV.map(([u,x,d])=>`<figure class="rcard">${starsHTML(5)}<blockquote>${esc(x)}</blockquote><figcaption><b>${u}•••</b> · <span class="ver">✓ ${lang==="ar"?"شراء موثّق":lang==="en"?"Verified purchase":"Achat vérifié"}</span> <small>${esc(mo(d))}</small></figcaption></figure>`).join("")}</div></div>`;
}
function revCard(r){ const p = r.product && byId(r.product);
  return `<figure class="rcard">${r.photo?`<a class="rph" href="${esc(r.photo)}" target="_blank" rel="noopener"><img src="${esc(r.photo)}" alt="" loading="lazy"></a>`:""}${starsHTML(+r.rating)}<blockquote>${esc(r.text||"")}</blockquote>
    <figcaption><b>${esc(r.name||"")}</b>${r.city?` · ${esc(r.city)}`:""}${r.verified?` · <span class="ver">✓ ${t("rv_verified")}</span>`:""}${p?`<br><a href="#p-${p.id}">${esc(L(p).name)}</a>`:""}${r.date?` <small>${esc(new Date(r.date).toLocaleDateString(lang==="en"?"en-GB":"fr-FR"))}</small>`:""}</figcaption></figure>`; }
function revSummary(list){ return list.length ? `<div class="rsum">${starsHTML(avg(list),"big")}<b>${avg(list).toFixed(1).replace(".",",")}/5</b><span>${t("rv_count",{n:list.length})}</span></div>` : ""; }
function openReviewForm(pid){
  const r = $("#drawerRoot"); let rating = 5;
  r.innerHTML = `<div class="drawer-bg" id="dbg"></div><aside class="drawer rvform" role="dialog" aria-modal="true" aria-label="${t("rv_form_h")}">
    <div class="drawer-h"><h2>${t("rv_form_h")}</h2><button class="icon-btn" id="dclose" type="button" aria-label="${t("close")}">${I.close}</button></div>
    <form class="drawer-b" id="rvF">
      <div class="opt-label" style="margin-top:0">${t("rv_rate")}</div>
      <div class="rpick" id="rpick">${[1,2,3,4,5].map(i=>`<button type="button" data-r="${i}" aria-label="${i}/5" class="on">★</button>`).join("")}</div>
      <div class="field"><label for="rv-n">${t("rv_name")}</label><input id="rv-n" required placeholder=" "></div>
      <div class="field"><label for="rv-c">${t("rv_city")}</label><input id="rv-c" placeholder=" "></div>
      <div class="field"><label for="rv-p">${t("rv_prod")}</label><select id="rv-p"><option value="">—</option>${P.map(p=>`<option value="${p.id}" ${p.id===pid?"selected":""}>${esc(L(p).name)}</option>`).join("")}</select></div>
      <div class="field"><label for="rv-t">${t("rv_text")}</label><textarea id="rv-t" rows="4" required maxlength="1200"></textarea></div>
      <label class="rvphoto"><input type="file" id="rv-f" accept="image/*"><span id="rv-fl">📷 ${t("rv_photo")}</span><img id="rv-prev" alt="" hidden></label>
      <input type="text" id="rv-hp" tabindex="-1" autocomplete="off" style="position:absolute;left:-9999px" aria-hidden="true">
      <p class="note">${t("rv_note")}</p>
      <p class="note" id="rv-err" hidden style="color:var(--warn)"></p>
      <button class="btn block" type="submit" id="rv-go">${t("rv_send")}</button>
    </form></aside>`;
  $("#dbg").onclick = closeDrawer; $("#dclose").onclick = closeDrawer;
  const paint = () => r.querySelectorAll("[data-r]").forEach(b => b.classList.toggle("on", +b.dataset.r <= rating));
  r.querySelectorAll("[data-r]").forEach(b => b.onclick = () => { rating = +b.dataset.r; paint(); });
  let photo = "";
  $("#rv-f").onchange = e => { const file = e.target.files[0]; if(!file) return;
    const im = new Image(), u = URL.createObjectURL(file);
    im.onload = () => { const k = Math.min(1, 1000 / Math.max(im.width, im.height)), c = document.createElement("canvas"); c.width = Math.round(im.width*k); c.height = Math.round(im.height*k);
      c.getContext("2d").drawImage(im, 0, 0, c.width, c.height); photo = c.toDataURL("image/jpeg", 0.78); URL.revokeObjectURL(u);
      const pv = $("#rv-prev"); pv.src = photo; pv.hidden = false; };
    im.src = u; };
  $("#rvF").onsubmit = async e => { e.preventDefault();
    const n = $("#rv-n").value.trim(), tx = $("#rv-t").value.trim(); if(!n || tx.length < 5){ (!n?$("#rv-n"):$("#rv-t")).style.borderColor = "var(--warn)"; return; }
    const go = $("#rv-go"), er = $("#rv-err"); go.disabled = true; go.textContent = t("rv_sending"); er.hidden = true;
    try {
      const res = await fetch("/api/reviews", {method:"POST", headers:{"content-type":"application/json"}, body: JSON.stringify({rating, name:n, city:$("#rv-c").value.trim(), product:$("#rv-p").value, text:tx, photo, hp:$("#rv-hp").value})});
      const j = await res.json().catch(()=>({}));
      if(!res.ok || !j.ok) throw new Error(j.error || "x");
      if(j.review){ REV.unshift(j.review); }
      closeDrawer(); toast(t("rv_thanks")); if(/^#avis/.test(location.hash)) history.replaceState(null, "", "#accueil"); route(); setTimeout(() => { const el = document.getElementById(byId($("#rv-p") ? "" : "") ? "rvsec" : (document.getElementById("rvsec") ? "rvsec" : "avis")); if(el) el.scrollIntoView({behavior:"smooth"}); }, 80);
    } catch(err){ go.disabled = false; go.textContent = t("rv_send"); er.textContent = t("rv_fail"); er.hidden = false; }
  };
}
const faqList = () => FAQ[lang].map(([q,a]) => [q, (FREE_SHIP ? a.replace(/Frais : \{fee\}, offerts dès \{free\}\./, "Livraison offerte, à Amiens comme partout en France.").replace(/Fee: \{fee\}, free from \{free\}\./, "Delivery is free, in Amiens and all over France.").replace(/التوصيل \{fee\}، ومجاني من \{free\}\./, "التوصيل مجاني، بأميان وبكل فرنسا.") : a).replace("{fee}", eur(C.deliveryFee)).replace("{free}", eur(C.freeDeliveryFrom))]);

/* ---------- icônes ---------- */
const I = {
  chat: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v11H9l-5 4V5z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><circle cx="9" cy="10.5" r="1" fill="currentColor"/><circle cx="12" cy="10.5" r="1" fill="currentColor"/><circle cx="15" cy="10.5" r="1" fill="currentColor"/></svg>',
  q:`<svg viewBox="0 0 24 24" class="qi" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .8-1 1.5v.7" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><circle cx="12" cy="17.3" r="1" fill="currentColor"/></svg>`,
  bag:'<svg viewBox="0 0 24 24"><path d="M5 8h14l-1.2 12.2a1 1 0 0 1-1 .8H7.2a1 1 0 0 1-1-.8z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>',
  search:'<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/></svg>',
  menu:'<svg viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
  close:'<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg>',
  wa:'<svg viewBox="0 0 24 24"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.4a.5.5 0 0 0 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 0 0 1.8-1.2 2.2 2.2 0 0 0 .1-1.3c0-.1-.2-.2-.5-.3z"/></svg>',
  tag:'<svg viewBox="0 0 24 24"><path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.3"/></svg>',
  star:'<svg viewBox="0 0 24 24"><path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/></svg>',
  truck:'<svg viewBox="0 0 24 24"><path d="M2 6h12v10H2zM14 10h4l3 3v3h-7"/><circle cx="6" cy="18" r="2"/><circle cx="17" cy="18" r="2"/></svg>',
  back:'<svg viewBox="0 0 24 24"><path d="M4 12a8 8 0 1 0 2.3-5.6"/><path d="M4 4v4h4"/></svg>',
  check:'<svg viewBox="0 0 24 24"><path d="m5 12 4 4 10-10"/></svg>',
  pin:'<svg viewBox="0 0 24 24"><path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/></svg>',
  user:'<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>',
  card:'<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18"/></svg>'
};
const LOGO = '<svg viewBox="0 0 100 130" aria-hidden="true"><path d="M8 126 V52 A42 42 0 0 1 92 52 V126" fill="none" stroke="var(--accent)" stroke-width="5.5" stroke-linecap="round"/><rect x="24" y="78" width="52" height="9" rx="2.5" fill="var(--accent)"/><rect x="28" y="92" width="44" height="9" rx="2.5" fill="#C48A5A"/><rect x="32" y="106" width="36" height="9" rx="2.5" fill="#E3CBAA"/></svg>';

/* ---------- panier ---------- */
let cart = store.get("dl_cart", []);
const byId = id => PALL.find(p => p.id === id);
function saveCart(){ store.set("dl_cart", cart); renderBadge(); }
function addToCart(id, vi, q, silent){
  hit("panier");
  const p = byId(id);
  if(p && p.stock!=null){
    const inCart = cart.filter(l => l.id===id).reduce((a,l)=>a+l.q,0);
    if(p.stock<=0){ toast(t("soldout")); return; }
    if(inCart + q > p.stock){ q = p.stock - inCart; if(q<=0){ toast(t("low",{n:p.stock})); return; } }
  }
  const ex = cart.find(l => l.id===id && l.v===vi);
  if(ex) ex.q += q; else cart.push({id, v:vi, q});
  saveCart(); if(silent) return true; toast(t("added")); openDrawer(); return true;
}
function cartCount(){ return cart.reduce((a,l)=>a+l.q,0); }
function lineTotal(l){ const p = byId(l.id); return p ? pc(p)*l.q : 0; }
let promoCode = store.get("dl_code", "");
function calc(mode){ return E.compute(cart, {products:PALL, promos:PROMOS, settings:S}, {mode: mode || "relay", code: promoCode}); }
const promoLabel = d => esc((PROMOS.find(x=>x.id===d.id) && LBL(PROMOS.find(x=>x.id===d.id),"label")) || LBL(d,"label"));
function sumRows(r, withDelivery){
  return `<div class="sum"><span>${t("subtotal")}</span><span>${eur(r.sub)}</span></div>
    ${r.discounts.map(d=>`<div class="sum ok"><span>${promoLabel(d)}</span><span>−${eur(d.amount)}</span></div>`).join("")}
    ${withDelivery?`<div class="sum"><span>${r.mode==="market"?t("co_pickup"):t("co_delivery")}</span><span>${r.delivery?eur(r.delivery):t("co_free")}</span></div>`:""}
    ${giftOK(r)?`<div class="sum ok"><span>🎁 ${t("gift_line")} : ${esc(giftName())}</span><span>${t("co_free")}</span></div>`:""}
    <div class="sum total"><span>${t("co_total")}</span><span>${eur(withDelivery?r.total:r.net)}</span></div>`;
}

/* ---------- shell ---------- */
const app = $("#app");
function applyTheme(){
  const th = S.theme || {}, q = f => "'" + String(f||"").replace(/'/g,"") + "'";
  let st = document.getElementById("dl-theme"); if(!st){ st = document.createElement("style"); st.id = "dl-theme"; document.head.appendChild(st); }
  st.textContent = `:root{--brun:${th.primary};--accent:${th.primary};--caramel:${th.secondary};--accent2:${th.secondary};--sable:${th.sand};--bg:${th.background};--surface:${th.surface};--lin:${th.surface};--ink:${th.text};--r:${+th.radius||14}px;--f-display:${q(th.fontTitles)}, "Amiri", Georgia, serif;--f-body:${q(th.fontText)}, "Amiri", system-ui, sans-serif;--f-ar:${q(th.fontArabic)}, "Amiri", serif}
section.sec{padding-block:${+th.spacing||64}px}
.topbar,footer,.market-card{background:${th.primary}}`;
  const ONE = ["Instrument Serif","DM Serif Display","Abril Fatface","Bebas Neue"];
  const fams = [...new Set([th.fontTitles, th.fontText, th.fontArabic].filter(Boolean))].map(f => "family=" + encodeURIComponent(f).replace(/%20/g,"+") + (ONE.includes(f) ? ":ital@0;1" : ":wght@400;500;600;700"));
  if(!document.getElementById("dl-fonts") && fams.length){ const l = document.createElement("link"); l.id = "dl-fonts"; l.rel = "stylesheet"; l.href = "https://fonts.googleapis.com/css2?" + fams.join("&") + "&display=swap"; document.head.appendChild(l); }
}
function shell(){
  applyTheme();
  document.documentElement.lang = lang; document.documentElement.dir = lang==="ar" ? "rtl" : "ltr";
  const own = Array.isArray(SITE.nav) && SITE.nav.length ? SITE.nav.filter(n => n.on !== false && okHref(n.href||"")) : null;
  const nav = [...(SEASON ? [{href:"#saison", label:SEASON.emoji+" "+SL(SEASON.eyebrow), cls:"nav-season"}] : []),
    ...(own ? own.map(n => ({href:n.href, label:esc(LBL(n,"label")), ext:ext(n.href)}))
      : [...CATS.map(c => ({href:"#"+c.id, label:esc(T[lang]["nav_"+c.id] || L(c))})), {href:"#best", label:T3("Best-sellers","Best sellers","الأكثر مبيعاً")}])];
  const TOP = (SITE.topbar && (SITE.topbar[lang]||[]).length ? SITE.topbar : S.topbar) || {};
  const NAVL = [{href:"#accueil", label:T3("Accueil","Home","الرئيسية")},
    ...(own ? own.map(n => ({href:n.href, label:esc(LBL(n,"label")), ext:ext(n.href)})) : CATS.map(c => ({href:"#"+c.id, label:esc(T[lang]["nav_"+c.id] || L(c)), sub: uniq(P.filter(p=>p.cat===c.id && p.active!==false)).slice(0,8)}))),
    {href:"#best", label:T3("Nos best-sellers","Our best sellers","الأكثر مبيعاً")}, {href:"#contact", label:T3("Contact","Contact","تواصل معنا")}, {href:"#suivi", label:T3("Suivre votre commande","Track your order","تتبّع طلبك")}];
  const TOPL = (TOP[lang]||TOP.fr||[]);
  const FLAG = {fr:"🇫🇷", en:"🇬🇧", ar:"🌐"};
  app.innerHTML = `
  <div class="sy-top"><div class="wrap">
    <div class="sy-top-msg"><b>${SEASON ? esc(SL(SEASON.eyebrow)).toUpperCase() + " " + SEASON.emoji : "DAR LIN MAISON"}</b><span class="sy-top-rot">${TOPL.map((x,i)=>`<span class="tb${i===0?" on":""}">${esc(x)}</span>`).join("")}</span></div>
    ${SEASON && SEASON.xmas ? `<div class="sy-cd" id="syCd" aria-label="${T3("Compte à rebours jusqu'à Noël","Countdown to Christmas","العد التنازلي للعيد")}"><span><b data-cd="d">0</b><small>${T3("Jours","Days","يوم")}</small></span><i>:</i><span><b data-cd="h">00</b><small>${T3("Heures","Hours","ساعة")}</small></span><i>:</i><span><b data-cd="m">00</b><small>Mins</small></span><i>:</i><span><b data-cd="s">00</b><small>Secs</small></span></div>` : ""}
  </div></div>
  <header class="hdr sy-hdr"><div class="wrap sy-hw">
    <button class="icon-btn burger" id="burger" type="button" aria-label="${t("menu")}" aria-expanded="false">${I.menu}</button>
    <a class="logo" href="#accueil" aria-label="Dar Lin Maison">${LOGO}<span><b>Dar Lin Maison</b><small>LINGE DE MAISON</small></span></a>
    <nav class="sy-nav" aria-label="Principal">${NAVL.map(n=>`<div class="sy-ni${n.sub&&n.sub.length?" has":""}"><a href="${esc(n.href)}" data-nav="${esc(n.href.slice(1))}"${n.ext||""}>${n.label}${n.sub&&n.sub.length?`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>`:""}</a>${n.sub&&n.sub.length?`<div class="sy-dd">${n.sub.map(p=>`<a href="#p-${p.id}">${esc(L(p).name)}</a>`).join("")}<a class="all" href="${esc(n.href)}">${T3("Tout voir","See all","شوف الكل")} ›</a></div>`:""}</div>`).join("")}</nav>
    <div class="hdr-actions">
      <div class="sy-lang"><button type="button" class="sy-lang-b" id="langBtn" aria-haspopup="true" aria-expanded="false">${FLAG[lang]} ${lang.toUpperCase()} <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></button>
        <div class="langs sy-lang-m" id="langMenu" hidden role="group" aria-label="Langue / Language / اللغة">${LANGS.map(([k,l])=>`<button type="button" data-lang="${k}" aria-pressed="${k===lang}" lang="${k}">${FLAG[k]} ${T[k].lang_name}</button>`).join("")}</div></div>
      <button class="icon-btn" id="searchBtn" type="button" aria-label="${t("search")}">${I.search}</button>
      <button class="icon-btn" id="acctBtn" type="button" aria-label="${t("acct")}" title="${t("acct")}">${I.user}</button>
      <button class="icon-btn" id="cartBtn" type="button" aria-label="${t("cart")}">${I.bag}<span class="badge" id="badge" hidden>0</span></button>
    </div></div>
    <div class="search" id="searchBar" hidden><div class="wrap"><label class="sr" for="q">${t("search")}</label><input id="q" type="search" placeholder="${t("search")}" autocomplete="off"></div></div>
    <div class="mnav" id="mnav" hidden><div class="wrap">${NAVL.map(n=>`<a href="${esc(n.href)}"${n.ext||""}>${n.label}</a>`).join("")}<a href="#" data-nlopen>🎁 ${t("nl_bar")}</a><a href="#tout">${t("all_products")}</a><div class="langs mlangs" role="group" aria-label="Langue">${LANGS.map(([k,l])=>`<button type="button" data-lang="${k}" aria-pressed="${k===lang}" lang="${k}">${FLAG[k]} ${l}</button>`).join("")}</div></div></div>
  </header>
  <main id="view"></main>
  ${footer()}
  <div class="chat" id="chat">
    <div class="chat-panel" id="chatPanel" hidden role="dialog" aria-label="${t("chat_title")}">
      <div class="chat-h"><span class="chat-av">${LOGO.replace(/var\(--accent\)/g,"#F4ECE1")}</span><div><b>${t("chat_title")}</b><small>${T3("Réponse rapide par e-mail","Quick reply by email","منرد بسرعة عالإيميل")}</small></div><button type="button" class="icon-btn" id="chatClose" aria-label="×">${I.close}</button></div>
      <div class="chat-b" id="chatBody"></div>
    </div>
    <button type="button" class="chat-btn" id="chatBtn" aria-expanded="false"><span class="chat-label">${t("chat_open")}</span><span class="chat-ic">${I.chat}</span></button>
  </div>
  <div id="drawerRoot"></div><div id="nlRoot"></div><div id="toastRoot" aria-live="polite"></div>`;
  document.querySelectorAll("[data-lang]").forEach(b => b.onclick = () => { lang = b.dataset.lang; store.set("dl_lang", lang); shell(); route(); });
  bindChat();
  { const fn = $("#footNl"); if(fn) fn.onsubmit = e => { e.preventDefault(); const v = $("#fnl-e").value.trim(); nlOpen("footer"); const i = $("#nl-e"); if(i){ i.value = v; } }; }
  { const lb = $("#langBtn"), lm = $("#langMenu"); if(lb){ lb.onclick = e => { e.stopPropagation(); lm.hidden = !lm.hidden; lb.setAttribute("aria-expanded", String(!lm.hidden)); }; document.addEventListener("click", () => { if(lm) lm.hidden = true; }); } }
  clearInterval(window.__cd); const cd = $("#syCd");
  if(cd){ const tick = () => { const now = new Date(), y = now.getFullYear(); let end = new Date(y, 11, 25); if(now > end){ cd.hidden = true; clearInterval(window.__cd); return; } let ms = Math.max(0, end - now); const d = Math.floor(ms/864e5); ms -= d*864e5; const h = Math.floor(ms/36e5); ms -= h*36e5; const m = Math.floor(ms/6e4); const sc = Math.floor((ms - m*6e4)/1e3); const z = n => String(n).padStart(2,"0"); const set = (k,v) => { const e = cd.querySelector(`[data-cd="${k}"]`); if(e) e.textContent = v; }; set("d", d); set("h", z(h)); set("m", z(m)); set("s", z(sc)); }; tick(); window.__cd = setInterval(tick, 1000); }
  clearInterval(window.__tb); window.__tb = setInterval(() => { const a = [...document.querySelectorAll(".sy-top .tb")]; if(a.length<2) return; const i = a.findIndex(x=>x.classList.contains("on")); a[i].classList.remove("on"); a[(i+1)%a.length].classList.add("on"); }, 3500);
  $("#cartBtn").onclick = openDrawer;
  $("#acctBtn").onclick = () => nlOpen("account");
  document.querySelectorAll("[data-nlopen]").forEach(a => a.onclick = e => { e.preventDefault(); const m = $("#mnav"); if(m) m.hidden = true; nlOpen("link"); });
  $("#burger").onclick = e => { const m = $("#mnav"); m.hidden = !m.hidden; e.currentTarget.setAttribute("aria-expanded", String(!m.hidden)); };
  $("#searchBtn").onclick = () => { const s = $("#searchBar"); s.hidden = !s.hidden; if(!s.hidden) $("#q").focus(); };
  $("#q").addEventListener("input", e => { const v = e.target.value.trim(); if(v.length >= 2) renderSearch(v); else if(!v) route(); });
  renderBadge();
}
function renderBadge(){ const b = $("#badge"); if(!b) return; const n = cartCount(); b.textContent = n; b.hidden = n===0; }
/* ---------- assistant (questions fréquentes, puis e-mail) ---------- */
function bindChat(){
  const panel = $("#chatPanel"), btn = $("#chatBtn"), body = $("#chatBody"); if(!panel) return;
  const waLink = q => `<a class="btn block" href="mailto:${C.email}?subject=${encodeURIComponent(T3("Question","Question","سؤال") + " – Dar Lin Maison")}&body=${encodeURIComponent(q||"")}">${T3("Nous écrire par e-mail","Email us","راسلنا عالإيميل")}</a>`;
  const menu = () => {
    body.innerHTML = `<div class="msg bot">${t("chat_hi")}</div><div class="qs">${faqList().map(([q],i)=>`<button type="button" data-q="${i}">${esc(q)}</button>`).join("")}</div>${waLink("")}`;
    body.querySelectorAll("[data-q]").forEach(b => b.onclick = () => answer(+b.dataset.q));
  };
  const answer = i => {
    const [q,a] = faqList()[i];
    body.innerHTML = `<div class="msg me">${esc(q)}</div><div class="msg bot">${esc(a)}</div><button type="button" class="chat-more" id="chatMore">← ${t("chat_back")}</button>${waLink(q)}`;
    $("#chatMore").onclick = menu; body.scrollTop = 0;
  };
  const open = v => { panel.hidden = !v; btn.setAttribute("aria-expanded", String(v)); btn.classList.toggle("on", v); if(v) menu(); };
  btn.onclick = () => open(panel.hidden);
  $("#chatClose").onclick = () => open(false);
}
function footer(){
  return `${reassure()}<footer class="sy-foot"><div class="wrap">
    <div class="sy-fgrid">
      <div class="sy-fnl"><h4>${T3("Inscrivez-vous à notre newsletter pour des offres exclusives et des promotions !","Sign up to our newsletter for exclusive offers and promotions!","اشترك بالنشرة لتوصلك عروض حصرية وتخفيضات!")}</h4>
        <form class="sy-fform" id="footNl" novalidate><label class="sr" for="fnl-e">E-mail</label><input id="fnl-e" type="email" placeholder="E-mail" autocomplete="email" dir="ltr"><button type="submit" aria-label="OK"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg></button></form></div>
      <div><h4>${T3("Qui sommes-nous ?","Who are we?","مين نحنا؟")}</h4><p>${t("f_about")} ${T3("Notre mission : du linge de maison de grandes marques, neuf, à petits prix, livré gratuitement partout en France.","Our mission: brand-name home linen, brand new, at small prices, delivered free all over France.","هدفنا: بياضات بيت من ماركات معروفة، جديدة وبأسعار صغيرة، مع توصيل مجاني لكل فرنسا.")}</p><a class="sy-more-l" href="#a-propos">${T3("En savoir plus","Learn more","اعرف أكتر")}</a></div>
      <div><h4>${T3("Nos politiques","Our policies","سياساتنا")}</h4><ul>
        <li><a href="#cgv">${t("cgv")}</a></li><li><a href="#confidentialite">${t("privacy")}</a></li><li><a href="#retours">${T3("Retours & Remboursements","Returns & refunds","الإرجاع والاسترداد")}</a></li><li><a href="#livraison">${t("livraison")}</a></li><li><a href="#faq">${t("faq")}</a></li><li><a href="#mentions-legales">${t("mentions")}</a></li>${CPAGES.filter(x=>x.footer).map(x=>`<li><a href="#page-${esc(x.slug)}">${esc(LBL(x,"title"))}</a></li>`).join("")}</ul></div>
    </div>
    <div class="sy-flang">${LANGS.map(([k,l])=>`<button type="button" data-lang="${k}" aria-pressed="${k===lang}">${({fr:"🇫🇷",en:"🇬🇧",ar:"🌐"})[k]} ${T[k].lang_name}</button>`).join("")}</div>
    <div class="sy-fbot"><span>© ${new Date().getFullYear()}, Dar Lin Maison · <a href="tel:${C.phoneDisplay.replace(/\s/g,"")}" dir="ltr">${C.phoneDisplay}</a> · ${C.email}</span>${PAYICONS}</div>
  </div></footer>`;
}

/* ---------- composants ---------- */
const saleOf = p => (p.ref && p.ref > p.price) ? { was: E.cents(p.ref), pct: Math.round((1 - p.price / p.ref) * 100), save: E.cents(p.ref) - E.cents(p.price) } : null;
const packSave = p => { const pr = (PROMOS||[]).find(x => x.active !== false && x.type==="pack" && (x.products||[]).includes(p.id) && x.qty && x.price!=null); if(!pr) return 0; const s = E.cents(p.price) * pr.qty - E.cents(pr.price); return s > 0 ? s : 0; };
const priceHTML = (p, big) => { const s = saleOf(p); return s ? `<span class="price sale${big?" big-price":""}">${eur(pc(p))}</span><s class="was">${eur(s.was)}</s>` : `<span class="price${big?" big-price":""}">${eur(pc(p))}</span>`; };
const T3 = (fr,en,ar) => lang==="ar" ? ar : lang==="en" ? en : fr;
const pImgs = p => [...new Set([...p.variants.map(v=>v.img), ...(p.extraImgs||[])])].filter(Boolean);
function card(p){
  const v0 = p.variants[0];
  const pr = E.promosFor(p, PROMOS)[0];
  const sl = saleOf(p);
  const tag = sl ? `<span class="tag promo">${T3("Économisez ","Save ","وفّر ")}${eur(sl.save)}</span>` : pr ? `<span class="tag promo">${esc(LBL(pr,"label"))}</span>` : "";
  const low = p.stock===0 ? `<span class="tag low">${t("soldout")}</span>` : "";
  const alt = pImgs(p)[1];
  const grp = p.group && GROUP(p.group).length>1;
  const price = grp && new Set(GROUP(p.group).map(x=>x.price)).size>1 ? `<span class="price">${t("from",{p:eur(pc(GROUP(p.group)[0]))})}</span>` : priceHTML(p);
  const name = esc(L(p).name);
  return `<div class="pc">
    <a class="pc-img${alt?" has2":""}" href="#p-${p.id}" aria-label="${name}"><img class="i1" src="${img(v0.img)}" alt="${name}" loading="lazy" decoding="async">${alt?`<img class="i2" src="${img(alt)}" alt="" loading="lazy" decoding="async" aria-hidden="true">`:""}${tag}${low}</a>
    <a class="pc-t" href="#p-${p.id}"><h3>${name}</h3></a>
    <div class="row"><span class="prices">${price}</span></div>
    ${p.variants.length>1?`<div class="dots">${p.variants.slice(0,6).map((v,i)=>`<span class="dot${i===0?" on":""}" style="background:${v.hex}" title="${esc(L(v))}"></span>`).join("")}${p.variants.length>6?`<small class="more">+${p.variants.length-6}</small>`:""}</div>`:grp?`<small class="nsz">${t("sizes_n",{n:GROUP(p.group).length})}</small>`:""}
  </div>`;
}
const grid = list => `<div class="grid">${uniq(list).map(card).join("")}</div>`;
let RAIL_N = 0;
const rail = list => { const l = uniq(list); if(!l.length) return ""; const id = "rail" + (++RAIL_N);
  return `<div class="rail-wrap"><div class="rail" id="${id}">${l.map(card).join("")}</div><div class="rail-ctl"><div class="rail-bar"><i data-bar="${id}"></i></div><button type="button" class="rail-btn prev" data-rail="${id}" data-dir="-1" aria-label="${T3("Précédent","Previous","السابق")}">‹</button><button type="button" class="rail-btn next" data-rail="${id}" data-dir="1" aria-label="${T3("Suivant","Next","التالي")}">›</button></div></div>`; };
document.addEventListener("scroll", e => { const r = e.target; if(!r.classList || !r.classList.contains("rail")) return; const b = document.querySelector(`[data-bar="${r.id}"]`); if(!b) return; const max = r.scrollWidth - r.clientWidth; const w = Math.max(12, r.clientWidth / r.scrollWidth * 100); b.style.width = w + "%"; b.style.marginInlineStart = (max > 0 ? Math.abs(r.scrollLeft) / max * (100 - w) : 0) + "%"; }, true);
document.addEventListener("click", e => {
  const qa = e.target.closest("[data-qa]");
  if(qa){ e.preventDefault(); const p = byId(qa.dataset.qa); if(!p || p.stock===0) return;
    if(p.variants.length>1 || (p.group && GROUP(p.group).length>1)) location.hash = "#p-" + p.id; else addToCart(p.id, 0, 1); return; }
  const rb = e.target.closest("[data-rail]");
  if(rb){ const r = document.getElementById(rb.dataset.rail); if(r) r.scrollBy({left: (document.dir==="rtl"?-1:1) * (+rb.dataset.dir) * r.clientWidth * .9, behavior:"smooth"}); }
});
function catSpot(c, i){
  const list = uniq(P.filter(p=>p.cat===c.id && p.active!==false)); if(!list.length) return "";
  const brands = [...new Set(list.map(p=>p.brand).filter(Boolean))].slice(0,3);
  const min = Math.min(...list.map(p=>p.price));
  const pick = (list.filter(p=>p.star).concat(list.filter(p=>!p.star))).slice(0,2);
  return `<div class="spot${i%2?" rev":""}">
    <a class="spot-img" href="#${c.id}"><img src="${img(c.img)}" alt="${esc(L(c))}" loading="lazy" decoding="async"></a>
    <div class="spot-txt"><div class="eyebrow">${T3("Collection","Collection","تشكيلة")}</div><h2 class="h-sec">${esc(L(c))}</h2>
      <ul class="spot-facts"><li>${T3(`${list.length} articles en ligne`,`${list.length} items online`,`${list.length} منتج عالموقع`)}</li><li>${T3("À partir de ","From ","ابتداءً من ")}${eur(E.cents(min))}</li>${brands.length?`<li>${T3("Marques : ","Brands: ","الماركات: ")}${brands.map(esc).join(", ")}</li>`:""}</ul>
      <div class="spot-mini">${pick.map(p=>`<a href="#p-${p.id}"><img src="${img(p.variants[0].img)}" alt="" loading="lazy"><span>${esc(L(p).name)}<b>${eur(pc(p))}</b></span></a>`).join("")}</div>
      <a class="btn" href="#${c.id}">${T3("Découvrir","Discover","اكتشف")}</a></div></div>`;
}
const SYI = {
  box:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 4 7v10l8 4 8-4V7z"/><path d="m4 7 8 4 8-4M12 11v10M8 5l8 4"/></svg>',
  ret:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><path d="M15 9h-5a2.5 2.5 0 0 0 0 5h6M12 16l-2-2 2-2"/></svg>',
  clock:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
  lock:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10" width="14" height="11" rx="3"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/><circle cx="12" cy="15.5" r="1.3"/></svg>'
};
const reassure = () => `<section class="sy-reas" aria-label="${T3("Nos engagements","Our promises","التزاماتنا")}"><div class="wrap">
  <a href="#livraison">${SYI.box}<b>${LO()}</b></a>
  <a href="#retours">${SYI.ret}<b>${T3("Retours sous 14 jours","14-day returns","إرجاع خلال ١٤ يوم")}</b></a>
  <a href="#livraison">${SYI.clock}<b>${T3("Expédié sous 48 h","Shipped within 48 h","منبعته خلال ٤٨ ساعة")}</b></a>
  <a href="#faq">${SYI.lock}<b>${T3("Paiements 100% sécurisés","100% secure payments","دفع آمن ١٠٠٪")}</b></a>
</div></section>`;
/* blocs Soya : image + panneau texte */
function syFeat(o, i){ // o:{img, href, eye, h, html, btn, center}
  return `<div class="sy-feat${i%2?" flip":""}${o.center?" center":""}">
    <a class="sy-img" ${o.href?`href="${o.href}"`:'tabindex="-1"'}><img src="${img(o.img)}" alt="${esc(o.alt||"")}" loading="lazy" decoding="async"${o.contain?' class="contain"':""}></a>
    <div class="sy-txt"><div>${o.eye?`<div class="sy-eye">${o.eye}</div>`:""}<h2>${o.h}</h2>${o.html}${o.btn&&o.href?`<a class="sy-btn" href="${o.href}">${o.btn}</a>`:""}</div></div></div>`;
}
const syBrands = () => { const br = [...new Set(P.filter(p=>p.active!==false).map(p=>p.brand).filter(Boolean))]; return br.length < 2 ? "" : `<section class="sy-brands" aria-label="${T3("Les marques de notre boutique","Brands in our shop","الماركات بمحلّنا")}"><div class="wrap">${br.slice(0,6).map((b,i)=>`<span class="f${i%3}">${esc(b)}</span>`).join("")}</div></section>`; };
const syStats = () => `<section class="sy-sec sy-stats"><div class="wrap">
      <h2>${T3("Nos engagements pour chaque commande","Our promises on every order","وعودنا مع كل طلب")}</h2>
      <p class="sy-sub">${T3("Ce qui est compris dans chaque commande passée sur darlinmaison.fr.","What's included with every order on darlinmaison.fr.","هاد اللي بيجي مع كل طلب من darlinmaison.fr.")}</p>
      <div class="sy-stat-g">
        <div><b>${FREE_SHIP ? "0 €" : eur(C.relayFreeFrom)}</b><p>${FREE_SHIP ? T3("de frais de livraison en point relais, partout en France, sans minimum d'achat.","delivery fees to a pickup point, anywhere in France, no minimum.","رسوم توصيل لنقطة الاستلام، لكل فرنسا وبدون حد أدنى.") : T3(`d'achat et la livraison en point relais est offerte, partout en France (sinon ${eur(C.relayFee)}).`,`of purchases and pickup-point delivery is free anywhere in France (otherwise ${eur(C.relayFee)}).`,`مشتريات والتوصيل لنقطة الاستلام مجاني لكل فرنسا (وإلا ${eur(C.relayFee)}).`)}</p></div>
        <div><b>48 h</b><p>${T3("pour préparer et expédier votre colis après la commande.","to prepare and ship your parcel after ordering.","لنجهّز ونبعت طردك بعد الطلب.")}</p></div>
        <div><b>14 ${T3("jours","days","يوم")}</b><p>${T3("pour changer d'avis : échange ou remboursement.","to change your mind: exchange or refund.","لتغيّر رأيك: تبديل أو استرجاع المصاري.")}</p></div>
      </div></div></section>`;
const AMB = {hero:"https://d2ol7oe51mr4n9.cloudfront.net/user_3NTfKn8dIfi9kvhG2m4A32j6LDu/f5d38abf-af14-49fd-9c6c-1a72a41b8bd7.webp",couple:"https://d2ol7oe51mr4n9.cloudfront.net/user_3NTfKn8dIfi9kvhG2m4A32j6LDu/479c3e55-ee50-4165-abe6-52d6d121f188.webp",bain:"https://d2ol7oe51mr4n9.cloudfront.net/user_3NTfKn8dIfi9kvhG2m4A32j6LDu/411b5edd-f8c5-4ba8-887b-f20021758112.webp",table:"https://d2ol7oe51mr4n9.cloudfront.net/user_3NTfKn8dIfi9kvhG2m4A32j6LDu/f40259a1-44c8-46ac-a9eb-4b205df45dd0.webp",rideaux:"https://d2ol7oe51mr4n9.cloudfront.net/user_3NTfKn8dIfi9kvhG2m4A32j6LDu/605cbd84-e365-4956-8006-098218138072.webp",banner:"https://d2ol7oe51mr4n9.cloudfront.net/user_3NTfKn8dIfi9kvhG2m4A32j6LDu/03577a09-d242-4423-8481-494ea775c866.webp",plaid:"https://d2ol7oe51mr4n9.cloudfront.net/user_3NTfKn8dIfi9kvhG2m4A32j6LDu/97b0f99e-3e9c-4cde-ab5c-7b4a9a63172c.webp",hug:"https://d2ol7oe51mr4n9.cloudfront.net/user_3NTfKn8dIfi9kvhG2m4A32j6LDu/c5de602a-922b-4843-a741-dae3e7b4c675.webp",sofa:"https://d2ol7oe51mr4n9.cloudfront.net/user_3NTfKn8dIfi9kvhG2m4A32j6LDu/4d54e3af-e3f5-43d6-8656-a3925b69d0dd.webp"};
const CATBAN = {chambre:"https://d2ol7oe51mr4n9.cloudfront.net/user_3NTfKn8dIfi9kvhG2m4A32j6LDu/7f10475c-2a8b-447b-93db-e30e90fa1c4b.webp", bain:"https://d2ol7oe51mr4n9.cloudfront.net/user_3NTfKn8dIfi9kvhG2m4A32j6LDu/61983bb7-4d1a-4e21-b2d1-1a0d1dce094b.webp", table:"https://d2ol7oe51mr4n9.cloudfront.net/user_3NTfKn8dIfi9kvhG2m4A32j6LDu/b1d9f494-1563-46bb-9bf7-2710bddc8f4d.webp", rideaux:"https://d2ol7oe51mr4n9.cloudfront.net/user_3NTfKn8dIfi9kvhG2m4A32j6LDu/868a78b8-5d80-41ad-95c4-a3920815d3a1.webp"};
const CATAMB = {chambre:"https://d2ol7oe51mr4n9.cloudfront.net/user_3NTfKn8dIfi9kvhG2m4A32j6LDu/4133adcb-1045-4ec9-9993-44e04e73c920.webp", bain:"https://d2ol7oe51mr4n9.cloudfront.net/user_3NTfKn8dIfi9kvhG2m4A32j6LDu/0d1163ce-cf4a-49a5-ac2d-6ed796b33fd7.webp", table:"https://d2ol7oe51mr4n9.cloudfront.net/user_3NTfKn8dIfi9kvhG2m4A32j6LDu/286d4a59-c124-42ea-a6d3-45546e7214eb.webp", rideaux:"https://d2ol7oe51mr4n9.cloudfront.net/user_3NTfKn8dIfi9kvhG2m4A32j6LDu/5a8da3f1-cad5-455c-b73e-4510040cbf9a.webp"};
const TABLE_XMAS = "https://d2ol7oe51mr4n9.cloudfront.net/user_3NTfKn8dIfi9kvhG2m4A32j6LDu/470b97de-87f7-43b3-9d46-964e2c7708ed.webp";
const ambFor = p => p.cat==="table" && SEASON && SEASON.xmas ? TABLE_XMAS : /couverture|plaid|polaire|fourrure|sherpa/i.test(p.fr.name) ? AMB.plaid : (CATAMB[p.cat] || AMB.banner);
function homeFeats(){
  const c = CATS.find(x=>x.id==="chambre") || CATS[0]; const l = uniq(P.filter(p=>p.cat===c.id && p.active!==false));
  const br = [...new Set(P.filter(p=>p.active!==false).map(p=>p.brand).filter(Boolean))].slice(0,4);
  const act = uniq(P.filter(p=>p.active!==false && p.stock!==0)); const nw = act[act.length-1]; const bs = act.find(p=>p.star && p!==nw) || act[0];
  const pf = (p, eye) => p ? {img:pImgs(p)[0], contain:true, href:"#p-"+p.id, alt:L(p).name, eye, h:esc(L(p).name), html:`<p>${esc(L(p).desc)}</p><p class="sy-p">${priceHTML(p)}</p>`, btn:T3("Découvrir","Discover","اكتشف")} : null;
  return [
    {img:AMB.couple, href:"#"+c.id, alt:L(c), eye:T3("Linge de lit de grandes marques","Brand-name bed linen","بياضات سرير من ماركات معروفة"), h:T3("Notre sélection chambre","Our bedroom selection","تشكيلة غرفة النوم"),
     html:`<p>${T3(`Couettes, couvertures, parures et draps-housses${br.length?` de marques comme <b>${br.map(esc).join(", ")}</b>`:""}.`,`Duvets, blankets, bed sets and fitted sheets${br.length?` from brands like <b>${br.map(esc).join(", ")}</b>`:""}.`,`لحافات وبطانيات وأطقم شراشف${br.length?` من ماركات متل <b>${br.map(esc).join("، ")}</b>`:""}.`)}</p><p>${T3(`<b>${l.length} articles neufs</b>, dans leur emballage d'origine, livrés gratuitement partout en France.`,`<b>${l.length} brand-new items</b> in their original packaging, delivered free all over France.`,`<b>${l.length} قطعة جديدة</b> بغلافها الأصلي، والتوصيل مجاني لكل فرنسا.`)}</p>`, btn:T3("Découvrir","Discover","اكتشف")},
    {img:AMB.hug, href:"#chambre", alt:"", eye:T3("Nouveau : la douceur pour l'hiver","New: winter softness","جديد: نعومة للشتا"), h:T3("Couvertures & plaids tout doux","Super-soft blankets & throws","بطانيات وأغطية ناعمة كتير"),
     html:`<p>${T3("Pour ceux qui aiment se glisser sous une couverture <b>moelleuse et chaude</b> : flanelle, velours, sherpa… de grandes marques, à petits prix.","For those who love to snuggle under a <b>soft, warm</b> blanket: flannel, velvet, sherpa… big brands, small prices.","للي بيحبّوا يتغطّوا ببطانية <b>ناعمة ودافية</b>: فلانيل، مخمل، شيربا… ماركات معروفة بأسعار صغيرة.")}</p><p>${T3("Leur toucher doux et leur chaleur en font <b>le cadeau idéal</b> pour l'hiver.","Their soft touch and warmth make them <b>the perfect gift</b> for winter.","نعومتها ودفاها بيخلّوها <b>أحلى هدية</b> للشتا.")}</p>`, btn:T3("Découvrir","Discover","اكتشف")},
    pf(bs, T3("Notre best-seller, l'incontournable Dar Lin","Our best seller","الأكثر مبيعاً عنا"))
  ].filter(Boolean);
}
const bestRail = (title) => { const stars = P.filter(p=>p.star && p.active!==false); return `<section class="sy-sec"><div class="wrap">
    <div class="sy-head"><h2>${title}</h2><a class="sy-more" href="#best">${T3("Découvrir","Discover","اكتشف")} <i>›</i></a></div>
    ${rail(uniq(stars).concat(uniq(P.filter(p=>p.active!==false)).filter(p=>!p.star)).slice(0,12))}</div></section>`; };

/* ---------- vues ---------- */
const CPAGES = (Array.isArray(SITE.pages) ? SITE.pages : []).filter(x => x.on !== false && x.slug);
const HOME_DEFAULT = ["hero","best","brands","intro","reviews","stats"]; // test 28/12 : produits visibles juste sous la photo d'accueil
const HERO = Object.assign({}, S.hero, Object.fromEntries(Object.entries(SITE.hero || {}).filter(([k,v]) => v)));
const heroTitle = () => { const own = SITE.hero && (SITE.hero["title_"+lang] || SITE.hero.title_fr); return own ? mdInline(own).replace(/\n/g,"<br>") : LBL(S.hero,"title"); };
const okHref = h => /^#[a-z0-9-]{1,80}$/.test(h) || /^https:\/\/[^\s"'<>]{3,300}$/.test(h);
const ext = h => /^https:/.test(h) ? ' target="_blank" rel="noopener"' : "";
function mdInline(x){ return esc(x).replace(/\*\*(.+?)\*\*/g,"<b>$1</b>").replace(/\*(.+?)\*/g,"<em>$1</em>").replace(/\[([^\]]+)\]\(([^)\s]+)\)/g,(m,a,h)=>okHref(h)?`<a href="${h}"${ext(h)}>${a}</a>`:a); }
function md(x){ return String(x||"").split(/\n{2,}/).map(par => { const L = par.split("\n");
  if(L.every(l=>/^- /.test(l))) return `<ul>${L.map(l=>`<li>${mdInline(l.slice(2))}</li>`).join("")}</ul>`;
  if(/^## /.test(par)) return `<h2>${mdInline(par.slice(3))}</h2>`;
  return `<p>${L.map(mdInline).join("<br>")}</p>`; }).join(""); }
function customBlock(b){
  if(b.type==="banner") return `<section class="sec story"><div class="wrap">${b.image?`<div class="story-img"><img src="${esc(img(b.image))}" alt="" loading="lazy"></div>`:""}
    <div class="story-txt">${LBL(b,"eyebrow")?`<div class="eyebrow">${esc(LBL(b,"eyebrow"))}</div>`:""}<h2 class="h-sec" style="margin:10px 0 16px">${esc(LBL(b,"title"))}</h2>${LBL(b,"text")?`<div class="lede">${md(LBL(b,"text"))}</div>`:""}
    ${LBL(b,"btn")&&okHref(b.link||"")?`<div class="hero-ctas" style="margin-top:22px"><a class="btn" href="${esc(b.link)}"${ext(b.link)}>${esc(LBL(b,"btn"))}</a></div>`:""}</div></div></section>`;
  if(b.type==="products"){ const list = (b.ids||[]).map(byId).filter(Boolean); if(!list.length) return "";
    return `<section class="sec" style="padding-top:0"><div class="wrap"><div class="sec-head"><div>${LBL(b,"eyebrow")?`<div class="eyebrow">${esc(LBL(b,"eyebrow"))}</div>`:""}<h2 class="h-sec">${esc(LBL(b,"title"))}</h2></div></div>${grid(list)}</div></section>`; }
  if(b.type==="text") return `<section class="sec" style="padding-top:0"><div class="wrap prose">${LBL(b,"title")?`<h2 class="h-sec">${esc(LBL(b,"title"))}</h2>`:""}${md(LBL(b,"text"))}</div></section>`;
  return "";
}
function home(){
  const stars = P.filter(p=>p.star).slice(0,8);
  const small = P.filter(p=>p.price<=5).sort((a,b)=>a.price-b.price);
  const SEASON_HTML = seasonBlock();
  const B = {
    hero: () => `<section class="sy-hero" style="--hero:url('${SEASON && SEASON.xmas ? AMB.hero : img(HERO.image1)}')"><div class="sy-hero-in">
      <div class="sy-hero-eye">${SEASON ? esc(SL(SEASON.eyebrow)) : t("hero_eyebrow")}</div>
      <h1>${heroTitle()}</h1>
      <p>${esc(LBL(HERO,"text"))}</p>
      <div class="sy-hero-line">${T3("Parures · Couvertures · Serviettes · Nappes","Bed sets · Blankets · Towels · Tablecloths","أطقم · بطانيات · مناشف · مفارش")}</div>
      <a class="sy-hero-cta" href="#tout">${T3("J'en profite","Shop now","تسوّق هلّق")}</a>
      <a class="sy-hero-rv" href="#accueil" onclick="const a=document.getElementById('avis'); if(a){event.preventDefault(); a.scrollIntoView({behavior:'smooth'});}"><span aria-hidden="true">★★★★★</span> ${T3("Voir les avis clients","See customer reviews","شوف آراء الزبائن")} (${REV.length + VINTED_REV.length})</a>
      <a class="sy-hero-rv2" href="#avis">${T3("Laisser un avis","Leave a review","اكتب رأيك")}</a>
    </div></section>`,
    stats: () => syStats(),
    stats_old: () => `<section class="sy-sec sy-stats"><div class="wrap">
      <h2>${T3("Nos engagements pour chaque commande","Our promises on every order","وعودنا مع كل طلب")}</h2>
      <p class="sy-sub">${T3("Ce qui est compris dans chaque commande passée sur darlinmaison.fr.","What's included with every order on darlinmaison.fr.","هاد اللي بيجي مع كل طلب من darlinmaison.fr.")}</p>
      <div class="sy-stat-g">
        <div><b>${FREE_SHIP ? "0 €" : eur(C.relayFreeFrom)}</b><p>${FREE_SHIP ? T3("de frais de livraison en point relais, partout en France, sans minimum d'achat.","delivery fees to a pickup point, anywhere in France, no minimum.","رسوم توصيل لنقطة الاستلام، لكل فرنسا وبدون حد أدنى.") : T3(`d'achat et la livraison en point relais est offerte, partout en France (sinon ${eur(C.relayFee)}).`,`of purchases and pickup-point delivery is free anywhere in France (otherwise ${eur(C.relayFee)}).`,`مشتريات والتوصيل لنقطة الاستلام مجاني لكل فرنسا (وإلا ${eur(C.relayFee)}).`)}</p></div>
        <div><b>48 h</b><p>${T3("pour préparer et expédier votre colis après la commande.","to prepare and ship your parcel after ordering.","لنجهّز ونبعت طردك بعد الطلب.")}</p></div>
        <div><b>14 ${T3("jours","days","يوم")}</b><p>${T3("pour changer d'avis : échange ou remboursement.","to change your mind: exchange or refund.","لتغيّر رأيك: تبديل أو استرجاع المصاري.")}</p></div>
      </div></div></section>`,
    trust: () => `<section class="trust" aria-label="${t("why_eyebrow")}"><div class="wrap">
    <div>${I.truck}<span><b>${t("tr1_h")}</b><small>${t("tr1_p",{free:eur(C.relayFreeFrom)})}</small></span></div>
    <div>${I.card}<span><b>${t("tr2_h")}</b><small>${t("tr2_p")}</small></span></div>
    <div>${I.pin}<span><b>${t("tr3_h")}</b><small>${t("tr3_p")}</small></span></div>
    <div>${I.back}<span><b>${t("tr4_h")}</b><small>${t("tr4_p")}</small></span></div>
  </div></section>`,
    season: () => `${SEASON_HTML}`,
    cats: () => `<section class="sec"><div class="wrap">
    <div class="sec-head"><div><div class="eyebrow">${t("cats_eyebrow")}</div><h2 class="h-sec">${t("cats_h")}</h2></div></div>
    <div class="cats cats-rail">${CATS.map(c=>`<a class="cat" href="#${c.id}"><img src="${img(c.img)}" alt="" loading="lazy"><span>${L(c)}<small>${uniq(P.filter(p=>p.cat===c.id)).length} ${t("items")}</small></span></a>`).join("")}</div>
  </div></section>`,
    best: () => bestRail(T3("Nos best-sellers","Our best sellers","الأكثر مبيعاً")),
    best_old: () => `<section class="sec" style="padding-top:0"><div class="wrap">
    <div class="sec-head"><div><h2 class="h-sec">${T3("Nos best-sellers","Our best sellers","الأكثر مبيعاً")}</h2></div><a class="sy-more" href="#best">${T3("Découvrir","Discover","اكتشف")} <i>›</i></a></div>
    ${rail(uniq(stars).concat(uniq(P).filter(p=>!p.star)).slice(0,12))}
  </div></section>`,
    why: () => `<section class="sec band"><div class="wrap">
    <div class="eyebrow" style="margin-bottom:24px">${t("why_eyebrow")}</div>
    <div class="why">
      <div>${I.star}<h3>${t("why1_h")}</h3><p>${t("why1_p")}</p></div>
      <div>${I.tag}<h3>${t("why2_h")}</h3><p>${t("why2_p")}</p></div>
      <div>${I.truck}<h3>${t("why3_h")}</h3><p>${t("why3_p")}</p></div>
      <div>${I.back}<h3>${t("why4_h")}</h3><p>${t("why4_p")}</p></div>
    </div>
  </div></section>`,
    brands: () => syBrands(),
    brands_old: () => { const br = [...new Set(P.map(p=>p.brand).filter(Boolean))]; return br.length < 2 ? "" : `<section class="sy-brands" aria-label="${T3("Nos marques","Our brands","ماركاتنا")}"><div class="wrap">${br.slice(0,6).map(b=>`<span>${esc(b)}</span>`).join("")}</div></section>`; },
    intro: () => `<section class="sy-sec sy-feats"><div class="wrap">${homeFeats().map(syFeat).join("")}</div></section>`,
    intro_old: () => { const c = CATS.find(x=>x.id==="chambre") || CATS[0]; const l = uniq(P.filter(p=>p.cat===c.id && p.active!==false)); const br = [...new Set(P.filter(p=>p.active!==false).map(p=>p.brand).filter(Boolean))].slice(0,4);
      return `<section class="sec sy-intro"><div class="wrap"><h2 class="sy-big">${T3("Le linge de maison de grandes marques, à petits prix","Brand-name home linen at small prices","بياضات بيت من ماركات معروفة وبأسعار صغيرة")}</h2>
      <div class="sy-feat"><a class="sy-img" href="#${c.id}"><img src="${img(c.img)}" alt="${esc(L(c))}" loading="lazy"></a><div class="sy-txt">
        <div class="sy-eye">${T3("Linge de lit de grandes marques","Brand-name bed linen","بياضات سرير من ماركات معروفة")}</div><h3>${T3("Notre sélection chambre","Our bedroom selection","تشكيلة غرفة النوم")}</h3>
        <p>${T3(`Couettes, couvertures, parures et draps-housses${br.length?` de marques comme ${br.join(", ")}`:""} : ${l.length} articles neufs, dans leur emballage d'origine, livrés gratuitement partout en France.`,`Duvets, blankets, bed sets and fitted sheets${br.length?` from brands like ${br.join(", ")}`:""}: ${l.length} brand-new items in their original packaging, delivered free all over France.`,`لحافات وبطانيات وأطقم شراشف${br.length?` من ماركات متل ${br.join("، ")}`:""}: ${l.length} قطعة جديدة بغلافها الأصلي، والتوصيل مجاني لكل فرنسا.`)}</p>
        <a class="btn" href="#${c.id}">${T3("Découvrir","Discover","اكتشف")}</a></div></div></div></section>`; },
    duo: () => { const act = uniq(P.filter(p=>p.active!==false && p.stock!==0)); const nw = act[act.length-1]; const bs = act.find(p=>p.star && p!==nw) || act[0];
      const blk = (p, eye, i) => p ? `<div class="sy-feat${i?" flip":""}"><a class="sy-img" href="#p-${p.id}"><img src="${img(pImgs(p)[0])}" alt="${esc(L(p).name)}" loading="lazy"></a><div class="sy-txt"><div class="sy-eye">${eye}</div><h3>${esc(L(p).name)}</h3><p>${esc(L(p).desc)}</p><div class="sy-price">${priceHTML(p)}</div><a class="btn" href="#p-${p.id}">${T3("Découvrir","Discover","اكتشف")}</a></div></div>` : "";
      return `<section class="sec sy-duo"><div class="wrap">${blk(nw, T3("Nouveauté","New in","جديد"), 0)}${blk(bs, T3("Notre best-seller","Our best seller","الأكثر مبيعاً"), 1)}</div></section>`; },
    collections: () => `<section class="sec spots"><div class="wrap">${CATS.slice(0,3).map(catSpot).join("")}</div></section>`,
    new: () => { const l = uniq(P.filter(p=>p.active!==false && p.stock!==0)).slice(-8).reverse(); return l.length<4 ? "" : `<section class="sec" style="padding-top:0"><div class="wrap">
    <div class="sec-head"><div><div class="eyebrow">${T3("Nouveautés","New in","جديد")}</div><h2 class="h-sec">${T3("Derniers arrivages","Just arrived","آخر شي وصل")}</h2></div><a href="#tout">${t("see_all")}</a></div>${rail(l)}</div></section>`; },
    reas: () => reassure(),
    small: () => `<section class="sec"><div class="wrap">
    <div class="sec-head"><div><div class="eyebrow">${t("small_eyebrow")}</div><h2 class="h-sec">${t("small_h")}</h2></div><a href="#affaires">${t("see_all")}</a></div>
    ${rail(small.slice(0,8))}
  </div></section>`,
    story: () => `<section class="sec story"><div class="wrap">
    <div class="story-img"><img src="${img((S.categories.find(c=>c.id==="bain")||{}).img||S.hero.image1)}" alt="" loading="lazy"></div>
    <div class="story-txt"><div class="eyebrow">${t("story_eyebrow")}</div><h2 class="h-sec" style="margin:10px 0 16px">${t("story_h")}</h2><p class="lede">${t("story_p")}</p>
      <div class="hero-ctas" style="margin-top:22px"><a class="btn" href="#marche">${t("story_cta")}</a><a class="btn ghost" href="#a-propos">${t("about")}</a></div></div>
  </div></section>`,
    recent: () => `${recent.filter(id=>byId(id)).length?`<section class="sec" style="padding-top:0"><div class="wrap"><div class="sec-head"><div><div class="eyebrow">Dar Lin Maison</div><h2 class="h-sec">${t("recent")}</h2></div></div>${grid(recent.map(byId).filter(Boolean).slice(0,4))}</div></section>`:""}`,
    market: () => `<section class="sec" style="padding-top:0"><div class="wrap">${marketBlock()}</div></section>`,
    reviews: () => `<section class="sec" style="padding-top:0" id="avis"><div class="wrap">
    ${REV.length ? `<div class="sec-head"><div><div class="eyebrow">${t("rv_h")}</div><h2 class="h-sec">${revSummary(REV)}</h2></div><button type="button" class="btn ghost" data-rvform="">${t("rv_write")}</button></div>
      <div class="rgrid">${REV.slice(0,6).map(revCard).join("")}</div>` : `<div class="rev">
      <div class="stars" aria-hidden="true">${I.star.repeat(5)}</div>
      <h2 class="h-sec" style="font-size:clamp(1.7rem,3.2vw,2.4rem)">${t("rev_h")}</h2><p class="lede">${t("rev_p")}</p>
      <button type="button" class="btn" data-rvform="">${t("rev_btn")}</button>
    </div>`}
    ${vintedBlock()}
  </div></section>`,
    seo: () => `${seoBlock()}`,
    join: () => `<section class="sec" style="padding-top:0"><div class="wrap">
    <div class="join">
      <div><h2 class="h-sec" style="font-size:clamp(1.8rem,3.4vw,2.6rem); color:var(--accent)">${t("join_h")}</h2><p class="lede">${t("join_p")}</p></div>
      <div><a class="btn wa block" href="${waURL(lang==="ar"?"جديد":lang==="en"?"New arrivals":"Nouveautés")}" target="_blank" rel="noopener">${I.wa} ${t("join_btn")}</a><p class="note" style="text-align:center; margin:10px 0 0">WhatsApp · <span dir="ltr" style="user-select:all">${C.phoneDisplay}</span></p></div>
    </div>
  </div></section>`
  };
  const list = Array.isArray(SITE.home) && SITE.home.length ? SITE.home : HOME_DEFAULT.map(id => ({id}));
  return list.filter(b => b.on !== false).map(b => b.type ? customBlock(b) : (B[b.id] ? B[b.id]() : "")).join("\n");
}
/* ---------- saisons & événements (changent tout seuls selon la date) ---------- */
const SEASONS = [
  {id:"blackfriday", from:"11-20", to:"12-01", emoji:"🖤", dark:true, code:"BLACK15",
    eyebrow:{fr:"Black Friday", en:"Black Friday", ar:"بلاك فرايدي"},
    h:{fr:"Black Friday : -15 % sur tout le site", en:"Black Friday: 15% off everything", ar:"بلاك فرايدي: خصم ١٥٪ على كل الموقع"},
    p:{fr:"Avec le code BLACK15 dès 25 € d'achat, jusqu'au lundi 1er décembre inclus. Livraison offerte dès 30 €.", en:"With code BLACK15 on orders from €25, until Monday 1 December. Free delivery from €30.", ar:"بكود BLACK15 للطلبات من 25 €، لآخر يوم الإثنين 1/12. والتوصيل مجاني من 30 €."},
    pick: p => p.star || p.price >= 14},
  {id:"noel", from:"12-02", to:"12-25", emoji:"🎄", xmas:true,
    eyebrow:{fr:"Noël", en:"Christmas", ar:"عيد الميلاد"}, h:{fr:"Idées cadeaux de Noël", en:"Christmas gift ideas", ar:"أفكار هدايا للعيد"},
    p:{fr:"Des cadeaux utiles et douillets, à petits prix, livrés partout en France.", en:"Useful, cosy gifts at small prices, delivered all over France.", ar:"هدايا مفيدة ودافية بأسعار صغيرة، منوصلها لكل فرنسا."}, pick: p => true},
  {id:"hiver", from:"12-26", to:"12-31", emoji:"❄️",
    eyebrow:{fr:"Hiver", en:"Winter", ar:"الشتوية"}, h:{fr:"Bien au chaud cet hiver", en:"Stay warm this winter", ar:"خليك دافي هالشتوية"},
    p:{fr:"Couvertures épaisses, plaids et couettes pour les nuits froides.", en:"Thick blankets, throws and duvets for cold nights.", ar:"بطانيات سميكة، شالات ولحف لليالي البرد."}, pick: p => p.cat==="chambre" && /couv|plaid|couette/i.test(p.id)},
  {id:"blanc", from:"01-02", to:"01-31", emoji:"🤍",
    eyebrow:{fr:"Le mois du blanc", en:"White sale month", ar:"شهر الأبيض"}, h:{fr:"Janvier, le mois du blanc", en:"January, the month of linen", ar:"كانون التاني: شهر المفروشات"},
    p:{fr:"Le moment de renouveler draps, serviettes et linge de table pour toute l'année.", en:"The time to renew sheets, towels and table linen for the whole year.", ar:"أحسن وقت تجدد فيه الشراشف والمناشف ومفارش السفرة لكل السنة."}, pick: p => ["chambre","bain"].includes(p.cat)},
  {id:"ramadan", from:"2027-02-01", to:"2027-03-11", emoji:"🌙",
    eyebrow:{fr:"Ramadan & Aïd", en:"Ramadan & Eid", ar:"رمضان والعيد"}, h:{fr:"Préparez la maison pour le Ramadan et l'Aïd", en:"Get your home ready for Ramadan and Eid", ar:"جهّز البيت لرمضان والعيد"},
    p:{fr:"Nappes pour les grandes tablées, tapis de prière, linge neuf pour recevoir.", en:"Tablecloths for big family meals, prayer rugs, fresh linen for guests.", ar:"مفارش للسفرة الكبيرة، سجّادات صلاة، ومفروشات جديدة للضيوف."}, pick: p => p.cat==="table" || /priere/.test(p.id) || p.cat==="chambre"},
  {id:"valentin", from:"02-01", to:"02-14", emoji:"❤️",
    eyebrow:{fr:"Saint-Valentin", en:"Valentine's Day", ar:"عيد الحب"}, h:{fr:"Une chambre cocooning pour la Saint-Valentin", en:"A cosy bedroom for Valentine's Day", ar:"غرفة نوم دافية لعيد الحب"},
    p:{fr:"Parures douces et couvertures moelleuses pour se faire plaisir à deux.", en:"Soft bed linen and cosy blankets to treat yourselves.", ar:"أطقم ناعمة وبطانيات دافية لإلكن التنين."}, pick: p => p.cat==="chambre"},
  {id:"printemps", from:"03-12", to:"04-30", emoji:"🌷",
    eyebrow:{fr:"Printemps", en:"Spring", ar:"الربيع"}, h:{fr:"Grand ménage de printemps", en:"Spring refresh", ar:"تنظيفة الربيع"},
    p:{fr:"Rideaux, voilages et nappes pour une maison plus lumineuse.", en:"Curtains, voiles and tablecloths for a brighter home.", ar:"ستائر وبرادي ومفارش لبيت أفتح."}, pick: p => ["rideaux","table"].includes(p.cat)},
  {id:"meres", from:"05-01", to:"05-30", emoji:"💐",
    eyebrow:{fr:"Fête des mères", en:"Mother's Day", ar:"عيد الأم"}, h:{fr:"Fête des mères : faites-lui plaisir", en:"Mother's Day gifts", ar:"عيد الأم: فرّحها"},
    p:{fr:"Parures, draps de bain et couvertures : des cadeaux qu'elle utilisera tous les jours.", en:"Bed sets, bath sheets and blankets: gifts she'll use every day.", ar:"أطقم، مناشف حمّام وبطانيات: هدايا بتستعملها كل يوم."}, pick: p => p.star || p.cat==="bain"},
  {id:"ete", from:"06-01", to:"08-14", emoji:"☀️",
    eyebrow:{fr:"Été", en:"Summer", ar:"الصيف"}, h:{fr:"L'été au frais", en:"Cool summer", ar:"صيف مرتاح"},
    p:{fr:"Draps de bain pour la plage, draps légers en coton pour les nuits chaudes.", en:"Bath sheets for the beach, light cotton sheets for warm nights.", ar:"مناشف للبحر وشراشف قطن خفيفة لليالي الشوب."}, pick: p => ["bain","chambre"].includes(p.cat) && !/couverture|sherpa/.test(p.id)},
  {id:"rentree", from:"08-15", to:"09-30", emoji:"🎒",
    eyebrow:{fr:"Rentrée", en:"Back to school", ar:"رجعة المدارس"}, h:{fr:"Rentrée étudiante : équipez la chambre", en:"Student move-in essentials", ar:"رجعة الجامعة: جهّز غرفتك"},
    p:{fr:"Drap housse, parure, serviettes, torchons : l'essentiel pour un studio à petit prix.", en:"Fitted sheet, bed set, towels, tea towels: studio essentials at small prices.", ar:"شرشف، طقم، مناشف ومناشف مطبخ: كل شي بيلزم لستوديو بسعر صغير."}, pick: p => p.price <= 25},
  {id:"automne", from:"10-01", to:"11-19", emoji:"🍂",
    eyebrow:{fr:"Automne", en:"Autumn", ar:"الخريف"}, h:{fr:"Cocooning d'automne", en:"Autumn cocooning", ar:"دفا الخريف"},
    p:{fr:"Couvertures épaisses et parures chaudes pour les premières soirées fraîches.", en:"Thick blankets and warm bed sets for the first chilly evenings.", ar:"بطانيات سميكة وأطقم دافية لأول ليالي البرد."}, pick: p => p.cat==="chambre"}
];
function activeSeason(){
  const mode = (S.season && S.season.mode) || "auto";
  if(mode === "off") return null;
  if(mode !== "auto") return SEASONS.find(x => x.id === mode) || null;
  const d = new Date(), y = d.getFullYear(), ymd = d.toISOString().slice(0,10);
  const inR = x => { const f = x.from.length > 5 ? x.from : y + "-" + x.from, tt = x.to.length > 5 ? x.to : y + "-" + x.to; return ymd >= f && ymd <= tt; };
  return SEASONS.find(x => x.from.length > 5 && inR(x)) || SEASONS.find(inR) || null;
}
const SEASON = activeSeason();
let SEASON_SHOWN = [];
const SL = o => o[lang] || o.fr;
function seasonBlock(){
  if(!SEASON) return "";
  if(SEASON.xmas) return xmasBlock();
  const list = uniq(P.filter(SEASON.pick)).sort((a,b)=>(b.star?1:0)-(a.star?1:0)).slice(0,4);
  SEASON_SHOWN = SEASON.xmas ? [] : list.map(p=>p.id);
  return `<section class="sec season ${SEASON.dark?"dark":""}"><div class="wrap">
    <div class="sec-head"><div><div class="eyebrow">${SEASON.emoji} ${SL(SEASON.eyebrow)}</div><h2 class="h-sec">${SL(SEASON.h)}</h2><p class="lede" style="margin:8px 0 0">${SL(SEASON.p)}</p></div><a href="#saison">${t("see_all")}</a></div>
    ${SEASON.code?`<p class="scode">${lang==="ar"?"الكود":lang==="en"?"Code":"Code"} <b style="user-select:all">${SEASON.code}</b></p>`:""}
    ${grid(list)}
  </div></section>`;
}
const XMAS = [["x10", p => p.price < 10], ["x25", p => p.price >= 10 && p.price <= 25], ["x35", p => /^couverture/.test(p.id)]];
function xmasBlock(){
  const tiles = XMAS.map(([k,f]) => { const l = uniq(P.filter(f)); const pk = l.find(p=>p.star) || l[0]; return pk ? `<a class="xt" href="#cadeaux"><img src="${img(v0img(pk))}" alt="" loading="lazy"><span><b>${t(k)}</b><small>${l.length} ${t("items")}</small></span></a>` : ""; }).join("");
  return `<section class="sec xmas"><div class="wrap">
    <div class="sec-head"><div><div class="eyebrow">🎄 ${t("xmas_eyebrow")}</div><h2 class="h-sec">${t("xmas_h")}</h2><p class="lede" style="margin:8px 0 0">${t("xmas_p")}</p></div><a href="#cadeaux">${t("xmas_cta")}</a></div>
    <div class="xtiles">${tiles}</div>
    ${GIFT_FROM?`<p class="xgift">🎁 ${giftPerk()}</p>`:""}
  </div></section>`;
}
function seoBlock(){
  return `<section class="sec seo" style="padding-top:0"><div class="wrap"><details><summary><h2>${t("seo_h")}</h2></summary>
    <p><b>Dar Lin Maison</b> est une boutique de <b>linge de maison pas cher</b> née sur le marché d'Amiens Nord. Nous sélectionnons chaque semaine des articles neufs de marques reconnues, vendus dans leur emballage d'origine, et nous les expédions <b>partout en France en point relais</b>.</p>
    <p><b>Linge de lit :</b> parures de draps 2 places et King size, draps housse 140×190, 160×200 et 180×200 avec bonnet de 25 cm, couvre-lits et <b>couvertures polaires</b> bien chaudes pour l'hiver.</p>
    <p><b>Linge de bain :</b> serviettes de toilette 50×90 et draps de bain en coton, doux et absorbants, dans de nombreuses couleurs.</p>
    <p><b>Linge de table et cuisine :</b> nappes rectangulaires et rondes, nappes enduites faciles à nettoyer, torchons en coton et lavettes microfibre.</p>
    <p><b>Rideaux et voilages :</b> rideaux jacquard occultants et voilages légers pour habiller vos fenêtres à petit prix.</p>
    <p>Paiement sécurisé par carte bancaire, Apple Pay ou Google Pay, retour ou échange sous 14 jours et service client par e-mail. ${FREE_SHIP ? "Livraison offerte partout en France en point relais." : `Livraison en point relais partout en France, offerte dès ${eur(C.relayFreeFrom)}.`}</p>
  </details></div></section>`;
}
function marketBlock(){
  return `<div class="market">
    <div><div class="eyebrow">${t("mk_eyebrow")}</div><h2 class="h-sec" style="margin:10px 0 14px">${t("mk_h")}</h2><p class="lede">${T3("Retrouvez le stand Dar Lin Maison chaque dimanche matin pour voir et toucher nos articles.","Visit the Dar Lin Maison stall every Sunday morning to see and feel our products.","زورونا عبسطة دار لين ميزون كل يوم أحد الصبح لتشوفوا البضاعة وتلمسوها.")}</p></div>
    <div class="market-card">
      <div class="day">${t("mk_day")}</div>
      <h3 style="margin-top:6px">${t("mk_h")}</h3>
      <p>Amiens Nord · Le Colvert<br>80080 Amiens</p>
      <a class="btn" style="background:#F4ECE1; color:#6B4226; border-color:#F4ECE1; margin-top:8px" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent("Marché Le Colvert, Amiens Nord")}" target="_blank" rel="noopener">${t("mk_map")}</a>
    </div></div>`;
}
function listing(id){
  let title, desc = "", list;
  if(id==="saison" && SEASON && !SEASON.xmas){ const l = P.filter(SEASON.pick).sort((a,b)=>(b.star?1:0)-(a.star?1:0)); return `<div class="wrap"><div class="page-head"><div class="eyebrow">${SEASON.emoji} ${SL(SEASON.eyebrow)}</div><h1>${SL(SEASON.h)}</h1><p class="lede">${SL(SEASON.p)}</p>${SEASON.code?`<p class="scode">Code <b style="user-select:all">${SEASON.code}</b></p>`:""}</div>${grid(l)}</div>`; }
  if(id==="saison") id = "cadeaux";
  if(id==="cadeaux"){ return `<div class="wrap"><div class="page-head"><div class="eyebrow">🎄 ${t("xmas_eyebrow")}</div><h1>${t("xmas_title")}</h1><p class="lede">${t("xmas_p")}</p>${GIFT_FROM?`<p class="xgift">🎁 ${giftPerk()}</p>`:""}</div>
    ${XMAS.slice().reverse().map(([k,f]) => { const l = P.filter(f).sort((a,b)=>(b.star?1:0)-(a.star?1:0)); return l.length ? `<section class="sec" style="padding-top:8px"><div class="sec-head"><h2 class="h-sec">${t(k)}</h2></div>${grid(l)}</section>` : ""; }).join("")}</div>`; }
  if(id==="best"){ title = T3("Nos best-sellers","Best sellers","الأكثر مبيعاً"); list = P.filter(p=>p.star); }
  else if(id==="affaires"){ title = t("nav_affaires"); desc = t("affaires_p"); list = P.filter(p=>p.price<=5); }
  else if(id==="tout"){ title = t("all_products"); list = P.slice(); }
  else { const c = CATS.find(c=>c.id===id); title = L(c); list = P.filter(p=>p.cat===id); }
  const sort = store.get("dl_sort", "pop");
  if(sort==="up") list.sort((a,b)=>a.price-b.price);
  if(sort==="down") list.sort((a,b)=>b.price-a.price);
  if(sort==="pop") list.sort((a,b)=>(b.star?1:0)-(a.star?1:0));
  if(sort==="new"){ const ix = new Map(P.map((p,i)=>[p.id,i])); list.sort((a,b)=>ix.get(b.id)-ix.get(a.id)); }
  if(sort==="az") list.sort((a,b)=>L(a).name.localeCompare(L(b).name,"fr"));
  if(sort==="za") list.sort((a,b)=>L(b).name.localeCompare(L(a).name,"fr"));
  const inStock = store.get("dl_instock", false); if(inStock) list = list.filter(p=>p.stock!==0);
  return `<div class="wrap">
    ${typeof CATBAN!=="undefined" && CATBAN[id] ? `<div class="sy-colban" style="--b:url('${CATBAN[id]}')"><div><div class="eyebrow">Dar Lin Maison</div><h1>${esc(title)}</h1>${desc?`<p>${desc}</p>`:""}</div></div>` : `<div class="page-head"><div class="eyebrow">Dar Lin Maison</div><h1>${esc(title)}</h1>${desc?`<p class="lede">${desc}</p>`:""}</div>`}
    <div class="toolbar">
      <div class="chips"><a class="chip" href="#tout" ${id==="tout"?'aria-current="page"':""}>${t("all")}</a>${CATS.map(c=>`<a class="chip" href="#${c.id}" ${id===c.id?'aria-current="page"':""}>${L(c)}</a>`).join("")}<a class="chip" href="#affaires" ${id==="affaires"?'aria-current="page"':""}>${t("nav_affaires")}</a></div>
      <label><span class="sr">${t("sort")}</span><select id="sortSel">
        <option value="pop" ${sort==="pop"?"selected":""}>${t("sort_pop")}</option>
        <option value="up" ${sort==="up"?"selected":""}>${t("sort_up")}</option>
        <option value="down" ${sort==="down"?"selected":""}>${t("sort_down")}</option>
        <option value="new" ${sort==="new"?"selected":""}>${T3("Nouveautés","Newest","الأجدد")}</option>
        <option value="az" ${sort==="az"?"selected":""}>${T3("Alphabétique, A-Z","Alphabetical, A-Z","أبجدي، أ-ي")}</option>
        <option value="za" ${sort==="za"?"selected":""}>${T3("Alphabétique, Z-A","Alphabetical, Z-A","أبجدي، ي-أ")}</option></select></label>
    </div>
    <div class="lbar"><label class="lstock"><input type="checkbox" id="inStock" ${inStock?"checked":""}> ${T3("En stock uniquement","In stock only","المتوفر بس")}</label><span>${T3(`${uniq(list).length} produits`,`${uniq(list).length} products`,`${uniq(list).length} منتج`)}</span></div>
    ${grid(list)}
  </div>`;
}
function product(id){
  const p = byId(id); if(!p) return null;
  const v = p.variants[0];
  const imgs = pImgs(p);
  const cat = CATS.find(c=>c.id===p.cat) || {id:"tout"};
  const pts = String(L(p).short||"").split("·").map(x=>x.trim()).filter(Boolean);
  const rv = revFor(p.id), shopRv = REV;
  const faq = faqList();
  const sl = saleOf(p);
  const packs = (PROMOS||[]).filter(x => x.active !== false && x.type==="pack" && (x.products||[]).includes(p.id) && x.qty > 1 && x.price != null);
  const maxQ = p.stock==null ? 3 : Math.min(3, Math.max(1, p.stock));
  const opts = [1,2,3].filter(q => q<=maxQ).map(q => { const pk = packs.find(x=>x.qty===q); const full = pc(p)*q; const r = E.compute([{id:p.id, v:0, q}], {products:P, promos:PROMOS, settings:S}, {mode:"relay"}); const price = r.net; const was = price < full ? full : (sl ? sl.was*q : 0); const pct = Math.round((1 - price/full)*100); return {q, price, was, pk, pct, save: full - price}; });
  const grp = p.group && GROUP(p.group).length>1 ? GROUP(p.group) : null;
  const tg = together(p);
  const xs = uniq(P.filter(x => x.id!==p.id && x.stock!==0 && x.active!==false && (!p.group || x.group!==p.group) && x.cat!==p.cat)).sort((a,b)=>(b.star?1:0)-(a.star?1:0) || a.price-b.price).filter(x=>!tg || x.id!==tg.id).slice(0,2);
  const nm = esc(L(p).name);
  const offH = SEASON ? `${esc(SL(SEASON.eyebrow)).toUpperCase()} | ${T3("LIVRAISON OFFERTE","FREE DELIVERY","توصيل مجاني")}` : T3("LIVRAISON OFFERTE PARTOUT EN FRANCE","FREE DELIVERY ALL OVER FRANCE","توصيل مجاني لكل فرنسا");
  const selBox = `<div class="sy-sel" id="sySel">
      ${grp||p.variants.length>1?`<div class="sy-sel-l">${[grp?t("size"):"", p.variants.length>1?t("colour"):""].filter(Boolean).join(", ")}</div>`:""}
      <div class="sy-sel-r">${p.variants.length>1||grp?`<img id="selImg" src="${img(v.img)}" alt="">`:""}
        ${grp?`<label class="sr" for="szSel">${t("size")}</label><select id="szSel">${grp.map(x=>`<option value="${x.id}"${x.id===p.id?" selected":""}>${esc(x.size||L(x).name)}</option>`).join("")}</select>`:""}
        ${p.variants.length>1?`<label class="sr" for="vSel">${t("colour")}</label><select id="vSel">${p.variants.map((x,i)=>`<option value="${i}">${esc(L(x))}</option>`).join("")}</select>`:""}</div>
      ${tg?`<label class="sy-up"><input type="checkbox" id="upChk" data-id="${tg.id}"><img src="${img(v0img(tg))}" alt=""><span>+1 ${esc(L(tg).name)}</span><em>${eur(pc(tg))}</em></label>`:""}
    </div>`;
  return `<div class="wrap sy-pwrap">
    <div class="spp" data-id="${p.id}">
      <div class="sy-gal">
        ${imgs.length>1?`<div class="sy-thumbs">${imgs.map((n,i)=>`<button type="button" data-i="${i}" aria-pressed="${i===0}" aria-label="Photo ${i+1}"><img src="${img(n)}" alt="" loading="lazy"></button>`).join("")}</div>`:""}
        <div class="sy-main"><div class="gal" id="gal">${imgs.map((n,i)=>`<button type="button" class="gs" data-i="${i}" aria-label="${t("zoom")}"><img src="${img(n)}" alt="${nm}" ${i?'loading="lazy"':'fetchpriority="high"'} decoding="async"></button>`).join("")}</div>
          ${imgs.length>1?`<div class="sy-dots">${imgs.map((n,i)=>`<i class="${i===0?"on":""}"></i>`).join("")}</div>`:""}</div>
      </div>
      <div class="sy-info">
        ${rv.length?`<a class="sy-rate" href="#syRv">${starsHTML(avg(rv))} <b>${T3("Noté","Rated","تقييم")} ${avg(rv).toFixed(1).replace(".",",")}/5</b> – ${t("rv_count",{n:rv.length})}</a>`:`<a class="sy-rate" href="#syRv">${starsHTML(VSCORE.r)} <b>${T3("Noté","Rated","تقييم")} ${String(VSCORE.r).replace(".",",")}/5</b> – ${VSCORE.n} ${T3("avis clients","customer reviews","تقييم زبائن")}</a>`}
        <div class="sy-kick">${esc(p.brand || L(cat))}</div>
        <h1>${nm}</h1>
        <p class="sy-hp">${priceHTML(p)}<small>${shipFor(pc(p))===0 ? T3("Livraison offerte","Free delivery","توصيل مجاني") : T3(`Livraison offerte dès ${eur(C.relayFreeFrom)}`,`Free delivery from ${eur(C.relayFreeFrom)}`,`توصيل مجاني من ${eur(C.relayFreeFrom)}`)} · ${T3("Retour 14 jours","14-day returns","إرجاع ١٤ يوم")}</small></p>
        ${pts.length?`<ul class="sy-pts">${pts.map(x=>`<li>${esc(x)}</li>`).join("")}</ul>`:""}
        <div class="sy-stories">${(() => { const V = (p.videos||[]).filter(v=>v&&v.src).slice(0,4);
          const nav = [[imgs[0], T3("Le produit","The product","المنتج"), "syDesc"], [(grp?v0img(grp[grp.length-1]):imgs[1])||imgs[0], grp?T3("Quelle taille ?","Which size?","أي قياس؟"):T3("Les couleurs","Colours","الألوان"), (grp||p.variants.length>1)?"syFit":"syDesc"], [AMB.sofa, T3("Avis clients","Reviews","آراء الزبائن"), "syRv"], [ambFor(p), "FAQ", "syFaq"]];
          return V.map((v,i)=>`<a href="#" data-story="${i}" class="sy-sv"><span><video src="${esc(v.src)}#t=0.5" ${v.poster?`poster="${esc(v.poster)}"`:""} muted playsinline preload="metadata"></video><i class="sy-play" aria-hidden="true"></i></span><small>${esc(SL(v.label||{fr:"Vidéo"}))}</small></a>`).join("")
            + nav.slice(0, Math.max(0, 4-V.length)).map(([im,l,id])=>`<a href="#${id}" data-go="${id}"><span><img src="${img(im)}" alt="" loading="lazy"></span><small>${l}</small></a>`).join(""); })()}</div>
        <div class="sy-offh"><span>${offH}</span></div>
        <div class="sy-opts" role="radiogroup" aria-label="${t("qty")}">${opts.map((o,k)=>`<div class="sy-opt${k===0?" on":""}" data-q="${o.q}" role="radio" aria-checked="${k===0}" tabindex="0">
          ${o.pk?`<u>${esc(LBL(o.pk,"label"))}</u>`:o.q===2&&o.save>0?`<u>${T3("Pack Duo","Duo pack","عرض قطعتين")}</u>`:o.q===3&&o.save>0?`<u>${T3("Pack Famille","Family pack","عرض العيلة")}</u>`:""}
          <div class="sy-opt-top"><i></i><div><b>${o.q}x ${nm}</b><small>${(() => { const fs = shipFor(o.price) === 0; const dl = fs ? T3("livraison offerte","free delivery","توصيل مجاني") : T3(`livraison ${eur(C.relayFee)}`,`delivery ${eur(C.relayFee)}`,`توصيل ${eur(C.relayFee)}`);
            return o.q===1 ? (fs ? T3("Livraison rapide offerte","Fast free delivery","توصيل سريع مجاني") : T3(`Livraison offerte dès ${eur(C.relayFreeFrom)}`,`Free delivery from ${eur(C.relayFreeFrom)}`,`توصيل مجاني من ${eur(C.relayFreeFrom)}`)) : o.save>0 ? T3(`Économisez ${eur(o.save)} (−${o.pct} %) · ${dl}`,`Save ${eur(o.save)} (−${o.pct}%) · ${dl}`,`وفّر ${eur(o.save)} (−${o.pct}٪) · ${dl}`) : dl.charAt(0).toUpperCase()+dl.slice(1); })()}</small></div><div class="sy-opt-p"><b>${eur(o.price)}</b>${o.was?`<s>${eur(o.was)}</s>`:""}</div></div>
          ${k===0?selBox:""}</div>`).join("")}</div>
        <button class="sy-add" type="button" id="addBtn">${t("add")}</button>
        <button class="sy-buy" type="button" id="buyNow">${t("buy_now")}</button>
        <p class="sy-eta">${shipETA()}</p>${TRUST()}
        ${p.stock!=null && p.stock<=3 ? `<p class="sy-stock">${p.stock>0?t("low",{n:p.stock}):t("soldout")}</p>`:""}
        <p class="sy-guar"><a href="#retours">${T3("14 jours pour changer d'avis — Satisfait ou remboursé","14 days to change your mind — satisfied or refunded","١٤ يوم لتغيّر رأيك — راضي أو منرجّعلك مصاريك")}</a></p>
        <div class="sy-pay">${PAYICONS}</div>
        ${SEASON?`<div class="sy-season"><b>${esc(SL(SEASON.h))}</b><small>${esc(SL(SEASON.p))}</small></div>`:""}
        <div class="sy-desc" id="syDesc"><h3>${nm}${p.brand?` — ${esc(p.brand)}`:""}</h3><p>${esc(L(p).desc)}</p>
          ${(p.specs||[]).length?`<ul class="sy-dl">${p.specs.slice(0,5).map(x=>`<li>${I.check}<div><b>${esc(specLabel(x.label))}</b><span>${esc(x.value)}</span></div></li>`).join("")}</ul>`:pts.length?`<ul>${pts.map(x=>`<li>${I.check}<b>${esc(x)}</b></li>`).join("")}</ul>`:""}
          ${GIFT_FROM?`<p>🎁 ${giftPerk()}.</p>`:""}</div>
        ${(() => { const r = rv[0] ? {t:rv[0].text, n:rv[0].name, s:T3("Client vérifié","Verified customer","زبون موثّق")} : VINTED_REV.length ? {t:VINTED_REV[0][1], n:VINTED_REV[0][0]+"•••", s:T3("Achat vérifié","Verified purchase","شراء موثّق")} : null; return r ? `<figure class="sy-quote"><span class="sy-qav">${esc(String(r.n).slice(0,1).toUpperCase())}</span><div><div class="rstars">★★★★★</div><blockquote>“${esc(r.t)}”</blockquote><figcaption>${esc(r.n)}, ${r.s}</figcaption></div></figure>` : ""; })()}
        <div class="sy-acc">
          ${(p.specs||[]).length||p.brand?`<details id="syMat"><summary>${T3("Matériaux & dimensions","Materials & dimensions","الخامة والقياسات")}</summary><table class="specs"><tbody>
            ${p.brand?`<tr><th scope="row">${t("brand")}</th><td>${esc(p.brand)}</td></tr>`:""}
            ${(p.specs||[]).map(x=>`<tr><th scope="row">${esc(specLabel(x.label))}</th><td dir="ltr">${esc(x.value)}</td></tr>`).join("")}</tbody></table></details>`:""}
          <details><summary>${T3("Instructions de lavage","Care instructions","طريقة الغسيل")}</summary><ul>${(CARE[lang][p.cat]||[]).map(x=>`<li>${esc(x)}</li>`).join("")}</ul></details>
          ${p.cat==="chambre"?`<details><summary>${t("size_h")}</summary><table class="specs">${SIZES[lang]}</table></details>`:""}
          <details><summary>${T3("Livraison & retours","Delivery & returns","التوصيل والإرجاع")}</summary><p>${FREE_SHIP ? t("acc_ship_t") : T3(`Point relais Mondial Relay ${eur(C.relayFee)}, offert dès ${eur(C.relayFreeFrom)} (3 à 5 jours ouvrés), ou Colissimo à domicile. Vous avez 14 jours après réception pour retourner un article neuf, non lavé, dans son emballage.`,`Mondial Relay pickup point ${eur(C.relayFee)}, free from ${eur(C.relayFreeFrom)} (3 to 5 working days), or Colissimo to your door. You have 14 days after delivery to return an unused, unwashed item in its packaging.`,`نقطة استلام Mondial Relay بـ${eur(C.relayFee)}، مجاني من ${eur(C.relayFreeFrom)} (٣ لـ ٥ أيام عمل)، أو Colissimo للبيت. عندك ١٤ يوم بعد الاستلام لترجّع القطعة جديدة وما انغسلت وبكيسها.`)}</p></details>
          <details><summary>${T3("Garantie 14 jours","14-day guarantee","ضمان ١٤ يوم")}</summary><p>${T3("Vous avez 14 jours après réception pour changer d'avis : échange ou remboursement, sans justification.","You have 14 days after delivery to change your mind: exchange or refund, no questions asked.","عندك ١٤ يوم بعد الاستلام لتغيّر رأيك: تبديل أو استرجاع بدون ما تبرّر.")} <a href="#retours">${T3("Voir la politique de retour","See the returns policy","شوف سياسة الإرجاع")}</a></p></details>
          <details><summary>${T3("Paiement sécurisé","Secure payment","دفع آمن")}</summary><p>${t("pay_list")}</p><p class="note">${t("pay_after")}</p></details>
        </div>
        ${xs.length?`<div class="sy-xs"><h3>${T3("Complétez votre linge de maison !","Complete your home linen!","كمّل طقمك!")}</h3>${xs.map(x=>`<div class="sy-xs-i"><a href="#p-${x.id}"><img src="${img(v0img(x))}" alt="" loading="lazy"></a><div><a href="#p-${x.id}">${esc(L(x).name)}</a>${priceHTML(x)}</div><button type="button" class="sy-xs-b" data-qa="${x.id}">${x.variants.length>1||(x.group&&GROUP(x.group).length>1)?T3("Choisir","Choose","اختار"):T3("+ Ajouter","+ Add","+ زيد")}</button></div>`).join("")}</div>`:""}
      </div>
    </div>
  </div>
  ${(() => { const L2 = grp ? grp.map(x=>({im:v0img(x), l:esc(x.size||L(x).name), sub:eur(pc(x)), href:"#p-"+x.id})) : p.variants.length>1 ? p.variants.map((x,k)=>({im:x.img, l:esc(L(x)), sub:"", v:k})) : [];
    return L2.length<2 ? "" : `<section class="sy-sec sy-fit" id="syFit"><div class="wrap"><h2>${grp?T3(`Quelle que soit la taille de votre lit…`,`Whatever the size of your bed…`,`مهما كان قياس تختك…`):T3("Une couleur pour chaque intérieur…","A colour for every home…","لون لكل بيت…")}<span>${grp?T3(`${esc(L(p).name.split("«")[0].trim())} existe en ${L2.length} tailles`,`available in ${L2.length} sizes`,`موجود بـ${L2.length} قياسات`):T3(`${L2.length} coloris disponibles`,`${L2.length} colours available`,`${L2.length} ألوان متوفرة`)}</span></h2>
      <div class="sy-fit-g">${L2.map(x=>`<a ${x.href?`href="${x.href}"`:`href="#" data-pickv="${x.v}"`}><span><img src="${img(x.im)}" alt="" loading="lazy"></span><b>${x.l}</b>${x.sub?`<small>${x.sub}</small>`:""}</a>`).join("")}</div></div></section>`; })()}
  <section class="sy-sec sy-why"><div class="wrap"><h2>${T3("Un intérieur douillet commence par un beau linge","A cosy home starts with beautiful linen","البيت الدافي بيبلّش ببياضات حلوة")}</h2>
    ${String(L(p).desc).split(/(?<=[.!?])\s+/).filter(Boolean).map((x,k,a)=>`<p>${k===a.length-1?`<b>${esc(x)}</b>`:esc(x)}</p>`).join("")}
    <div class="sy-why-img"><img src="${ambFor(p)}" alt="" loading="lazy"></div></div></section>
  ${syBrands()}
  <section class="sy-sec sy-cmp-s"><div class="wrap sy-cmp-w">
    <div class="sy-cmp-t"><h2>${T3("Dar Lin Maison : du linge de marque, sans compromis","Dar Lin Maison: brand-name linen, no compromise","دار لين ميزون: بياضات ماركات بدون تنازلات")}</h2>
      <p>${T3("Nous sélectionnons du linge de maison de grandes marques, neuf et dans son emballage d'origine, et nous le proposons à petits prix.","We select brand-name home linen, brand new in its original packaging, at small prices.","منختار بياضات بيت من ماركات معروفة، جديدة وبغلافها الأصلي، وبأسعار صغيرة.")}</p>
      <p>${FREE_SHIP ? T3("Livraison offerte partout en France, une lavette offerte avec chaque commande et 14 jours pour changer d'avis.","Free delivery all over France, a free cloth with every order and 14 days to change your mind.","توصيل مجاني لكل فرنسا، ممسحة هدية مع كل طلب و١٤ يوم لتغيّر رأيك.") : T3(`Livraison offerte dès ${eur(C.relayFreeFrom)}, une lavette offerte avec chaque commande et 14 jours pour changer d'avis.`,`Free delivery from ${eur(C.relayFreeFrom)}, a free cloth with every order and 14 days to change your mind.`,`توصيل مجاني من ${eur(C.relayFreeFrom)}، ممسحة هدية مع كل طلب و١٤ يوم لتغيّر رأيك.`)}</p>
      <p><b>${T3("Un beau linge, sans payer le prix fort.","Beautiful linen, without paying top price.","بياضات حلوة بدون ما تدفع كتير.")}</b></p></div>
    <div class="sy-cmp"><div class="a"><h3>Dar Lin<br>Maison</h3><img src="${img(imgs[0])}" alt="" loading="lazy"><ul>
        <li>${T3("Linge neuf de grandes marques, sous emballage d'origine","Brand-new, brand-name linen in original packaging","بياضات جديدة من ماركات معروفة بغلافها")}</li><li>${FREE_SHIP ? T3("Livraison offerte partout en France","Free delivery all over France","توصيل مجاني لكل فرنسا") : T3(`Livraison offerte dès ${eur(C.relayFreeFrom)}`,`Free delivery from ${eur(C.relayFreeFrom)}`,`توصيل مجاني من ${eur(C.relayFreeFrom)}`)}</li><li>${T3("14 jours pour changer d'avis","14 days to change your mind","١٤ يوم لتغيّر رأيك")}</li><li>${T3("Remise dès 2 articles identiques","Discount from 2 identical items","خصم من قطعتين")}</li></ul></div>
      <div class="b"><h3>${T3("Ailleurs, souvent","Elsewhere, often","بمحلات تانية، غالباً")}</h3><div class="sy-cmp-ph">?</div><ul>
        <li>${T3("Prix de marque élevés","High brand prices","أسعار الماركات غالية")}</li><li>${T3("Frais de livraison en plus","Extra delivery fees","رسوم توصيل زيادة")}</li><li>${T3("Retours payants ou compliqués","Paid or complicated returns","إرجاع مدفوع أو معقّد")}</li><li>${T3("Pas de remise sur les lots","No bundle discount","ما في خصم عالكمية")}</li></ul></div></div>
  </div></section>
  <section class="sy-banner" style="--bimg:url('${AMB.banner}')"><span>DAR LIN MAISON</span></section>
  ${(() => { const K = [["q",T3("Qualité","Quality","الجودة"),/qualit|beau|parfait|impeccable|beautiful/i],["l",T3("Livraison","Delivery","التوصيل"),/livraison|envoi|rapide/i],["c",T3("Conformité","As described","مطابق للوصف"),/conforme|description/i]];
    const R = rv.map(r=>({t:r.text,n:r.name,s:T3("Client vérifié","Verified customer","زبون موثّق")})).concat(VINTED_REV.map(([u,x])=>({t:x,n:u+"•••",s:T3("Achat vérifié","Verified purchase","شراء موثّق")})));
    const cards = R.map(r=>{ const k = K.find(k=>k[2].test(r.t)) || K[0]; return `<figure class="sy-tr" data-k="${k[0]}"><div class="rstars">★★★★★</div><b>${k[1]}</b><blockquote>“${esc(r.t)}”</blockquote><figcaption><span class="sy-qav">${esc(String(r.n).slice(0,1).toUpperCase())}</span><span>${esc(r.n)}<small>✓ ${r.s}</small></span></figcaption></figure>`; });
    return R.length<3 ? "" : `<section class="sy-sec sy-trs"><div class="wrap"><h2>${T3("Ils ont acheté chez nous… et ils en parlent !","They bought from us… and they say it!","اشتروا منّا… وهاد رأيهن!")}</h2>
      <div class="sy-tr-tabs">${K.map((k,i)=>`<button type="button" data-trk="${k[0]}" aria-pressed="${i===0}">${k[1]}</button>`).join("")}</div>
      <div class="sy-tr-g">${cards.join("")}</div></div></section>`; })()}
  ${syStats()}
  ${faq.length?`<section class="sy-sec sy-faq" id="syFaq"><div class="wrap"><h2>FAQ</h2><div class="sy-faq-box">${faq.map(([q,a])=>`<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("")}</div></div></section>`:""}
  <section class="sy-sec sy-feats"><div class="wrap">${homeFeats().slice(1).map((o,i)=>syFeat(o,i+1)).join("")}</div></section>
  ${bestRail(T3("Découvrez nos best-sellers","Discover our best sellers","اكتشف الأكثر مبيعاً"))}
  <section class="sy-sec sy-rv" id="syRv"><div class="wrap">
    <div class="sy-rv-top"><div class="sy-rv-sum">${(() => { const all = rv.concat(shopRv, SHOP_REV); return `${starsHTML(avg(all),"big")} <span>${all.length} ${T3("avis","reviews","تقييم")}</span>`; })()}</div><button type="button" class="sy-rv-w" data-rvform="${p.id}">${t("rv_write")}</button></div>
    <div class="sy-rv-tabs" role="tablist"><button type="button" role="tab" data-tab="p" aria-selected="true">${T3("Avis sur le produit","Product reviews","تقييمات المنتج")} <i>${rv.length}</i></button><button type="button" role="tab" data-tab="s" aria-selected="false">${T3("Avis sur la boutique","Shop reviews","تقييمات المحل")} <i>${shopRv.length+SHOP_REV.length}</i></button></div>
    <div class="sy-rv-list" data-list="p">${rv.length?rv.map(syRev).join(""):`<p class="sy-rv-none">${t("rv_none")}</p>`}</div>
    <div class="sy-rv-list" data-list="s" hidden>${shopRv.map(syRev).join("")}${SHOP_REV.map(r=>syRev({name:r.name+"•••", text:r.text, rating:r.rating, date:r.date})).join("")}</div>
    <p class="sy-rv-legal">${T3("Avis publiés sans tri, négatifs compris, par des clients ayant acheté chez nous (site et ventes en ligne). Aucune contrepartie n’est accordée en échange d’un avis.","Reviews are published unfiltered, negative ones included, by customers who bought from us (website and online sales). No reward is given for a review.","التقييمات منشورة بدون فرز، حتى السلبية، من زبائن اشتروا منّا (الموقع والبيع أونلاين). ما في أي مقابل للتقييم.")}</p>
    <button type="button" class="sy-rv-more" id="rvMore" hidden>${T3("Voir plus de commentaires","See more reviews","شوف تعليقات أكتر")}</button>
  </div></section>
  <div class="sticky-buy" id="stickyBuy" aria-hidden="true"><div><b>${nm}</b><span>${eur(pc(p))}</span></div><button class="btn" type="button" id="stickyAdd">${t("add")}</button></div>`;
}
function syRev(r){ const p = r.product && byId(r.product);
  return `<article class="sy-rc"><div class="sy-rc-b"><b class="sy-rc-n">${esc(r.name||"")}</b>${r.date?`<small>${esc(new Date(r.date).toLocaleDateString(lang==="en"?"en-GB":"fr-FR", undefined))}</small>`:""}${starsHTML(+r.rating)}<p>${esc(r.text||"")}</p>
    ${p?`<a class="sy-rc-p" href="#p-${p.id}"><img src="${img(v0img(p))}" alt="" loading="lazy"><span>${esc(L(p).name)}</span></a>`:""}</div>
    ${r.photo?`<a class="sy-rc-img" href="${esc(r.photo)}" target="_blank" rel="noopener"><img src="${esc(r.photo)}" alt="" loading="lazy"></a>`:""}</article>`; }
function shipETA(){
  const HOL = ["01-01","05-01","05-08","07-14","08-15","11-01","11-11","12-25"];
  const off = (d, sat) => { const w = d.getDay(), md = String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0"); return w===0 || (sat && w===6) || HOL.includes(md); };
  const add = (d, n, sat) => { d = new Date(d); while(n>0){ d.setDate(d.getDate()+1); if(!off(d, sat)) n--; } return d; };
  const shipD = add(new Date(), 2, true); const a = add(shipD, 3, false), b = add(shipD, 5, false);
  const f = d => d.toLocaleDateString(lang==="en"?"en-GB":"fr-FR", {weekday:"short", day:"2-digit", month:"2-digit"});
  return `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7h11v9H3zM14 10h4l3 3v3h-7z"/><circle cx="7" cy="17.5" r="1.6"/><circle cx="17" cy="17.5" r="1.6"/></svg><span>${T3("Livraison estimée","Estimated delivery","التوصيل المتوقع")} : <b>${f(a)} – ${f(b)}</b><small>${(FREE_SHIP ? T3("Expédié sous 48 h ouvrées · offerte en point relais","Shipped within 48 working hours · free to a pickup point","منبعته خلال ٤٨ ساعة عمل · مجاني لنقطة الاستلام") : T3(`Expédié sous 48 h ouvrées · offerte dès ${eur(C.relayFreeFrom)}`,`Shipped within 48 working hours · free from ${eur(C.relayFreeFrom)}`,`منبعته خلال ٤٨ ساعة عمل · مجاني من ${eur(C.relayFreeFrom)}`))}</small></span>`;
}
const v0img = p => (p.variants[0]||{}).img;
const TOGETHER = { chambre:["bain","table"], bain:["table","chambre"], table:["bain","chambre"], rideaux:["chambre","table"] };
function together(p){
  const cats = TOGETHER[p.cat] || [];
  const pool = P.filter(x => x.id!==p.id && x.stock!==0 && x.active!==false && (x.group ? x.group!==p.group : true));
  for(const c of cats){ const x = pool.filter(y=>y.cat===c).sort((a,b)=>a.price-b.price)[0]; if(x) return x; }
  return pool.sort((a,b)=>a.price-b.price)[0] || null;
}
function bindProduct(){
  const root = $(".spp"); if(!root) return;
  const p = byId(root.dataset.id); let vi = 0, q = 1;
  const gal = $("#gal"), imgsL = pImgs(p);
  const mark = i => { root.querySelectorAll(".sy-thumbs button").forEach(b=>b.setAttribute("aria-pressed", String(+b.dataset.i===i))); root.querySelectorAll(".sy-dots i").forEach((d,k)=>d.classList.toggle("on", k===i)); };
  const go = i => { const el = gal && gal.children[i]; if(!el) return; gal.scrollTo({left: el.offsetLeft - gal.offsetLeft, behavior:"smooth"}); mark(i); };
  if(gal) gal.addEventListener("scroll", () => { const i = Math.round(Math.abs(gal.scrollLeft) / (gal.clientWidth||1)); mark(Math.min(i, imgsL.length-1)); }, {passive:true});
  root.querySelectorAll(".sy-thumbs button").forEach(b => b.onclick = () => go(+b.dataset.i));
  const vs = $("#vSel"); if(vs) vs.onchange = () => { vi = +vs.value; const n = p.variants[vi].img; const si = $("#selImg"); if(si) si.src = img(n); go(Math.max(0, imgsL.indexOf(n))); };
  const ss = $("#szSel"); if(ss) ss.onchange = () => { location.hash = "#p-" + ss.value; };
  const sel = $("#sySel");
  const pick = o => { if(p.stock!=null && +o.dataset.q > p.stock) return; q = +o.dataset.q; root.querySelectorAll(".sy-opt").forEach(x => { const on = x===o; x.classList.toggle("on", on); x.setAttribute("aria-checked", String(on)); }); if(sel && sel.parentElement !== o) o.appendChild(sel); };
  root.querySelectorAll(".sy-opt").forEach(o => { o.onclick = e => { if(e.target.closest("select,input,label.sy-up")) return; pick(o); }; o.onkeydown = e => { if(e.key===" "||e.key==="Enter"){ e.preventDefault(); pick(o); } }; });
  const addAll = silent => { const ok = addToCart(p.id, vi, q, silent); const u = $("#upChk"); if(ok && u && u.checked) addToCart(u.dataset.id, 0, 1, true); return ok; };
  $("#addBtn").onclick = () => addAll(false);
  $("#buyNow").onclick = () => { if(addAll(true)) location.hash = "#commande"; };
  $("#stickyAdd").onclick = () => addAll(false);
  if(p.stock===0){ ["#addBtn","#stickyAdd","#buyNow"].forEach(s=>{ const b=$(s); if(b){ b.disabled=true; b.textContent=t("soldout"); } }); }
  const sb = $("#stickyBuy"), ab = $("#addBtn");
  if("IntersectionObserver" in window){ const io = new IntersectionObserver(([e]) => sb.classList.toggle("show", !e.isIntersecting)); io.observe(ab); }
  root.querySelectorAll(".gs").forEach(b => b.onclick = () => {
    const r = $("#drawerRoot");
    r.innerHTML = `<div class="lightbox" id="lb" role="dialog" aria-modal="true"><button class="icon-btn" type="button" id="lbClose" aria-label="${t("close")}">${I.close}</button><img src="${b.querySelector("img").src}" alt=""></div>`;
    const close = () => { r.innerHTML = ""; }; $("#lb").onclick = close; document.addEventListener("keydown", function k(e){ if(e.key==="Escape"){ close(); document.removeEventListener("keydown", k); } });
  });
  document.querySelectorAll("[data-go]").forEach(a => a.onclick = e => { e.preventDefault(); const t = document.getElementById(a.dataset.go); if(t) t.scrollIntoView({behavior:"smooth", block:"start"}); });
  document.querySelectorAll("[data-story]").forEach(a => a.onclick = e => { e.preventDefault(); const v = (p.videos||[])[+a.dataset.story]; if(!v) return;
    const r = $("#drawerRoot"); r.innerHTML = `<div class="sy-vmodal" id="vmod" role="dialog" aria-modal="true"><div class="sy-vbox"><button type="button" class="sy-vclose" id="vclose" aria-label="${t("close")}">${I.close}</button><video src="${esc(v.src)}" ${v.poster?`poster="${esc(v.poster)}"`:""} playsinline controls autoplay></video></div></div>`;
    const close = () => { r.innerHTML = ""; }; $("#vclose").onclick = close; $("#vmod").onclick = ev => { if(ev.target.id==="vmod") close(); };
    document.addEventListener("keydown", function k(ev){ if(ev.key==="Escape"){ close(); document.removeEventListener("keydown", k); } }); hit("video"); });
  document.querySelectorAll("[data-pickv]").forEach(a => a.onclick = e => { e.preventDefault(); const vsel = $("#vSel"); if(vsel){ vsel.value = a.dataset.pickv; vsel.dispatchEvent(new Event("change")); } root.scrollIntoView({behavior:"smooth"}); });
  { const tabs = [...document.querySelectorAll("[data-trk]")], cards = [...document.querySelectorAll(".sy-tr")];
    const show = k => { tabs.forEach(b=>b.setAttribute("aria-pressed", String(b.dataset.trk===k))); let n = 0; cards.forEach(c => { const on = c.dataset.k===k && n<3; if(on) n++; c.hidden = !on; }); if(!n) cards.forEach((c,i)=>c.hidden = i>=3); };
    tabs.forEach(b => b.onclick = () => show(b.dataset.trk)); if(tabs.length) show(tabs[0].dataset.trk); }
  const ra = document.querySelector(".sy-rate"); if(ra) ra.onclick = e => { e.preventDefault(); $("#syRv").scrollIntoView({behavior:"smooth"}); };
  // avis : onglets + voir plus
  const more = $("#rvMore"); let lim = 5;
  const showL = () => { const cur = document.querySelector(".sy-rv-list:not([hidden])"); if(!cur) return; const it = [...cur.querySelectorAll(".sy-rc")]; it.forEach((x,k)=>x.hidden = k>=lim); more.hidden = it.length <= lim; };
  document.querySelectorAll(".sy-rv-tabs [data-tab]").forEach(b => b.onclick = () => { document.querySelectorAll(".sy-rv-tabs [data-tab]").forEach(x=>x.setAttribute("aria-selected", String(x===b))); document.querySelectorAll(".sy-rv-list").forEach(l => l.hidden = l.dataset.list !== b.dataset.tab); lim = 5; showL(); });
  if(more){ more.onclick = () => { lim += 5; showL(); }; if(!revFor(p.id).length){ const sb2 = document.querySelector('.sy-rv-tabs [data-tab="s"]'); if(sb2) sb2.click(); } else showL(); }
  pushRecent(p.id); productLD(p);
  setMeta(`${p.fr.name} – ${p.fr.short}. ${p.fr.desc} ${eur(pc(p))} chez Dar Lin Maison, Amiens.`, absImg(v0img(p)));
}

/* ---------- tiroir panier ---------- */
function openDrawer(){
  const r = $("#drawerRoot");
  r.innerHTML = `<div class="drawer-bg" id="dbg"></div><aside class="drawer dsoya" role="dialog" aria-modal="true" aria-label="${t("cart")}">
    <div class="drawer-h"><h2>${t("cart")} <span class="dcount" id="dcount"></span></h2><button class="icon-btn" id="dclose" type="button" aria-label="Fermer">${I.close}</button></div>
    <div class="drawer-b" id="dbody"></div><div class="drawer-f" id="dfoot"></div></aside>`;
  $("#dbg").onclick = closeDrawer; $("#dclose").onclick = closeDrawer;
  document.addEventListener("keydown", escClose);
  drawDrawer(); $("#dclose").focus();
}
function escClose(e){ if(e.key==="Escape") closeDrawer(); }
function closeDrawer(){ $("#drawerRoot").innerHTML = ""; document.removeEventListener("keydown", escClose); }
function drawerLines(){
  return cart.map((l,i)=>{ const p = byId(l.id); if(!p) return ""; const v = p.variants[l.v] || p.variants[0];
    return `<div class="dl"><a href="#p-${p.id}" class="dl-img"><img src="${img(v.img)}" alt=""></a><div class="dl-i"><a class="dl-n" href="#p-${p.id}">${esc(L(p).name)}</a>
      <div class="dl-p">${eur(lineTotal(l))}</div><div class="dl-v">${esc(L(v))}${p.size?` / ${esc(p.size)}`:""}</div>
      <div class="dl-q"><div class="qty"><button type="button" data-dec="${i}" aria-label="-">−</button><output>${l.q}</output><button type="button" data-inc="${i}" aria-label="+">+</button></div><button class="rm" type="button" data-rm="${i}">${t("remove")}</button></div></div></div>`; }).join("");
}
function cartLines(compact){
  return cart.map((l,i)=>{ const p = byId(l.id); if(!p) return ""; const v = p.variants[l.v] || p.variants[0];
    return `<div class="line"><img src="${img(v.img)}" alt=""><div><h4>${esc(L(p).name)}</h4><div class="v">${esc(L(v))}</div>
      <div class="qty"><button type="button" data-dec="${i}" aria-label="-">−</button><output>${l.q}</output><button type="button" data-inc="${i}" aria-label="+">+</button></div>
      <div><button class="rm" type="button" data-rm="${i}">${t("remove")}</button></div></div><div class="price">${eur(lineTotal(l))}</div></div>`; }).join("");
}
function bindLines(root, redraw){
  root.querySelectorAll("[data-inc]").forEach(b=>b.onclick=()=>{ cart[+b.dataset.inc].q++; saveCart(); redraw(); });
  root.querySelectorAll("[data-dec]").forEach(b=>b.onclick=()=>{ const l = cart[+b.dataset.dec]; l.q--; if(l.q<1) cart.splice(+b.dataset.dec,1); saveCart(); redraw(); });
  root.querySelectorAll("[data-rm]").forEach(b=>b.onclick=()=>{ cart.splice(+b.dataset.rm,1); saveCart(); redraw(); });
}
function drawDrawer(){
  const b = $("#dbody"), f = $("#dfoot"); if(!b) return;
  const dc = $("#dcount"); if(dc){ dc.textContent = cartCount() || ""; dc.hidden = !cartCount(); }
  if(!cart.length){ b.innerHTML = `<div class="empty"><p>${t("cart_empty")}</p><a class="btn ghost" href="#tout" id="dgo">${t("continue")}</a></div>`; f.innerHTML = ""; $("#dgo").onclick = closeDrawer; return; }
  const r = calc();
  const left = C.relayFreeFrom - r.net, pct = FREE_SHIP ? 100 : Math.max(0, Math.min(100, Math.round(r.net / C.relayFreeFrom * 100)));
  let ship = `<div class="dship"><p>${FREE_SHIP || left<=0 ? T3("Livraison en point relais en 3 à 5 jours <b>OFFERTE</b>","Pickup-point delivery in 3–5 days <b>FREE</b>","توصيل لنقطة استلام خلال ٣–٥ أيام <b>مجاني</b>") : t("ship_left",{m:eur(left)})}</p><div class="bar"><i style="width:${pct}%"></i></div></div>`;
  if(GIFT_EVERY){ ship += `<p class="dgift">${t("gift_ok",{g:esc(giftName())})}</p>`; } else if(GIFT_FROM){ const gl = GIFT_FROM - r.net; ship += `<p class="dgift">${gl>0 ? t("gift_left",{m:eur(gl)}) : t("gift_ok",{g:esc(giftName())})}</p>`; }
  const inCart = new Set(cart.map(l=>l.id));
  const ups = uniq(P.filter(p=>!inCart.has(p.id) && p.stock!==0 && p.active!==false && p.variants.length===1 && !(p.group && GROUP(p.group).length>1))).sort((a,b)=>a.price-b.price).slice(0,6);
  b.innerHTML = ship + drawerLines() + (ups.length?`<div class="dup"><h3>${T3("Complétez votre linge de maison !","Complete your home linen!","كمّل طقمك!")}</h3><div class="dup-rail">${ups.map(p=>`<div class="dup-c"><img src="${img(v0img(p))}" alt="" loading="lazy"><div><b>${esc(L(p).name)}</b><span>${eur(pc(p))}</span><button type="button" class="dup-add" data-up="${p.id}">${T3("+ Ajouter","+ Add","+ زيد")}</button></div></div>`).join("")}</div></div>`:"");
  bindLines(b, drawDrawer);
  b.querySelectorAll("[data-up]").forEach(x => x.onclick = () => { const ex = cart.find(l=>l.id===x.dataset.up && l.v===0); if(ex) ex.q++; else cart.push({id:x.dataset.up, v:0, q:1}); saveCart(); drawDrawer(); renderBadge(); });
  f.innerHTML = `${r.discounts.map(d=>`<div class="sum ok small"><span>${promoLabel(d)}</span><span>−${eur(d.amount)}</span></div>`).join("")}
    <div class="sum total dtot"><span>${t("co_total")}</span><span>${(r.net/100).toFixed(2).replace(".",",")} €</span></div>
    <p class="dnote">${T3("Retour sous 14 jours | Paiement 100 % sécurisé","14-day returns | 100% secure payment","إرجاع خلال ١٤ يوم | دفع آمن ١٠٠٪")}</p>
    <a class="btn block dgo" href="#commande" id="dco"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>${T3("Continuer","Continue","كمّل")}</a>`;
  $("#dco").onclick = closeDrawer;
}

/* ---------- commande ---------- */
let co = Object.assign({mode:"relay", pay:"card", name:"", phone:"", email:"", addr:"", note:""}, store.get("dl_co", {}));
if(co.mode!=="relay" && co.mode!=="colissimo") co.mode = "relay";
if(co.pay==="cash") co.pay = "card";
function checkout(){
  if(!cart.length) return `<div class="wrap"><div class="page-head"><h1>${t("co_h")}</h1></div><div class="empty"><p>${t("cart_empty")}</p><a class="btn" href="#tout">${t("continue")}</a></div></div>`;
  if(co.first==null){ const nm = String(co.name||"").trim().split(/\s+/); co.first = nm.shift() || ""; co.last = nm.join(" "); }
  ["street","apt","zip","city"].forEach(k => { if(co[k]==null) co[k] = k==="street" ? (co.addr||"") : ""; });
  const FL = (id, name, label, val, extra) => `<div class="fl"><input id="${id}" name="${name}" placeholder=" " value="${esc(val||"")}" ${extra||""}><label for="${id}">${label}</label></div>`;
  const r0 = calc(co.mode), shipFee = m => { const v = calc(m).delivery; return v ? eur(v) : T3("GRATUIT","FREE","مجاني"); };
  return `<div class="ck">
  <div class="ck-top"><div class="ck-top-in"><a class="logo" href="#accueil" aria-label="Dar Lin Maison">${LOGO}<span><b>Dar Lin Maison</b><small>LINGE DE MAISON</small></span></a>
    <div class="ck-badges"><span>${SYI.box}${LO()}</span><span>${SYI.ret}${T3("Retours 14 jours","14-day returns","إرجاع ١٤ يوم")}</span><span>${SYI.lock}${T3("Paiements sécurisés","Secure payments","دفع آمن")}</span></div></div>
    <a class="ck-bag" href="#accueil" onclick="event.preventDefault();openDrawer()" aria-label="${t("cart")}">${I.bag}</a></div>
  <button type="button" class="ck-sumtoggle" id="ckToggle" aria-expanded="false"><span>${I.bag.replace('<svg','<svg style="fill:none;stroke:currentColor;stroke-width:1.6"')} <u>${T3("Résumé de la commande","Order summary","ملخّص الطلب")}</u> <i class="chev"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></i></span><b id="ckTopTotal">${eur(r0.total)}</b></button>
  <div class="ck-peek" id="ckPeek"></div>
  <form class="ck-grid" id="coForm" novalidate>
    <div class="ck-main">
      <section class="ck-sec"><h2>${T3("Contact","Contact","التواصل")}</h2>
        ${FL("f-email","email",T3("E-mail","Email","الإيميل"),co.email,'type="email" required autocomplete="email" dir="ltr"')}<p class="ck-mailnote">${T3("Si le paiement n'aboutit pas, nous pouvons vous envoyer un seul e-mail de rappel. Vous pourrez le refuser en un clic.","If payment does not go through, we may send you one reminder email. You can opt out in one click.","إذا ما تمّ الدفع، ممكن نبعتلك إيميل تذكير واحد بس، وفيك ترفضه بكبسة.")}</p>
        <label class="ck-chk"><input type="checkbox" id="f-nl"><span>${T3("Envoyez-moi des nouvelles et des offres par e-mail","Email me with news and offers","ابعتولي أخبار وعروض عالإيميل")}</span></label>
      </section>
      <section class="ck-sec"><h2>${T3("Livraison","Delivery","التوصيل")}</h2>
        <div class="fl fl-sel"><select id="f-country" disabled><option>France</option></select><label for="f-country">${T3("Pays/région","Country/region","البلد")}</label></div>
        <div class="fl2">${FL("f-first","first",T3("Prénom","First name","الاسم"),co.first,'required autocomplete="given-name"')}${FL("f-last","last",T3("Nom","Last name","الكنية"),co.last,'required autocomplete="family-name"')}</div>
        <div id="addrField" ${co.mode==="relay"?"hidden":""}>
          ${FL("f-street","street",T3("Adresse","Address","العنوان"),co.street,'autocomplete="address-line1"')}
          ${FL("f-apt","apt",T3("Appartement, suite, etc. (facultatif)","Apartment, suite, etc. (optional)","شقة، طابق... (اختياري)"),co.apt,'autocomplete="address-line2"')}
          <div class="fl2">${FL("f-zip","zip",T3("Code postal","Postcode","الرمز البريدي"),co.zip,'autocomplete="postal-code" inputmode="numeric" pattern="[0-9]{5}" dir="ltr"')}${FL("f-city","city",T3("Ville","Town","المدينة"),co.city,'autocomplete="address-level2"')}</div>
        </div>
        ${FL("f-phone","phone",T3("Téléphone (pour le suivi du colis)","Phone (for parcel tracking)","التلفون (لتتبّع الطرد)"),co.phone,'type="tel" required autocomplete="tel" inputmode="tel" pattern="[0-9 +().-]{9,}" dir="ltr"')}
      </section>
      <section class="ck-sec"><h2>${T3("Mode d'expédition","Shipping method","طريقة الشحن")}</h2>
        <div class="ck-ship">
          <label class="ck-opt"><input type="radio" name="mode" value="relay" ${co.mode==="relay"?"checked":""}><span class="ck-o"><b>${T3("Point Relais Mondial Relay","Mondial Relay pickup point","نقطة استلام Mondial Relay")}</b><small>${T3("Livré en 3 à 5 jours ouvrés · choisissez votre point sur la carte","Delivered in 3–5 working days · pick your point on the map","بيوصل خلال ٣–٥ أيام عمل · اختار نقطتك عالخريطة")}</small></span><em>${shipFee("relay")}</em></label>
          <div class="relaybox" id="relayBox" ${co.mode==="relay"?"":"hidden"}>${relayBoxHTML()}</div>
          <label class="ck-opt"><input type="radio" name="mode" value="colissimo" ${co.mode==="colissimo"?"checked":""}><span class="ck-o"><b>${T3("Colissimo à domicile","Colissimo home delivery","Colissimo للبيت")}</b><small>${T3("Dans votre boîte aux lettres, 2 jours ouvrés après expédition","In your letterbox, 2 working days after dispatch","بصندوق البريد، خلال يومين عمل بعد الإرسال")} · ${T3("offert dès ","free from ","مجاني من ")}${eur(C.colissimoFreeFrom)}</small></span><em>${shipFee("colissimo")}</em></label>
        </div>
        <div class="ck-green"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/></svg><div><b>${T3("Une livraison suivie et sans stress","Tracked, stress-free delivery","توصيل مضمون ومع تتبّع")}</b><p>${T3("Expédition sous 48 h. Vous recevez votre numéro de suivi par e-mail dès l'envoi du colis, en point relais ou à domicile.","Shipped within 48 h. You receive your tracking number by email as soon as the parcel leaves, to a pickup point or your home.","منبعت خلال ٤٨ ساعة، وبيوصلك رقم التتبّع عالإيميل أول ما ينبعت الطرد.")}</p></div></div>
      </section>
      <section class="ck-sec"><h2>${T3("Paiement","Payment","الدفع")}</h2><p class="ck-sub">${T3("Toutes les transactions sont sécurisées et chiffrées.","All transactions are secure and encrypted.","كل عمليات الدفع آمنة ومشفّرة.")}</p>
        ${C.cardPayment ? `<input type="hidden" name="pay" value="card"><div class="ck-tiles" role="radiogroup">
          <button type="button" class="ck-tile on" data-tile="card" role="radio" aria-checked="true"><svg viewBox="0 0 48 30" aria-hidden="true"><rect width="48" height="30" rx="4" fill="#B9BEC7"/><rect y="7" width="48" height="5" fill="#5B6270"/><rect x="5" y="17" width="14" height="4" rx="1" fill="#fff"/></svg><b>${T3("Carte bancaire","Credit card","بطاقة بنكية")}</b></button>
          <button type="button" class="ck-tile" data-tile="wallet" role="radio" aria-checked="false"><span class="ck-wal">${PAYICONS.split('<svg').filter((x,k)=>k>=4).map(x=>'<svg'+x).join("").replace("</span>","")}</span><b>Apple Pay · Google Pay</b></button></div>
          <div class="ck-cardrow"><span>${T3("Paiement par carte, directement sur cette page","Card payment, right on this page","الدفع بالبطاقة بنفس الصفحة")}</span><span class="ck-ic">${PAYICONS}</span></div>
          <p class="ck-sumup-note">${T3("Vous payez ici, sur Dar Lin Maison. Vos données bancaires sont chiffrées et traitées par SumUp, établissement de paiement agréé.","You pay right here on Dar Lin Maison. Your card details are encrypted and processed by SumUp, a licensed payment institution.","بتدفع هون عالموقع. معلومات بطاقتك مشفّرة وبتعالجها SumUp، شركة دفع مرخّصة.")}</p>
          <div class="ck-paynote"><p id="payNoteTxt">${T3("Après avoir cliqué sur « Payer maintenant », le formulaire de carte s'affiche ici, sur cette page : saisissez votre carte et validez.","After clicking “Pay now”, the card form appears right here on this page: enter your card and confirm.","بعد ما تكبس «ادفع هلق» بيطلع نموذج البطاقة هون بنفس الصفحة: حط بطاقتك وأكّد.")}</p></div>` : `<p class="ck-sub">${t("co_pay_txt")}</p>`}
        <div id="sumupBox" hidden style="margin-top:14px"><div id="sumup-card"></div></div>
      </section>
      <details class="ck-notebox" ${co.note?"open":""}><summary>${T3("Ajouter un message (facultatif)","Add a message (optional)","زيد رسالة (اختياري)")}</summary><div class="field"><label class="sr" for="f-note">${t("co_note")}</label><textarea id="f-note" name="note" rows="2">${esc(co.note)}</textarea></div></details>
      <p class="ck-cgvtxt">${T3("En cliquant sur « Payer maintenant », vous passez une commande avec obligation de paiement et acceptez nos ","By clicking “Pay now”, you place an order with an obligation to pay and accept our ","بكبستك على «ادفع هلق» بتأكّد طلب مع التزام بالدفع وبتقبل ")}<a href="#cgv">${T3("conditions générales de vente","terms of sale","شروط البيع")}</a>.</p>
      <p class="note" id="coErr" hidden style="color:var(--warn)">${t("co_fill")}</p>
      ${TRUST()}<button class="btn block ck-paybtn" type="submit" id="payBtn" ${C.cardPayment ? "" : "hidden"}>${T3("Payer maintenant","Pay now","ادفع هلق")}</button>
      <button class="btn block ck-paybtn" type="submit" id="waSend" ${C.cardPayment ? "hidden" : ""}>${t("co_confirm")}</button>
      <p class="note ck-after" id="coAfter">${t("pay_after")}</p>
      <nav class="ck-legal"><a href="#retours">${T3("Remboursements","Refunds","الاسترجاع")}</a><a href="#livraison">${T3("Expédition","Shipping","الشحن")}</a><a href="#confidentialite">${T3("Confidentialité","Privacy","الخصوصية")}</a><a href="#cgv">${T3("Conditions de vente","Terms of sale","شروط البيع")}</a></nav>
    </div>
    <aside class="ck-side" id="ckSide">
      <div id="coLines"></div>
      <div class="code-row"><label class="sr" for="f-code">${t("code")}</label><input id="f-code" name="code" placeholder="${T3("Code de réduction","Discount code","كود الخصم")}" value="${esc(promoCode)}" autocomplete="off" autocapitalize="characters"><button class="btn ghost" type="button" id="codeBtn">${T3("Valider","Apply","طبّق")}</button></div>
      <p class="note" id="codeMsg" hidden></p>
      <div id="coSum" class="ck-sum"></div>
    </aside>
  </form></div>`;
}
function orderMessage(){
  const r = calc(co.mode);
  const lines = r.lines.map(l=>`• ${l.product.fr.name} – ${l.variant.fr||""} × ${l.q} = ${eur(l.total)}`).join("\n");
  return [T.fr.order_hello, (orderRef || paidRef) ? `Commande n° ${orderRef || paidRef}` : null, "", lines, "",
    ...r.discounts.map(d=>`${d.label_fr} : −${eur(d.amount)}`),
    `Réception : ${co.mode==="home" ? "Livraison à domicile – " + (r.delivery ? eur(r.delivery) : "offerte") : co.mode==="relay" ? "POINT RELAIS Mondial Relay – " + (r.delivery ? eur(r.delivery) : "offert") : "Retrait au marché (dimanche)"}`,
    giftOK(r) ? `🎁 CADEAU OFFERT : ${SHOP.gift_fr || ""}` : null,
    `TOTAL : ${eur(r.total)}`, paidRef ? `PAYÉ PAR CARTE ✅ (réf. ${paidRef})` : "Paiement à la remise", "",
    `Nom : ${co.name}`, `Tél : ${co.phone}`, co.email ? `E-mail : ${co.email}` : null, co.mode!=="market" ? `Adresse : ${shipAddr()}` : null, co.note ? `Message : ${co.note}` : null,
    "", "J'accepte les CGV de Dar Lin Maison."].filter(x=>x!==null).join("\n");
}
let paidRef = "";
let orderRef = "";
async function sendOrder(){
  orderRef = "DL-" + Date.now().toString(36).toUpperCase() + Math.random().toString(36).slice(2, 4).toUpperCase();
  const btn = $("#waSend"); btn.disabled = true; btn.textContent = t("pay_loading");
  try{
    const res = await fetch("/api/order", {method:"POST", headers:{"Content-Type":"application/json"},
      body: JSON.stringify({ref: orderRef, cart, mode: co.mode, code: promoCode, customer: {name: co.name, phone: co.phone, email: co.email, addr: shipAddr(), note: co.note}, lang})});
    const data = await res.json().catch(() => ({}));
    if(!res.ok) throw new Error(data.error || "order");
    orderDone(data.reference || orderRef, false);
  }catch(err){
    btn.disabled = false; btn.textContent = t("co_confirm"); toast(err && err.message==="stock" ? t("stock_err") : t("order_err"));
  }
}
/* Paiement par carte SumUp : le serveur recalcule le total (on ne lui fait pas confiance côté navigateur) */
async function startCardPayment(){
  const btn = $("#payBtn"); btn.disabled = true; btn.textContent = t("pay_loading");
  try{
    const res = await fetch("/api/checkout", {method:"POST", headers:{"Content-Type":"application/json"},
      body: JSON.stringify({cart, mode: co.mode, code: promoCode, customer: {name: co.name, phone: co.phone, email: co.email, addr: shipAddr(), note: co.note}, lang, embed: co.tile !== "wallet"})});
    const data = await res.json();
    if(!res.ok || !data.checkoutId) throw new Error(data.error || "checkout");
    if(data.url){ hit("paiement"); store.set("dl_pay", {id: data.checkoutId, ref: data.reference, t: Date.now()}); btn.textContent = T3("Redirection vers le paiement sécurisé…","Opening secure payment…","عم نفتح صفحة الدفع الآمنة…"); location.href = data.url; return; }
    await loadSumUp(); hit("paiement"); store.set("dl_pay", {id: data.checkoutId, ref: data.reference, t: Date.now()});
    $("#sumupBox").hidden = false; btn.hidden = true; $("#sumupBox").scrollIntoView({behavior:"smooth", block:"center"});
    window.SumUpCard.mount({ id: "sumup-card", checkoutId: data.checkoutId, locale: lang==="fr" ? "fr-FR" : "en-GB", currency: "EUR", amount: (data.total/100).toFixed(2),
      onResponse: async (type) => {
        if(type === "error" || type === "invalid" || type === "fail"){ hit("carte_refus");
          if(type !== "invalid") toast(T3("Paiement refusé par la banque. Vérifiez la carte ou essayez Apple Pay / Google Pay.","Payment declined by the bank. Check the card or try Apple Pay / Google Pay.","البنك رفض الدفع. تأكد من البطاقة أو جرّب Apple Pay / Google Pay.")); }
        if(type !== "success") return;
        const st = await fetch("/api/status?id=" + encodeURIComponent(data.checkoutId)).then(r => r.json()).catch(() => ({}));
        if(st.status === "PAID"){ paidRef = data.reference; orderDone(data.reference, true); }
      }});
  }catch(err){
    btn.disabled = false; btn.textContent = t("pay_now"); toast(err && err.message==="stock" ? t("stock_err") : t("pay_error"));
  }
}
function loadSumUp(){
  return new Promise((ok, ko) => { if(window.SumUpCard) return ok();
    const sc = document.createElement("script"); sc.src = "https://gateway.sumup.com/gateway/ecom/card/v2/sdk.js"; sc.onload = ok; sc.onerror = ko; document.head.appendChild(sc); });
}
async function payReturn(){
  const qs = new URLSearchParams(location.search); const pend = store.get("dl_pay", null);
  if(!qs.has("paiement") && !qs.has("checkout_id")) return;
  const id = qs.get("checkout_id") || (pend && pend.id); const ref = qs.get("paiement") || (pend && pend.ref) || "";
  history.replaceState(null, "", location.pathname + "#commande");
  if(!id) return route();
  $("#view").innerHTML = `<div class="wrap"><div class="page-head"><h1>${T3("Vérification du paiement…","Checking payment…","عم نتأكد من الدفع…")}</h1></div></div>`;
  let st = {};
  for(let i=0; i<6; i++){ st = await fetch("/api/status?id=" + encodeURIComponent(id)).then(r => r.json()).catch(() => ({})); if(st.status === "PAID" || st.status === "FAILED") break; await new Promise(r => setTimeout(r, 1500)); }
  if(st.status === "PAID"){ store.set("dl_pay", null); paidRef = ref; orderDone(ref, true); }
  else { route(); toast(T3("Le paiement n'a pas abouti. Votre panier est conservé : vous pouvez réessayer.","The payment did not go through. Your cart is saved: you can try again.","الدفع ما تمّ. سلتك محفوظة وفيك تجرّب مرة تانية.")); }
}
function orderDone(ref, paid){
  if(paid) hit("paye");
  cart = []; saveCart(); promoCode = ""; store.set("dl_code", "");
  $("#view").innerHTML = `<div class="wrap"><div class="page-head"><div class="eyebrow">Dar Lin Maison</div><h1>${paid ? t("thanks_h") : t("order_ok_h")}</h1><p class="lede">${t(paid ? "paid_ok_p" : "order_ok_p",{ref:esc(ref)})}</p></div>
    <a class="btn" href="#tout">${t("continue")}</a> <p class="askq" style="margin-top:18px"><a href="mailto:${C.email}?subject=${encodeURIComponent("Commande "+ref)}"><span>${lang==="ar"?"سؤال عن طلبك؟ راسلنا بالإيميل":lang==="en"?"A question about your order? Email us":"Une question sur votre commande ? Écrivez-nous par e-mail"}</span></a></p></div>`;
  paidRef = ""; window.scrollTo(0,0);
}
const relayTxt = r => r ? `Point Relais Mondial Relay n° ${r.id} – ${r.name}, ${r.addr}, ${r.cp} ${r.city}` : "";
const shipAddr = () => co.mode==="relay" ? relayTxt(co.relay) : co.addr;
function relayBoxHTML(){
  const r = co.relay;
  return r ? `<div class="relay-sel">${I.pin}<div><b>${esc(r.name)}</b><span>${esc(r.addr)}, ${esc(r.cp)} ${esc(r.city)}</span><small>${T3("Point relais n° ","Pickup point no. ","نقطة رقم ")}${esc(r.id)}</small></div><button type="button" class="linkbtn" data-relay>${T3("Modifier","Change","غيّر")}</button></div>`
    : `<button type="button" class="btn block relay-pick" data-relay>${I.pin} ${T3("Choisir mon point relais sur la carte","Choose my pickup point on the map","اختار نقطة الاستلام عالخريطة")}</button>`;
}
const loadJS = src => new Promise((ok, ko) => { if(document.querySelector(`script[src="${src}"]`)) return ok(); const x = document.createElement("script"); x.src = src; x.onload = ok; x.onerror = ko; document.head.appendChild(x); });
const loadCSS = href => { if(!document.querySelector(`link[href="${href}"]`)){ const l = document.createElement("link"); l.rel = "stylesheet"; l.href = href; document.head.appendChild(l); } };
const mrSearch = (q) => new Promise((ok, ko) => {
  const cb = "__mr" + Date.now() + Math.floor(Math.random()*1e4), sc = document.createElement("script");
  const p = new URLSearchParams({method: cb, Brand: C.mrBrand, Country: "FR", PostCode: q.lat != null ? "" : (q.cp || ""), ColLivMod: "24R", Weight: "", NbResults: "15", SearchDelay: "", SearchFar: "75", ClientContainerId: "x", VacationBefore: "", VacationAfter: "", Service: "", Latitude: q.lat != null ? String(q.lat) : "", Longitude: q.lng != null ? String(q.lng) : "", City: "", WidgetLanguage: "FR"});
  const done = () => { delete window[cb]; sc.remove(); };
  window[cb] = d => { done(); ok((d && d.PRList) || []); };
  sc.onerror = () => { done(); ko(new Error("mr")); };
  sc.src = "https://widget.mondialrelay.com/parcelshop-picker/v4_0/services/parcelshop-picker.svc/SearchPR?" + p.toString();
  document.head.appendChild(sc); setTimeout(() => { if(window[cb]){ done(); ko(new Error("timeout")); } }, 10000);
});
const geoSearch = q => fetch("https://api-adresse.data.gouv.fr/search/?limit=5&q=" + encodeURIComponent(q)).then(r => r.json()).then(d => (d.features||[]).map(f => ({label: f.properties.label, lat: f.geometry.coordinates[1], lng: f.geometry.coordinates[0], cp: f.properties.postcode})));
const kmTxt = m => m < 1000 ? Math.round(m/10)*10 + " m" : (m/1000).toFixed(1).replace(".", ",") + " km";
const todayHours = html => { try{ const day = ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"][new Date().getDay()]; const m = String(html||"").match(new RegExp("<th>" + day + "</th>((?:<td>[^<]*</td>)+)")); if(!m) return ""; const h = [...m[1].matchAll(/<td>([^<]*)<\/td>/g)].map(x=>x[1]).filter(x=>x && x!=="-").map(x=>x.replace(/h/g, ":")); return h.length ? T3("Aujourd'hui : ","Today: ","اليوم: ") + h.join(", ") : T3("Fermé aujourd'hui","Closed today","مسكّر اليوم"); }catch(e){ return ""; } };
async function openRelayPicker(){
  const root = $("#drawerRoot"); let picked = null, map = null, markers = [], pts = [], center = null;
  root.innerHTML = `<div class="drawer-bg" id="rbg"></div><div class="rp" role="dialog" aria-modal="true" aria-label="${T3("Choisir un point relais","Choose a pickup point","اختار نقطة استلام")}">
    <div class="rp-h"><button class="icon-btn" type="button" id="rclose" aria-label="${t("close")}">${I.close}</button><b>${T3("Point relais","Pickup point","نقطة الاستلام")}</b><span></span></div>
    <div class="rp-s"><div class="rp-in">${I.search||""}<input id="rpq" type="search" autocomplete="off" placeholder="${T3("Adresse, code postal ou ville","Address, postcode or town","العنوان أو الرمز البريدي أو المدينة")}" enterkeyhint="search"></div>
      <button type="button" class="rp-me" id="rpme" aria-label="${T3("Autour de moi","Near me","حواليّ")}">${I.pin}<span>${T3("Autour de moi","Near me","حواليّ")}</span></button><div class="rp-sug" id="rpsug" hidden></div></div>
    <div class="rp-map" id="rpmap"></div>
    <div class="rp-list" id="rplist"><p class="rp-empty">${T3("Tapez votre adresse ou votre code postal pour voir les points relais autour de vous.","Type your address or postcode to see pickup points near you.","اكتب عنوانك أو الرمز البريدي لتشوف نقاط الاستلام حواليك.")}</p></div>
    <div class="rp-f"><button type="button" class="btn block" id="rok" disabled>${T3("Choisir ce point relais","Choose this pickup point","اختار هالنقطة")}</button></div></div>`;
  document.documentElement.classList.add("rp-open");
  const close = () => { if(map){ map.remove(); map = null; } root.innerHTML = ""; document.documentElement.classList.remove("rp-open"); };
  $("#rbg").onclick = close; $("#rclose").onclick = close;
  $("#rok").onclick = () => { if(!picked) return; co.relay = picked; store.set("dl_co", co); const b = $("#relayBox"); if(b){ b.innerHTML = relayBoxHTML(); b.classList.remove("err"); } close(); };
  const list = $("#rplist");
  const select = (i, fromMap) => {
    const p = pts[i]; if(!p) return;
    picked = {id: p.ID, name: p.Nom, addr: [p.Adresse1, p.Adresse2].filter(Boolean).join(" "), cp: p.CP, city: p.Ville};
    list.querySelectorAll(".rp-c").forEach((c, k) => c.classList.toggle("on", k===i));
    markers.forEach((m, k) => m.setIcon(pinIcon(k, k===i)));
    const ok = $("#rok"); ok.disabled = false; ok.textContent = T3("Choisir ","Choose ","اختار ") + p.Nom;
    if(map) map.panTo([p._lat, p._lng]);
    if(fromMap){ const c = list.children[i]; if(c) c.scrollIntoView({block:"nearest", behavior:"smooth"}); }
  };
  const pinIcon = (k, on) => window.L.divIcon({className:"", html:`<span class="rp-pin${on?" on":""}"><i>${k+1}</i></span>`, iconSize:[30,38], iconAnchor:[15,36]});
  const show = async q => {
    list.innerHTML = `<p class="rp-empty">${T3("Recherche des points relais…","Looking for pickup points…","عم ندوّر على نقاط الاستلام…")}</p>`;
    try{
      const r = await mrSearch(q);
      center = q.lat != null ? [q.lat, q.lng] : null;
      pts = r.map(p => ({...p, _lat: parseFloat(String(p.Lat).replace(",", ".")), _lng: parseFloat(String(p.Long).replace(",", "."))})).filter(p => isFinite(p._lat) && isFinite(p._lng));
      pts.forEach(p => { ["Nom","Adresse1","Adresse2","Ville"].forEach(k => { if(p[k]) p[k] = String(p[k]).replace(/''/g, "'"); }); });
      if(!center && pts[0]) center = [pts[0]._lat, pts[0]._lng];
      const dist = p => center && map ? map.distance(center, [p._lat, p._lng]) : 0;
      pts.sort((a, b) => dist(a) - dist(b));
      if(!pts.length){ list.innerHTML = `<p class="rp-empty">${T3("Aucun point relais trouvé ici. Essayez une autre adresse.","No pickup point found here. Try another address.","ما لقينا نقاط هون. جرّب عنوان تاني.")}</p>`; return; }
      markers.forEach(m => m.remove()); markers = [];
      pts.forEach((p, k) => { const m = window.L.marker([p._lat, p._lng], {icon: pinIcon(k, false)}).addTo(map); m.on("click", () => select(k, true)); markers.push(m); });
      map.fitBounds(window.L.latLngBounds(pts.slice(0, 8).map(p => [p._lat, p._lng]).concat(center ? [center] : [])), {padding:[30,30], maxZoom:16});
      list.innerHTML = pts.map((p, k) => `<button type="button" class="rp-c" data-k="${k}"><span class="rp-n">${k+1}</span><span class="rp-t"><b>${esc(p.Nom)}</b><small>${esc([p.Adresse1,p.Adresse2].filter(Boolean).join(" "))}, ${esc(p.CP)} ${esc(p.Ville)}</small><small class="rp-h2">${esc(todayHours(p.HoursHtmlTable))}</small></span><em>${q.lat != null ? kmTxt(dist(p)) : ""}</em></button>`).join("");
      list.querySelectorAll(".rp-c").forEach(c => c.onclick = () => select(+c.dataset.k, false));
      list.scrollTop = 0;
    }catch(e){ list.innerHTML = `<p class="rp-empty">${T3("La recherche n'a pas fonctionné. Vérifiez votre connexion puis réessayez.","Search failed. Check your connection and try again.","البحث ما زبط. شوف الإنترنت وجرّب مرة تانية.")}</p>`; }
  };
  try{
    loadCSS("https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css");
    if(!window.L) await loadJS("https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js");
    map = window.L.map("rpmap", {zoomControl:false, attributionControl:true}).setView([49.894, 2.296], 12); map.attributionControl.setPrefix(false);
    window.L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {maxZoom:19, attribution:'© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>'}).addTo(map);
    window.L.control.zoom({position:"bottomright"}).addTo(map);
  }catch(e){ $("#rpmap").innerHTML = ""; }
  // recherche avec suggestions d'adresses
  const inp = $("#rpq"), sug = $("#rpsug"); let tm = 0;
  inp.addEventListener("input", () => { clearTimeout(tm); const v = inp.value.trim(); if(v.length < 3){ sug.hidden = true; return; }
    tm = setTimeout(async () => { const r = await geoSearch(v).catch(() => []); if(!r.length){ sug.hidden = true; return; }
      sug.innerHTML = r.map((x,k) => `<button type="button" data-k="${k}">${esc(x.label)}</button>`).join(""); sug.hidden = false;
      sug.querySelectorAll("button").forEach(b => b.onclick = () => { const x = r[+b.dataset.k]; inp.value = x.label; sug.hidden = true; inp.blur(); show({lat:x.lat, lng:x.lng, cp:x.cp}); }); }, 250); });
  inp.addEventListener("keydown", async e => { if(e.key!=="Enter") return; e.preventDefault(); sug.hidden = true; inp.blur(); const v = inp.value.trim(); if(/^\d{5}$/.test(v)) return show({cp:v}); const r = await geoSearch(v).catch(() => []); if(r[0]) show({lat:r[0].lat, lng:r[0].lng, cp:r[0].cp}); });
  $("#rpme").onclick = () => { if(!navigator.geolocation) return; $("#rpme").disabled = true;
    navigator.geolocation.getCurrentPosition(p => { $("#rpme").disabled = false; inp.value = T3("Ma position","My location","موقعي"); show({lat:p.coords.latitude, lng:p.coords.longitude}); }, () => { $("#rpme").disabled = false; toast(T3("Position indisponible : tapez votre adresse.","Location unavailable: type your address.","ما قدرنا نعرف موقعك، اكتب عنوانك.")); }, {timeout:8000}); };
  // départ : adresse ou code postal déjà connus
  const known = String(co.addr||"").trim(), cp = (known.match(/\b\d{5}\b/)||[])[0];
  if(known.length > 5){ inp.value = known.replace(/\n/g, " "); const r = await geoSearch(known).catch(() => []); if(r[0]) show({lat:r[0].lat, lng:r[0].lng, cp:r[0].cp}); else if(cp) show({cp}); }
  else setTimeout(() => inp.focus(), 250);
}
function ckLines(){
  return cart.map((l,i)=>{ const p = byId(l.id); if(!p) return ""; const v = p.variants[l.v] || p.variants[0];
    const sl = saleOf(p);
    return `<div class="ck-line"><span class="ck-th"><img src="${img(v.img)}" alt=""><i>${l.q}</i></span><div><b>${esc(L(p).name)}</b>${p.variants.length>1?`<small>${esc(L(v))}</small>`:""}</div><span class="ck-p">${sl?`<s>${eur(sl.was*l.q)}</s>`:""}${eur(lineTotal(l))}</span></div>`; }).join("");
}
function bindCheckout(){
  const f = $("#coForm"); if(!f) return;
  const redraw = () => {
    const r = calc(co.mode);
    $("#coLines").innerHTML = ckLines(); bindLines($("#coLines"), () => { if(!cart.length) route(); else redraw(); });
    { const n = cart.reduce((a,l)=>a+l.q,0), saved = r.discounts.reduce((a,d)=>a+d.amount,0) + cart.reduce((a,l)=>{ const p = byId(l.id), sl = p && saleOf(p); return a + (sl ? sl.save*l.q : 0); },0);
      $("#coSum").innerHTML = `${r.discounts.map(d=>`<div class="ck-disc"><svg class="ck-tag" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.5"/></svg><span>${promoLabel(d)}</span><span>−${eur(d.amount)}</span></div>`).join("")}
      <div class="sum"><span>${T3("Sous-total","Subtotal","المجموع الفرعي")} · ${n} ${T3(n>1?"articles":"article",n>1?"items":"item","قطعة")}</span><span>${eur(r.sub)}</span></div>
      <div class="sum"><span>${T3("Expédition","Shipping","الشحن")}</span><span>${r.delivery?eur(r.delivery):T3("GRATUIT","FREE","مجاني")}</span></div>
      ${giftOK(r)?`<div class="sum"><span>🎁 ${t("gift_line")} : ${esc(giftName())}</span><span>${t("co_free")}</span></div>`:""}
      <div class="sum total ck-total"><span>Total</span><span><small>EUR</small> ${eur(r.total)}</span></div>
      ${saved>0?`<div class="ck-saved"><svg class="ck-tag" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.5"/></svg><b>${T3("ÉCONOMIES TOTALES","TOTAL SAVINGS","مجموع التوفير")}</b> <b>${eur(saved)}</b></div>`:""}
      <ul class="ck-perks"><li>${SYI.box}<span><b>${LO()}</b><small>${T3("Expédition sous 48 h ouvrées","Shipped within 48 working hours","منبعته خلال ٤٨ ساعة عمل")}</small></span></li>
        <li>${SYI.ret}<span><b>${T3("14 jours pour changer d'avis","14 days to change your mind","١٤ يوم لتغيّر رأيك")}</b><small>${T3("Satisfait ou remboursé","Satisfied or refunded","راضي أو منرجّعلك مصاريك")}</small></span></li>
        <li><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v11H8l-4 4z"/><path d="M8 9h8M8 12h5"/></svg><span><b>${T3("Une question ?","A question?","عندك سؤال؟")}</b><small>${C.email} · <span dir="ltr">${C.phoneDisplay}</span></small></span></li></ul>`; }
    const tt = $("#ckTopTotal"); if(tt) tt.textContent = eur(r.total);
    { const pk = $("#ckPeek"); if(pk){ const th = cart.slice(0,3).map(l=>{ const p = byId(l.id); if(!p) return ""; const v = p.variants[l.v] || p.variants[0]; return `<span class="ck-pth"><img src="${img(v.img)}" alt="">${l.q>1?`<i>${l.q}</i>`:""}</span>`; }).join("") + (cart.length>3?`<span class="ck-pmore">+${cart.length-3}</span>`:"");
      const p0 = byId((cart[0]||{}).id), nm = cart.length===1 && p0 ? esc(L(p0).name) : `${cart.reduce((a,l)=>a+l.q,0)} ${T3("articles","items","قطع")}`;
      pk.innerHTML = `<div class="ck-pimgs">${th}</div><div class="ck-ptx"><b>${nm}</b><small>${T3("Livraison","Delivery","التوصيل")} : ${r.delivery?eur(r.delivery):`<em>${T3("GRATUITE","FREE","مجاني")}</em>`}${giftOK(r)?` · 🎁 ${esc(giftName())} ${T3("offerte","free","مجاناً")}`:""}</small></div>`; } }
    document.querySelectorAll(".ck-opt input[name=mode]").forEach(inp => { const em = inp.closest(".ck-opt").querySelector("em"); if(em){ const d = calc(inp.value).delivery; em.textContent = d ? eur(d) : T3("GRATUIT","FREE","مجاني"); } });
    const m = $("#codeMsg");
    if(r.code){ m.hidden = false; m.style.color = r.code.ok ? "var(--ok)" : "var(--warn)"; m.textContent = r.code.ok ? t("code_ok") : (r.code.reason==="min" ? t("code_min",{m:eur(r.code.min)}) : t("code_bad")); } else m.hidden = true;
  };
  f.addEventListener("input", e => {
    const el = e.target; hit("ck_infos");
    if(el.name==="mode"){ co.mode = el.value; $("#addrField").hidden = co.mode==="relay"; $("#relayBox").hidden = co.mode!=="relay"; if(co.mode==="relay" && !co.relay) openRelayPicker(); redraw(); }
    else if(el.name==="pay"){ co.pay = el.value; const card = co.pay!=="cash"; $("#payBtn").hidden = !card; $("#waSend").hidden = card; $("#coAfter").textContent = card ? t("pay_after") : t("co_after2"); }
    else if(el.name==="code"){ return; }
    else if(el.name in co){ co[el.name] = el.value;
      if(el.name==="first"||el.name==="last") co.name = [co.first, co.last].map(x=>String(x||"").trim()).filter(Boolean).join(" ");
      if(["street","apt","zip","city"].includes(el.name)) co.addr = [co.street, co.apt, [co.zip, co.city].filter(Boolean).join(" ")].map(x=>String(x||"").trim()).filter(Boolean).join(", "); }
    store.set("dl_co", co);
  });
  f.addEventListener("submit", e => {
    e.preventDefault();
    const need = [$("#f-email"), $("#f-first"), $("#f-last"), $("#f-phone")]; if(co.mode==="colissimo") need.push($("#f-street"), $("#f-zip"), $("#f-city"));
    if(co.mode==="relay" && !co.relay){ $("#relayBox").classList.add("err"); toast(T3("Choisissez votre point relais sur la carte","Choose your pickup point on the map","اختار نقطة الاستلام عالخريطة")); openRelayPicker(); return; }
    let ok = true;
    need.forEach(el => { const bad = !el.value.trim() || (el.validity && !el.validity.valid); el.style.borderColor = bad ? "var(--warn)" : ""; if(bad) ok = false; });

    $("#coErr").hidden = ok; if(!ok){ hit("ck_erreur"); return; }
    hit("ck_valide");
    { const nl = $("#f-nl"); if(nl && nl.checked) try { fetch("/api/subscribe", {method:"POST", headers:{"content-type":"application/json"}, body: JSON.stringify({email: co.email || $("#f-email").value.trim(), consent: true, lang, src: "checkout", hp: ""})}).catch(()=>{}); } catch(_){} }
    if(C.cardPayment && co.pay!=="cash") return startCardPayment();
    sendOrder();
  });
  f.addEventListener("click", e => { if(e.target.closest("[data-relay]")){ e.preventDefault(); openRelayPicker(); } });
  f.querySelectorAll("[data-tile]").forEach(b => b.onclick = () => { co.tile = b.dataset.tile; f.querySelectorAll("[data-tile]").forEach(x => { x.classList.toggle("on", x===b); x.setAttribute("aria-checked", String(x===b)); }); const pn = $("#payNoteTxt"); if(pn) pn.textContent = b.dataset.tile==="wallet" ? T3("Après avoir cliqué sur « Payer maintenant », vous serez redirigé vers la page sécurisée SumUp : choisissez Apple Pay ou Google Pay si votre appareil le propose.","After clicking “Pay now”, you'll be taken to SumUp's secure page: choose Apple Pay or Google Pay if your device offers it.","بعد «ادفع هلق» بتنتقل لصفحة SumUp الآمنة: اختار Apple Pay أو Google Pay إذا جهازك بيدعمهن.") : T3("Après avoir cliqué sur « Payer maintenant », le formulaire de carte s'affiche ici, sur cette page : saisissez votre carte et validez.","After clicking “Pay now”, the card form appears right here on this page: enter your card and confirm.","بعد ما تكبس «ادفع هلق» بيطلع نموذج البطاقة هون بنفس الصفحة: حط بطاقتك وأكّد."); });
  const tg = $("#ckToggle"); if(tg) tg.onclick = () => { const o = !$("#ckSide").classList.contains("open"); $("#ckSide").classList.toggle("open", o); tg.setAttribute("aria-expanded", String(o)); tg.querySelector("u").textContent = T3("Résumé de la commande","Order summary","ملخّص الطلب"); };
  $("#codeBtn").onclick = () => { promoCode = $("#f-code").value.trim().toUpperCase(); store.set("dl_code", promoCode); redraw(); };
  $("#f-code").addEventListener("keydown", e => { if(e.key==="Enter"){ e.preventDefault(); $("#codeBtn").click(); } });
  redraw();
}

/* ---------- pages texte ---------- */
const ADDR = "21 rue d'Allonville, 80080 Amiens";
const TODO = s => `<span class="todo">${s}</span>`;
const PAGES = {
  "marche": () => `<div class="wrap"><div class="page-head"><div class="eyebrow">${t("nav_marche")}</div><h1>${t("mk_h")}</h1></div>${marketBlock()}
    <section class="sec"><h2 class="h-sec" style="font-size:2rem; margin-bottom:16px">${t("contact_us")}</h2>
    <ul class="perks"><li>${I.check}<span>Téléphone : <b dir="ltr" style="user-select:all">${C.phoneDisplay}</b></span></li><li>${I.check}<span>E-mail : <b style="user-select:all">${C.email}</b></span></li></ul></section></div>`,
  "contact": () => textPage(T3("Contact","Contact","تواصل معنا"), `
    <p>${T3("Une question sur un produit, une taille, une commande ? Nous répondons rapidement.","A question about a product, a size or an order? We reply quickly.","عندك سؤال عن منتج أو قياس أو طلب؟ منرد بسرعة.")}</p>
    <ul><li>E-mail : <b style="user-select:all">${C.email}</b></li><li>${T3("Téléphone","Phone","تلفون")} : <b dir="ltr">${C.phoneDisplay}</b></li><li>Instagram : <a href="${C.instagram}" target="_blank" rel="noopener">@darlinmaison</a></li><li>Facebook : <a href="${C.facebook}" target="_blank" rel="noopener">Dar Lin Maison</a></li></ul>`),
  "suivi": () => textPage(T3("Suivre votre commande","Track your order","تتبّع طلبك"), `
    <p>${T3("Dès que votre colis est expédié (sous 48 h), vous recevez par e-mail votre numéro de suivi Mondial Relay ou Colissimo, avec le lien pour suivre la livraison.","As soon as your parcel ships (within 48 h), you receive your Mondial Relay or Colissimo tracking number by email, with a link to follow the delivery.","أول ما ينبعت طردك (خلال ٤٨ ساعة) بيوصلك عالإيميل رقم التتبّع تبع Mondial Relay أو Colissimo مع رابط لتتبّع التوصيل.")}</p>
    <p>${T3("Vous ne trouvez pas l'e-mail ? Pensez à regarder dans vos courriers indésirables, ou écrivez-nous avec votre numéro de commande :","Can't find the email? Check your spam folder, or write to us with your order number:","ما لقيت الإيميل؟ شوف بالـ spam أو ابعتلنا رقم طلبك:")} <b style="user-select:all">${C.email}</b>.</p>
    <p><a class="btn" href="https://www.mondialrelay.fr/suivi-de-colis/" target="_blank" rel="noopener">Mondial Relay</a> <a class="btn ghost" href="https://www.laposte.fr/outils/suivre-vos-envois" target="_blank" rel="noopener">Colissimo</a></p>`),
  "a-propos": () => textPage(t("about"), `
    <p>Dar Lin Maison, « la maison du linge », est une petite boutique d'Amiens tenue par Ahmad. On sélectionne du linge de maison de marques reconnues (Gérard Pasquier, Amphora, Hygie…) et on le vend à prix doux, sur le marché d'Amiens Nord et ici, en ligne.</p>
    <p>Notre idée est simple : tout le monde mérite des draps qui sentent bon le propre, des serviettes épaisses et une jolie nappe pour recevoir, sans y laisser son budget.</p>
    <p>Une question, une taille introuvable ? Écrivez-nous à <b>${C.email}</b> ou appelez le <b dir="ltr">${C.phoneDisplay}</b> : on répond vite, en français ou en arabe.</p>`),
  "livraison": () => textPage(t("livraison"), `
    <h2>Colissimo à domicile</h2><p>Votre colis est déposé dans votre boîte aux lettres, partout en France métropolitaine, en 2 jours ouvrés après expédition. Frais : ${eur(C.colissimoFee)}, offerts dès ${eur(C.colissimoFreeFrom)} d'achats. Vous recevez le numéro de suivi dès l'envoi.</p>
    <h2>Partout en France : point relais Mondial Relay</h2><p>Choisissez « Point relais » à la commande, puis votre point relais directement sur la carte. Expédition sous 48 heures ouvrées, livraison en 3 à 5 jours. ${feeFr(C.relayFee, C.relayFreeFrom)} Vous recevez le numéro de suivi dès l'envoi.</p>`),
  "retours": () => textPage(t("retours"), `
    <p>Vous avez <b>14 jours</b> à compter de la réception pour changer d'avis, sans avoir à vous justifier (droit de rétractation, article L221-18 du Code de la consommation).</p>
    <h2>Comment faire</h2><ol><li>Écrivez-nous par e-mail en indiquant votre numéro de commande.</li><li>Renvoyez-le par la poste à l'adresse que nous vous indiquons (frais de retour à votre charge).</li><li>Nous vous remboursons sous 14 jours, avec le même moyen de paiement, ou nous échangeons l'article si vous préférez.</li></ol>
    <h2>Conditions</h2><p>Pour des raisons d'hygiène, le linge doit être retourné neuf, non lavé, dans son emballage d'origine. Les articles abîmés ou utilisés ne peuvent pas être repris, sauf défaut de fabrication.</p>
    <h2>Article défectueux</h2><p>Un défaut ? Envoyez-nous une photo : nous remplaçons ou remboursons l'article au titre de la garantie légale de conformité.</p>`),
  "faq": () => `<div class="wrap prose"><div class="page-head" style="padding-inline:0"><h1>${t("faq")}</h1></div>
    ${faqList().map(([q,a])=>`<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("")}</div>`,
  "mentions-legales": () => textPage(t("mentions"), `
    <h2>Éditeur du site</h2><p>Dar Lin Maison – Ahmad TAMIM, entrepreneur individuel (EI)<br>Siège : ${ADDR}<br>SIRET : 938 397 502 00023 – RCS Amiens 938 397 502<br>TVA : TVA non applicable, art. 293 B du CGI<br>Téléphone : ${C.phoneDisplay} – E-mail : ${C.email}<br>Directeur de la publication : Ahmad TAMIM</p>
    <h2>Hébergement</h2><p>Cloudflare, Inc., 101 Townsend Street, San Francisco, CA 94107, États-Unis – cloudflare.com</p>
    <h2>Propriété intellectuelle</h2><p>Les textes, photos, logo et la marque Dar Lin Maison sont la propriété de l'éditeur. Toute reproduction sans autorisation est interdite. Les marques citées (Gérard Pasquier, Amphora, Hygie) appartiennent à leurs titulaires respectifs.</p>
    <h2>Données personnelles</h2><p>Voir la page <a href="#confidentialite">Confidentialité</a>.</p>`),
  "cgv": () => textPage(t("cgv"), `
    <p><i>Version du 20/11/2026.</i></p>
    <h2>1. Vendeur</h2><p>Dar Lin Maison – Ahmad TAMIM, EI, ${ADDR}, SIRET 938 397 502 00023, RCS Amiens. Contact : ${C.phoneDisplay}, ${C.email}.</p>
    <h2>2. Champ d'application</h2><p>Les présentes conditions s'appliquent à toute commande passée par un consommateur sur le site darlinmaison.fr.</p>
    <h2>3. Produits</h2><p>Linge de maison neuf, présenté avec photos et caractéristiques principales. Les couleurs peuvent légèrement varier selon l'écran. Offre valable dans la limite des stocks disponibles.</p>
    <h2>4. Prix</h2><p>Prix en euros, toutes taxes comprises, hors frais de livraison éventuels indiqués avant la validation. Les offres par lot (ex. 3 torchons pour 5 €) s'appliquent automatiquement au panier.</p>
    <h2>5. Commande</h2><p>Le client sélectionne ses articles, choisit le mode de réception, renseigne ses coordonnées et accepte les présentes CGV, puis valide sa commande sur le site. Le contrat est conclu à la confirmation écrite de Dar Lin Maison (disponibilité et total), envoyée par e-mail ou SMS.</p>
    <h2>6. Paiement</h2><p>Paiement en ligne par carte bancaire, Apple Pay ou Google Pay, traité de façon sécurisée par SumUp (Dar Lin Maison n'a jamais accès à vos données bancaires).</p>
    <h2>7. Réception</h2><p>Envoi en point relais Mondial Relay en France métropolitaine (${C.relayFee ? eur(C.relayFee) : "offert"} ; expédition sous 48 h ouvrées, livraison en 3 à 5 jours), ou livraison à domicile par Colissimo (${eur(C.colissimoFee)}, offerte dès ${eur(C.colissimoFreeFrom)} ; 2 jours ouvrés après expédition). Le risque de perte est transféré au client à la remise du colis.</p>
    <h2>8. Droit de rétractation</h2><p>Le client dispose de 14 jours à compter de la réception pour se rétracter sans motif (art. L221-18 du Code de la consommation), en informant Dar Lin Maison par e-mail. Les articles sont retournés neufs, non lavés et dans leur emballage d'origine. Le remboursement intervient sous 14 jours par le même moyen de paiement.</p>
    <h2>9. Garanties</h2><p>Les produits bénéficient de la garantie légale de conformité (art. L217-3 et suivants du Code de la consommation) pendant 2 ans à compter de la délivrance, et de la garantie des vices cachés (art. 1641 et suivants du Code civil).</p>
    <h2>10. Médiation</h2><p>En cas de litige non résolu, le client peut recourir gratuitement au médiateur de la consommation : ${TODO("nom et site du médiateur à compléter après adhésion")}. Plateforme européenne de règlement des litiges : ec.europa.eu/consumers/odr.</p>
    <h2>11. Données personnelles</h2><p>Voir la page <a href="#confidentialite">Confidentialité</a>.</p>
    <h2>12. Droit applicable</h2><p>Droit français. Tribunaux compétents selon les règles légales.</p>`),
  "confidentialite": () => textPage(t("privacy"), `
    <h2>Qui est responsable ?</h2><p>Ahmad TAMIM (Dar Lin Maison), ${ADDR}, ${C.email}.</p>
    <h2>Quelles données ?</h2><p>Uniquement ce que vous nous transmettez pour une commande : nom, téléphone, adresse de livraison et message éventuel. Ces informations nous parviennent via le formulaire de commande.</p>
    <p><b>Newsletter :</b> si vous vous inscrivez, nous conservons votre adresse e-mail et la date de votre consentement pour vous envoyer nos nouveautés et offres. Vous pouvez vous désinscrire à tout moment par simple e-mail à ${C.email} ou via le lien présent dans chaque message. L'adresse est supprimée au plus tard 3 ans après votre dernier contact.</p>
    <p><b>Avis clients :</b> si vous publiez un avis, votre prénom, la ville éventuelle, votre texte et votre photo éventuelle sont affichés publiquement sur le site. Écrivez-nous pour le faire retirer.</p>
    <h2>Pourquoi ?</h2><p>Préparer, livrer et suivre votre commande, et répondre à vos questions (exécution du contrat). Nous ne vendons ni ne louons vos données.</p>
    <h2>Combien de temps ?</h2><p>3 ans après notre dernier échange, puis suppression. Les pièces comptables sont conservées 10 ans comme l'exige la loi.</p>
    <h2>Hébergement et mesure d'audience</h2><p>Le site, les inscriptions à la newsletter et les avis sont hébergés par Cloudflare. Nous utilisons Cloudflare Web Analytics, une mesure d'audience sans cookie qui ne suit pas les visiteurs d'un site à l'autre, ainsi qu'un simple compteur anonyme (nombre de visites, de fiches vues et de paniers par jour), sans adresse IP ni identifiant.</p>
    <h2>Cookies</h2><p>Ce site n'utilise ni cookie publicitaire ni outil de suivi publicitaire. Votre panier, votre langue et les champs de commande sont gardés uniquement dans votre navigateur (stockage local) pour que vous ne les perdiez pas ; ils ne nous sont pas envoyés.</p>
    <h2>Vos droits</h2><p>Accès, rectification, effacement, opposition, limitation et portabilité : écrivez à ${C.email}. Vous pouvez aussi saisir la CNIL (cnil.fr).</p>`)
};
function textPage(title, html){
  return `<div class="wrap prose"><div class="page-head" style="padding-inline:0"><h1>${title}</h1></div>${lang!=="fr"&&t("legal_ar")?`<p class="ar-note">${t("legal_ar")}</p>`:""}<div dir="ltr" lang="fr" style="text-align:start">${html}</div></div>`;
}

function renderSearch(q){
  const n = s => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"");
  const qq = n(q);
  const res = P.filter(p => n([p.fr.name,p.fr.short,p.ar.name,p.ar.short,(p.en||{}).name||"",(p.en||{}).short||"",p.brand||"",...p.variants.map(v=>v.fr+" "+v.ar+" "+(v.en||""))].join(" ")).includes(qq));
  $("#view").innerHTML = `<div class="wrap"><div class="page-head"><h1 style="font-size:2.2rem">${esc(t("results",{q}))}</h1></div>${res.length?grid(res):`<p class="empty">${t("no_results")}</p>`}</div>`;
}

/* ---------- toast ---------- */
let tt;
function toast(msg){ const r = $("#toastRoot"); r.innerHTML = `<div class="toast">${esc(msg)}</div>`; clearTimeout(tt); tt = setTimeout(()=>{ r.innerHTML=""; }, 2200); }

/* ---------- routeur ---------- */
const TITLES = {best:"Nos best-sellers – Dar Lin Maison", accueil:"Linge de maison à Amiens, neuf de marque à petit prix | Dar Lin Maison", cadeaux:"Idées cadeaux de Noël – Dar Lin Maison"};
/* Comptage anonyme (aucun cookie, aucun identifiant) : visites, fiches vues, paniers, paiements lancés */
function hit(k){
  try{ if(navigator.webdriver || sessionStorage.getItem("dl_h_"+k)) return; sessionStorage.setItem("dl_h_"+k, "1"); }catch(e){ return; }
  const u = new URLSearchParams(location.search).get("utm_source") || "";
  fetch("/api/hit", {method:"POST", keepalive:true, headers:{"Content-Type":"application/json"}, body: JSON.stringify({k, u, r: document.referrer})}).catch(()=>{});
}
function route(){
  const pm = !location.hash && location.pathname.match(/^\/p\/([a-z0-9-]+)$/);
  const h = pm ? "p-" + pm[1] : (location.hash || "#accueil").slice(1) || "accueil";
  const v = $("#view"); let html = null;
  document.body.classList.toggle("buying", h.startsWith("p-") || h==="commande"); document.body.classList.toggle("ckout", h==="commande");
  const rvOpen = h==="avis" || h.startsWith("avis-");
  if(h==="accueil" || rvOpen) html = home();
  else if(CPAGES.find(x=>x.slug===h)){ const cp = CPAGES.find(x=>x.slug===h); html = `<div class="wrap prose"><div class="page-head" style="padding-inline:0"><h1>${esc(LBL(cp,"title"))}</h1></div>${md(LBL(cp,"body"))}</div>`; }
  else if(["affaires","tout","cadeaux","saison","best"].includes(h) || CATS.some(c=>c.id===h)) html = listing(h);
  else if(h.startsWith("p-")) html = product(h.slice(2));
  else if(h==="commande") html = checkout();
  else if(PAGES[h]) html = PAGES[h]();
  else if(h.startsWith("page-") && CPAGES.find(x=>x.slug===h.slice(5))){ const cp = CPAGES.find(x=>x.slug===h.slice(5)); html = `<div class="wrap prose"><div class="page-head" style="padding-inline:0"><h1>${esc(LBL(cp,"title"))}</h1></div>${md(LBL(cp,"body"))}</div>`; TITLES[h] = cp.title_fr + " – Dar Lin Maison"; }
  if(html===null){ html = home(); }
  v.innerHTML = html; if($("#dbg")) closeDrawer();
  document.querySelectorAll("[data-nav]").forEach(a => a.setAttribute("aria-current", a.dataset.nav===h ? "page" : "false"));
  const m = $("#mnav"); if(m) m.hidden = true;
  const sb = $("#searchBar"); if(sb && !sb.hidden && !$("#q").value) sb.hidden = true;
  bindProduct(); bindCheckout();
  hit("visite"); if(h.startsWith("p-")) hit("produit"); if(h==="commande" && cart.length) hit("commande");
  document.querySelectorAll("[data-rvform]").forEach(b => b.onclick = () => openReviewForm(b.dataset.rvform));
  const sel = $("#sortSel"); if(sel) sel.onchange = () => { store.set("dl_sort", sel.value); route(); };
  const ist = $("#inStock"); if(ist) ist.onchange = () => { store.set("dl_instock", ist.checked); const y = scrollY; route(); scrollTo(0,y); };
  const p = h.startsWith("p-") && byId(h.slice(2));
  if(!p){ productLD(null); setMeta("Couvertures, plaids, parures de draps, draps housse, serviettes et nappes neufs, de grandes marques à petits prix. Livraison offerte dès 15 € en point relais partout en France, retour 14 jours, paiement sécurisé.", "https://darlinmaison.fr/amb-hero.jpg"); }
  document.title = p ? `${p.fr.name} – ${shipFor(E.cents(p.price))===0 ? "Livraison offerte" : "Livraison dès "+eur(C.relayFee)} | Dar Lin Maison` : (TITLES[h] || "Linge de maison à Amiens, neuf de marque à petit prix | Dar Lin Maison");
  window.scrollTo(0,0);
  if(rvOpen){ const pid = h.startsWith("avis-") ? h.slice(5) : ""; setTimeout(() => openReviewForm(byId(pid) ? pid : ""), 50); }
}
/* ---------- newsletter ---------- */
function nlOpen(src){
  const r = $("#nlRoot"); if(!r) return;
  store.set("dl_nl", {t: Date.now(), s: "seen"});
  r.innerHTML = `<div class="nl-bg" id="nlbg"></div><div class="nl" role="dialog" aria-modal="true" aria-label="${t("nl_h")}">
    <div class="nl-img" style="background-image:url('${img(S.hero.image2 || S.hero.image1)}')"></div>
    <div class="nl-b"><button class="icon-btn nl-x" type="button" id="nlx" aria-label="${t("close")}">${I.close}</button>
      <div id="nlForm"><p class="nl-k">${T3("Offre de bienvenue","Welcome offer","عرض الترحيب")}</p><h2>${t("nl_h")}</h2><p>${t("nl_p")}</p><p class="nl-sm">${T3("Code valable dès 20 € d’achat.","Code valid from €20.","الكود صالح من ٢٠ €.")}</p>
      <form id="nlF" novalidate><label class="sr" for="nl-e">${t("nl_email")}</label><input id="nl-e" type="email" required autocomplete="email" placeholder="${t("nl_email")}" dir="ltr">
        <input type="text" id="nl-hp" tabindex="-1" autocomplete="off" style="position:absolute;left:-9999px" aria-hidden="true">
        <label class="nl-c"><input type="checkbox" id="nl-c"><span>${t("nl_consent")} <a href="#confidentialite">${t("privacy")}</a></span></label>
        <p class="note" id="nl-err" hidden style="color:var(--warn)">${t("nl_err")}</p>
        <button class="btn block" type="submit">${t("nl_btn")}</button></form></div>
    </div></div>`;
  const close = () => { r.innerHTML = ""; };
  $("#nlbg").onclick = close; $("#nlx").onclick = close;
  $("#nlF").onsubmit = async e => { e.preventDefault();
    const em = $("#nl-e").value.trim(), ok = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(em) && $("#nl-c").checked;
    if(!ok){ $("#nl-err").hidden = false; return; }
    try { const res = await fetch("/api/subscribe", {method:"POST", headers:{"content-type":"application/json"}, body: JSON.stringify({email: em, consent: true, lang, src, hp: $("#nl-hp").value})});
      const j = await res.json(); if(!j.ok) throw 0;
      store.set("dl_nl", {t: Date.now(), s: "sub"}); promoCode = j.code; store.set("dl_code", j.code);
      $("#nlForm").innerHTML = `<h2>${t("nl_done")}</h2><p class="nl-code" style="user-select:all">${esc(j.code)}</p><p>${t("nl_done_p")}</p><button class="btn ghost block" type="button" id="nlcp">${t("nl_copy")}</button>`;
      $("#nlcp").onclick = () => { try{ navigator.clipboard.writeText(j.code); toast("✓ " + j.code); }catch(_){} };
      const b = $("#nlbar"); if(b) b.remove();
    } catch(_){ $("#nl-err").hidden = false; }
  };
}
function nlInit(){
  const st = store.get("dl_nl", null);
  if(st && (st.s === "sub" || Date.now() - st.t < 30*864e5)) return;
  const busy = () => $("#nlRoot").innerHTML || $(".drawer") || location.hash === "#commande";
  if(matchMedia("(min-width: 768px)").matches){
    setTimeout(() => { if(!busy()) nlOpen("timer"); }, 9000);
    document.addEventListener("mouseout", function ex(e){ if(e.clientY <= 0 && !e.relatedTarget){ document.removeEventListener("mouseout", ex); if(!busy() && !store.get("dl_nl", null)) nlOpen("exit"); } });
  } else {
    let done = false; const go = src => { if(done || busy() || store.get("dl_nl", null)) return; done = true; nlOpen(src); };
    setTimeout(() => go("timer_m"), 10000);
    let lastY = scrollY, lastT = Date.now();
    addEventListener("scroll", function up(){ const y = scrollY, now = Date.now(); if(lastY - y > 600 && now - lastT < 400 && y > 0) { removeEventListener("scroll", up); go("exit_m"); } if(now - lastT > 150){ lastY = y; lastT = now; } }, {passive:true});
  }
}
window.addEventListener("hashchange", () => { const q = $("#q"); if(q) q.value = ""; route(); });
shell(); route(); nlInit(); payReturn();
};
