import { sizeLabel } from "@/lib/product-sizes";

export type ShopLang = "ar" | "de";

const messages = {
  ar: {
    home: "الرئيسية",
    products: "جميع المنتجات",
    categories: "الفئات",
    wishlist: "المفضلة",
    cart: "السلة",
    search: "البحث",
    account: "الملف الشخصي",
    login: "تسجيل الدخول",
    menu: "القائمة",
    close: "إغلاق",
    register: "إنشاء حساب",
    footerShop: "المتجر",
    footerAccount: "الحساب",
    footerLegal: "قانوني",
    footerContact: "تواصل",
    rights: "جميع الحقوق محفوظة.",
    tagline: "أجود المنتجات العربية · Arabian Fine Foods",
    searchBtn: "بحث",
    addToCart: "أضف إلى السلة",
    added: "تمت الإضافة",
    outOfStock: "نفد من المخزون",
    wishlistAdd: "أضف إلى المفضلة",
    wishlistRemove: "إزالة من المفضلة",
    wishlistTitle: "المفضلة",
    wishlistEmpty: "قائمة المفضلة فارغة — اضغط على ♥ عند أي منتج",
    wishlistSaved: "منتج محفوظ",
    browse: "تصفح المنتجات",
    clearAll: "مسح الكل",
    cartTitle: "سلة التسوق",
    cartEmpty: "سلة التسوق فارغة",
    cartDiscover: "اكتشف مجموعتنا الفاخرة",
    shopNow: "تسوق الآن",
    wishlistItemsCount: "{count} منتج محفوظ",
    wishlistUnavailable: "غير متوفر حالياً",
    tryAgain: "إعادة المحاولة",
    errorTitle: "حدث خطأ غير متوقع",
    errorHint: "حاول مرة أخرى أو عد إلى الصفحة الرئيسية.",
    loggedOut: "تم تسجيل الخروج",
    checkout: "إتمام الشراء",
    whatsapp: "الطلب المباشر عبر الواتساب",
    searchPlaceholder: "ابحث عن منتج أو علامة...",
    searchLabel: "بحث عن منتج أو علامة تجارية",
    searchBrands: "العلامات التجارية",
    searchBrandHint: "عرض منتجات العلامة",
    searchError: "تعذر إكمال البحث. حاول مرة أخرى.",
    shopFilters: "تصفية",
    shopSort: "ترتيب",
    shopSortPriceAsc: "السعر: من الأقل للأعلى",
    shopSortPriceDesc: "السعر: من الأعلى للأقل",
    shopSortNameAz: "الاسم أبجدياً",
    shopSortNameAr: "الاسم بالعربية",
    shopCategory: "الفئة",
    shopBrand: "العلامة التجارية",
    shopPrice: "السعر",
    shopPriceMin: "الحد الأدنى",
    shopPriceMax: "الحد الأقصى",
    shopClearFilters: "مسح الفلاتر",
    shopResults: "{count} نتيجة",
    shopNoMatch: "لا توجد منتجات مطابقة للفلاتر.",
    shopOpenFilters: "فتح الفلاتر",
    shopCloseFilters: "إغلاق الفلاتر",
    shopAllCategories: "كل الفئات",
    shopAllBrands: "كل العلامات",
    shopActiveFilters: "فلاتر نشطة",
    mainNav: "التنقل الرئيسي",
    wishlistCount: "المفضلة، {count} منتج",
    cartCount: "سلة التسوق، {count} منتج",
    langSwitch: "Deutsch",
    homeOffers: "عروض خاصة",
    homeBestsellers: "الأكثر مبيعاً",
    homeLatest: "أحدث المنتجات",
    homeFeatured: "عروض ومنتجات",
    shopByCategory: "تسوق على حسب الفئة",
    quickSearch: "بحث سريع",
    slidePrev: "الشريحة السابقة",
    slideNext: "الشريحة التالية",
    slideOf: "الشريحة {n}",
    slideXofY: "الشريحة {n} من {total}",
    bannerCarousel: "العروض المميزة",
    buyNow: "شراء · {total}",
    buyDialogTitle: "كيف تريد إتمام طلبك؟",
    buyDialogHint: "المجموع {total}. لا يتم خصم أي مبلغ عبر الإنترنت.",
    optWhatsappDesc: "أرسل طلبك مباشرة عبر واتساب، ونؤكد لك التوفر والسعر.",
    optCallbackTitle: "طلب عرض سعر أو اتصال",
    optCallbackDesc: "اترك بيانات الاتصال وسنتواصل معك بعرض سعر.",
    optDeliveryDesc: "تحقق من الرمز البريدي ثم أرسل طلب التوصيل.",
    continueBtn: "متابعة",
    backBtn: "رجوع",
    payByCard: "أو الدفع بالبطاقة عبر الإنترنت",
    emailOptional: "البريد الإلكتروني (اختياري)",
    streetOptional: "الشارع ورقم المنزل (اختياري)",
    companyOptional: "اسم المحل (اختياري)",
    orderNoteOptional: "ملاحظات على الطلبية (اختياري)",
    postalCodeLabel: "الرمز البريدي",
    cityLabel: "المدينة",
    privacyLabel: "الخصوصية",
    termsLabel: "الشروط والأحكام",
    imprintLabel: "بيانات الناشر",
    productFallback: "منتج",
    withdrawalLabel: "حق الإلغاء",
    countryGermany: "ألمانيا",
    phoneHint: "رقم الهاتف مطلوب (6 أرقام على الأقل).",
    inquiryFailed: "تعذر حفظ الطلب. يرجى المحاولة مرة أخرى.",
    expandSubcategories: "إظهار الفئات الفرعية لـ {name}",
    collapseSubcategories: "إخفاء الفئات الفرعية لـ {name}",
    imageNext: "الصورة التالية",
    imagePrev: "الصورة السابقة",
    productImages: "صور المنتج",
    notFoundTitle: "الصفحة غير موجودة",
    notFoundBody: "عذراً، لم نتمكن من العثور على الصفحة المطلوبة",
    pagePrev: "السابق",
    pageNext: "التالي",
    pageOf: "صفحة {page} من {pages}",
    pageLabel: "الصفحة {n}",
    brandPartners: "علاماتنا التجارية",
    brandProducts: "منتجات {brand}",
    brandEmpty: "لا توجد منتجات لهذه العلامة حالياً.",
    brandViewAll: "كل منتجات {brand}",
    brandLabel: "العلامة التجارية",
    downloadImage: "تنزيل الصورة",
    allCategories: "جميع الفئات",
    noCategories: "لا توجد فئات",
    allProducts: "جميع المنتجات",
    productCount: "{count} منتج",
    noProducts: "لا توجد منتجات لعرضها حالياً.",
    deliveryTitle: "التوصيل إلى المنزل (ضمن نطاق 30 كم)",
    deliveryHint: "خدمة التوصيل الخاصة بنا ضمن 30 كم من 71032 بوبلينغن.",
    deliveryQuery: "الرمز البريدي أو اسم المدينة",
    deliveryPlaceholder: "71032 أو Böblingen أو 71032 Böblingen",
    deliveryNotFound: "لم يتم العثور على هذا الموقع أو الرمز البريدي. يرجى التحقق من المدخلات.",
    deliveryOutside: "هذا الموقع خارج نطاق خدمة التوصيل الخاصة بنا (الحد الأقصى 30 كم من بوبلينغن).",
    deliveryOk: "التوصيل متاح إلى هذا الموقع!",
    deliverySend: "إرسال طلب التوصيل عبر الواتساب",
    acceptLegal: "أوافق على الشروط والأحكام وسياسة الخصوصية.",
    acceptContact: "أوافق على التواصل معي عبر الهاتف أو الواتساب.",
    quoteTitle: "عرض السعر وملخص الطلب",
    deliveryPdfTitle: "عرض السعر وطلب التوصيل",
    invoiceTitle: "فاتورة",
    requestThanksTitle: "شكراً لطلبك!",
    requestThanksBody: "سنتواصل معك قريباً.",
    whatsappOpenedTitle: "خطوة أخيرة: أرسل الرسالة في واتساب",
    whatsappOpenedBody: "فتحنا واتساب مع طلبك. يصلنا الطلب فقط بعد أن تضغط على إرسال في واتساب.",
    whatsappOpenAgain: "فتح واتساب مرة أخرى",
    requestReference: "رقم الطلب المحفوظ: {ref}",
    firstName: "الاسم",
    lastName: "اسم العائلة",
    phone: "رقم الهاتف",
    street: "الشارع",
    houseNumber: "رقم المنزل",
    offerTitle: "أدخل بيانات الاتصال واطلب عرض سعر",
    requestOffer: "طلب عرض سعر",
    subcategories: "الفئات الفرعية",
    saleCategory: "العروض",
    searchResults: "نتائج البحث: «{query}»",
    searchEmpty: "لا توجد نتائج.",
    checkoutTitle: "إتمام الشراء",
    orderSummary: "ملخص الطلب",
    payNow: "ادفع الآن · {total}",
    paying: "جاري التحويل...",
    backToCart: "العودة إلى السلة",
    checkoutDisabledTitle: "الدفع بالبطاقة غير متاح حالياً",
    checkoutDisabledBody: "أرسل طلبك من السلة عبر واتساب أو اطلب اتصالاً، وسنؤكد طلبك معك مباشرة.",
    backToShop: "العودة للتسوق",
    noCheckoutItems: "لا توجد منتجات للدفع",
    loading: "جاري التحميل...",
    checkoutSecure: "الدفع الآمن عبر Stripe · الأسعار شاملة ضريبة القيمة المضافة",
    stripeRedirect: "جاري التحويل إلى الدفع الآمن…",
    stripeError: "حدث خطأ أثناء الدفع",
    stripeConnectError: "تعذر الاتصال بخدمة الدفع",
    freeShipYes: "لديك شحن مجاني!",
    freeShipRemaining: "باقي {amount} للشحن المجاني",
    freeShipHint: "الشحن المجاني ابتداءً من {amount}",
    shippingProgress: "تقدم الشحن المجاني",
    discountLabel: "رمز الخصم",
    discountApply: "تطبيق",
    discountInvalid: "رمز الخصم غير صالح",
    discountEmpty: "الرجاء إدخال رمز الخصم",
    discountApplied: "تم تطبيق الخصم: −{amount}",
    discountFail: "تعذر التحقق من الرمز",
    discountRemove: "إزالة رمز الخصم",
    subtotal: "المجموع الفرعي",
    discountRow: "الخصم ({code})",
    shippingWeight: "وزن الشحن",
    shippingFree: "الشحن (مجاني)",
    shippingPaid: "الشحن (حسب الوزن)",
    total: "الإجمالي",
    vatNote: "شامل {food} ضريبة (7٪ مواد غذائية){shipping}",
    vatShipping: " و {amount} ضريبة (19٪ شحن)",
    vatIncluded: "شامل {rate}٪ ضريبة",
    youSave: "وفر {amount}",
    thanksTitle: "شكراً لطلبك!",
    thanksBody:
      "تم استلام طلبك بنجاح. ستتلقى تأكيداً عبر البريد الإلكتروني. يمكنك متابعة طلبك وتنزيل الفاتورة من حسابك.",
    myOrders: "طلباتي",
    backHome: "العودة للرئيسية",
    outShort: "نفد",
    lowStock: "متبقي {count}",
    inStock: "متوفر",
    qtyLabel: "الكمية",
    qtyDecrease: "تقليل الكمية",
    qtyIncrease: "زيادة الكمية",
    removeItem: "حذف",
    desc: "الوصف",
    ingredients: "المكونات",
    allergens: "مسببات الحساسية",
    legalPack: "التعبئة والسعر الأساسي",
    netWeight: "صافي الوزن: {value} {unit}",
    basePrice: "السعر الأساسي: {value}",
    chooseSize: "اختر الحجم",
    priceFrom: "من",
    bestBefore: "الحد الأدنى للصلاحية: {value}",
    wishlistAddedToast: "أضيف إلى المفضلة",
    wishlistRemovedToast: "تمت الإزالة من المفضلة",
    wishlistError: "تعذر الحفظ في المفضلة",
    halal: "حلال",
    organic: "عضوي",
    trustBadgesLabel: "مزايا التسوق",
    trustSecure: "دفع آمن",
    trustShipping: "شحن سريع",
    trustFresh: "ضمان الطزاجة",
    searchViewAll: "عرض كل النتائج لـ «{query}»",
    searchNoHits: "لا توجد نتائج لـ «{query}»",
  },
  de: {
    home: "Start",
    products: "Alle Produkte",
    categories: "Kategorien",
    wishlist: "Merkliste",
    cart: "Warenkorb",
    search: "Suche",
    account: "Konto",
    login: "Anmelden",
    menu: "Menü",
    close: "Schließen",
    register: "Konto erstellen",
    footerShop: "Shop",
    footerAccount: "Konto",
    footerLegal: "Rechtliches",
    footerContact: "Kontakt",
    rights: "Alle Rechte vorbehalten.",
    tagline: "Arabische Feinkost · Arabian Fine Foods",
    searchBtn: "Suche",
    addToCart: "In den Warenkorb",
    added: "Hinzugefügt",
    outOfStock: "Ausverkauft",
    wishlistAdd: "Zur Merkliste",
    wishlistRemove: "Aus Merkliste entfernen",
    wishlistTitle: "Merkliste",
    wishlistEmpty: "Die Merkliste ist leer — tippe auf das Herz bei einem Produkt.",
    wishlistSaved: "Gespeichertes Produkt",
    browse: "Produkte ansehen",
    clearAll: "Alles entfernen",
    cartTitle: "Warenkorb",
    cartEmpty: "Der Warenkorb ist leer",
    cartDiscover: "Entdecke unser Sortiment",
    shopNow: "Jetzt einkaufen",
    wishlistItemsCount: "{count} gespeicherte Produkte",
    wishlistUnavailable: "Aktuell nicht verfügbar",
    tryAgain: "Erneut versuchen",
    errorTitle: "Etwas ist schiefgelaufen",
    errorHint: "Bitte versuche es erneut oder kehre zur Startseite zurück.",
    loggedOut: "Abgemeldet",
    checkout: "Zur Kasse",
    whatsapp: "Per WhatsApp bestellen",
    searchPlaceholder: "Produkt oder Marke suchen...",
    searchLabel: "Produkt oder Marke suchen",
    searchBrands: "Marken",
    searchBrandHint: "Produkte der Marke anzeigen",
    searchError: "Suche fehlgeschlagen. Bitte erneut versuchen.",
    shopFilters: "Filter",
    shopSort: "Sortierung",
    shopSortPriceAsc: "Preis: aufsteigend",
    shopSortPriceDesc: "Preis: absteigend",
    shopSortNameAz: "Name A–Z",
    shopSortNameAr: "Name (Arabisch)",
    shopCategory: "Kategorie",
    shopBrand: "Marke",
    shopPrice: "Preis",
    shopPriceMin: "Min.",
    shopPriceMax: "Max.",
    shopClearFilters: "Filter zurücksetzen",
    shopResults: "{count} Ergebnisse",
    shopNoMatch: "Keine Produkte passen zu den Filtern.",
    shopOpenFilters: "Filter öffnen",
    shopCloseFilters: "Filter schließen",
    shopAllCategories: "Alle Kategorien",
    shopAllBrands: "Alle Marken",
    shopActiveFilters: "Aktive Filter",
    mainNav: "Hauptnavigation",
    wishlistCount: "Merkliste, {count} Produkte",
    cartCount: "Warenkorb, {count} Produkte",
    langSwitch: "العربية",
    homeOffers: "Angebote",
    homeBestsellers: "Bestseller",
    homeLatest: "Neueste Produkte",
    homeFeatured: "Angebote & Produkte",
    shopByCategory: "Nach Kategorie einkaufen",
    quickSearch: "Schnellsuche",
    slidePrev: "Vorherige Folie",
    slideNext: "Nächste Folie",
    slideOf: "Folie {n}",
    slideXofY: "Folie {n} von {total}",
    bannerCarousel: "Aktionen",
    buyNow: "Kaufen · {total}",
    buyDialogTitle: "Wie möchtest du bestellen?",
    buyDialogHint: "Summe {total}. Es wird nichts online abgebucht.",
    optWhatsappDesc: "Bestellung direkt per WhatsApp senden – wir bestätigen Verfügbarkeit und Preis.",
    optCallbackTitle: "Angebot oder Rückruf anfordern",
    optCallbackDesc: "Kontaktdaten hinterlassen – wir melden uns mit einem Angebot.",
    optDeliveryDesc: "PLZ prüfen und Lieferanfrage senden.",
    continueBtn: "Weiter",
    backBtn: "Zurück",
    payByCard: "oder online mit Karte bezahlen",
    emailOptional: "E-Mail (optional)",
    streetOptional: "Straße und Hausnummer (optional)",
    companyOptional: "Name des Geschäfts (optional)",
    orderNoteOptional: "Hinweis zur Bestellung (optional)",
    postalCodeLabel: "PLZ",
    cityLabel: "Ort",
    privacyLabel: "Datenschutz",
    termsLabel: "AGB",
    imprintLabel: "Impressum",
    productFallback: "Produkt",
    withdrawalLabel: "Widerruf",
    countryGermany: "Deutschland",
    phoneHint: "Telefonnummer erforderlich (mind. 6 Ziffern).",
    inquiryFailed: "Anfrage konnte nicht gespeichert werden. Bitte erneut versuchen.",
    expandSubcategories: "Unterkategorien von {name} anzeigen",
    collapseSubcategories: "Unterkategorien von {name} ausblenden",
    imageNext: "Nächstes Bild",
    imagePrev: "Vorheriges Bild",
    productImages: "Produktbilder",
    notFoundTitle: "Seite nicht gefunden",
    notFoundBody: "Die gesuchte Seite konnte leider nicht gefunden werden.",
    pagePrev: "Vorherige",
    pageNext: "Nächste",
    pageOf: "Seite {page} von {pages}",
    pageLabel: "Seite {n}",
    brandPartners: "Unsere Marken",
    brandProducts: "Produkte von {brand}",
    brandEmpty: "Für diese Marke sind derzeit keine Produkte vorhanden.",
    brandViewAll: "Alle Produkte von {brand}",
    brandLabel: "Marke",
    downloadImage: "Bild herunterladen",
    allCategories: "Alle Kategorien",
    noCategories: "Keine Kategorien",
    allProducts: "Alle Produkte",
    productCount: "{count} Produkte",
    noProducts: "Zurzeit sind keine Produkte vorhanden.",
    deliveryTitle: "Lieferung nach Hause (30 km)",
    deliveryHint: "Eigener Lieferservice im Umkreis von 30 km ab 71032 Böblingen.",
    deliveryQuery: "Ort oder Postleitzahl",
    deliveryPlaceholder: "71032, Böblingen oder 71032 Böblingen",
    deliveryNotFound: "Dieser Ort oder diese Postleitzahl konnte nicht gefunden werden. Bitte überprüfe deine Eingabe noch einmal.",
    deliveryOutside: "Dieser Ort liegt außerhalb unseres eigenen Lieferservice-Radius (max. 30 km ab Böblingen).",
    deliveryOk: "Lieferung an diesen Ort möglich!",
    deliverySend: "Lieferanfrage per WhatsApp senden",
    acceptLegal: "Ich akzeptiere die AGB und die Datenschutzbedingungen.",
    acceptContact: "Ich bin einverstanden, per Telefon oder WhatsApp kontaktiert zu werden.",
    quoteTitle: "Preisvorschlag / Bestellübersicht",
    deliveryPdfTitle: "Preisvorschlag & Lieferanfrage",
    invoiceTitle: "Rechnung",
    requestThanksTitle: "Vielen Dank für Ihre Anfrage!",
    requestThanksBody: "Wir melden uns in Kürze bei Ihnen.",
    whatsappOpenedTitle: "Letzter Schritt: Nachricht in WhatsApp senden",
    whatsappOpenedBody: "WhatsApp wurde mit deiner Bestellung geöffnet. Die Bestellung erreicht uns erst, wenn du die Nachricht dort absendest.",
    whatsappOpenAgain: "WhatsApp erneut öffnen",
    requestReference: "Gespeicherte Anfrage-Nr.: {ref}",
    firstName: "Vorname",
    lastName: "Nachname",
    phone: "Telefonnummer",
    street: "Straße",
    houseNumber: "Hausnummer",
    offerTitle: "Kontaktdaten eingeben und Angebot anfordern",
    requestOffer: "Angebot anfordern",
    subcategories: "Unterkategorien",
    saleCategory: "Angebote",
    searchResults: "Suchergebnisse: „{query}“",
    searchEmpty: "Keine Treffer.",
    checkoutTitle: "Kasse",
    orderSummary: "Bestellübersicht",
    payNow: "Jetzt zahlen · {total}",
    paying: "Weiterleitung…",
    backToCart: "Zurück zum Warenkorb",
    checkoutDisabledTitle: "Kartenzahlung derzeit nicht verfügbar",
    checkoutDisabledBody: "Sende deine Bestellung aus dem Warenkorb per WhatsApp oder als Rückruf-Anfrage – wir bestätigen sie direkt mit dir.",
    backToShop: "Weiter einkaufen",
    noCheckoutItems: "Keine Artikel zur Kasse",
    loading: "Wird geladen…",
    checkoutSecure: "Sichere Zahlung über Stripe · Preise inkl. MwSt.",
    stripeRedirect: "Weiterleitung zur sicheren Zahlung…",
    stripeError: "Fehler beim Bezahlen",
    stripeConnectError: "Zahlungsdienst nicht erreichbar",
    freeShipYes: "Du hast kostenlosen Versand!",
    freeShipRemaining: "Noch {amount} bis zum kostenlosen Versand",
    freeShipHint: "Kostenloser Versand ab {amount}",
    shippingProgress: "Fortschritt Gratisversand",
    discountLabel: "Gutscheincode",
    discountApply: "Einlösen",
    discountInvalid: "Gutscheincode ungültig",
    discountEmpty: "Bitte einen Code eingeben",
    discountApplied: "Rabatt angewendet: −{amount}",
    discountFail: "Code konnte nicht geprüft werden",
    discountRemove: "Gutscheincode entfernen",
    subtotal: "Zwischensumme",
    discountRow: "Rabatt ({code})",
    shippingWeight: "Versandgewicht",
    shippingFree: "Versand (kostenlos)",
    shippingPaid: "Versand (nach Gewicht)",
    total: "Gesamt",
    vatNote: "inkl. {food} MwSt. (7 % Lebensmittel){shipping}",
    vatShipping: " und {amount} MwSt. (19 % Versand)",
    vatIncluded: "inkl. {rate} % MwSt.",
    youSave: "Sie sparen {amount}",
    thanksTitle: "Danke für deine Bestellung!",
    thanksBody:
      "Deine Bestellung ist eingegangen. Du erhältst eine Bestätigung per E-Mail. Bestellung und Rechnung findest du in deinem Konto.",
    myOrders: "Meine Bestellungen",
    backHome: "Zur Startseite",
    outShort: "Ausverkauft",
    lowStock: "Noch {count}",
    inStock: "Auf Lager",
    qtyLabel: "Menge",
    qtyDecrease: "Menge verringern",
    qtyIncrease: "Menge erhöhen",
    removeItem: "Entfernen",
    desc: "Beschreibung",
    ingredients: "Zutaten",
    allergens: "Allergene",
    legalPack: "Füllmenge & Grundpreis",
    netWeight: "Nettofüllmenge: {value} {unit}",
    basePrice: "Grundpreis: {value}",
    chooseSize: "Größe wählen",
    priceFrom: "ab",
    bestBefore: "Mindesthaltbarkeit: {value}",
    wishlistAddedToast: "Zur Merkliste hinzugefügt",
    wishlistRemovedToast: "Aus der Merkliste entfernt",
    wishlistError: "Merkliste konnte nicht gespeichert werden",
    halal: "Halal",
    organic: "Bio",
    trustBadgesLabel: "Vertrauenssignale",
    trustSecure: "Sicherer Checkout",
    trustShipping: "Schnelle Lieferung",
    trustFresh: "Frischegarantie",
    searchViewAll: "Alle Ergebnisse für „{query}“",
    searchNoHits: "Keine Treffer für „{query}“",
  },
} as const;

export type ShopMsgKey = keyof (typeof messages)["de"];

/** Vom Admin überschriebene Kundentexte (nur Arabisch, site_settings → site.shopTexts). */
export type ShopTextOverrides = Partial<Record<ShopMsgKey, string>>;

export const SHOP_TEXT_MAX_LENGTH = 500;

/** Alle Text-Schlüssel mit arabischem Standard und deutscher Übersetzung (Admin-Editor). */
export function shopTextCatalog(): { key: ShopMsgKey; ar: string; de: string }[] {
  return (Object.keys(messages.de) as ShopMsgKey[]).map((key) => ({
    key,
    ar: messages.ar[key],
    de: messages.de[key],
  }));
}

/** Nur bekannte Schlüssel, nur nicht-leere Strings, Länge begrenzt. */
export function sanitizeShopTexts(input: unknown): ShopTextOverrides {
  if (!input || typeof input !== "object" || Array.isArray(input)) return {};
  const out: ShopTextOverrides = {};
  for (const [key, value] of Object.entries(input as Record<string, unknown>)) {
    if (!(key in messages.ar) || typeof value !== "string") continue;
    const text = value.trim().slice(0, SHOP_TEXT_MAX_LENGTH);
    if (text && text !== messages.ar[key as ShopMsgKey]) {
      out[key as ShopMsgKey] = text;
    }
  }
  return out;
}

export function shopText(
  lang: ShopLang,
  key: ShopMsgKey,
  vars?: Record<string, string | number>,
  overrides?: ShopTextOverrides
): string {
  let text: string =
    (lang === "ar" ? overrides?.[key]?.trim() : "") || messages[lang][key];
  if (vars) {
    for (const [name, value] of Object.entries(vars)) {
      text = text.replaceAll(`{${name}}`, String(value));
    }
  }
  return text;
}

const ARABIC = /[\u0600-\u06FF]/;

export function productTitle(
  lang: ShopLang,
  product: {
    name: string;
    nameDe?: string | null;
    sizeGroup?: string;
    weightValue?: number | null;
    weightUnit?: string;
  }
): string {
  const ar = product.name?.trim() || "";
  const de = product.nameDe?.trim() || "";
  const title = lang === "de" ? de || ar : ar || de;
  // Mehrere Größen: Warenkorb, WhatsApp und Rechnung müssen die gewählte Größe nennen.
  const size = product.sizeGroup ? sizeLabel(lang, product) : "";
  return size ? `${title} – ${size}` : title;
}

export function categoryTitle(
  lang: ShopLang,
  category: { id?: string; name: string; nameEn?: string | null }
): string {
  if (category.id === "all") return shopText(lang, "allProducts");
  if (category.id === "sale") return shopText(lang, "saleCategory");
  const ar = category.name?.trim() || "";
  const de = category.nameEn?.trim() || "";
  if (lang === "de") return de || ar;
  return ar || de;
}

export function slideTitle(
  lang: ShopLang,
  slide: {
    title: string;
    titleAr?: string | null;
    titleDe?: string | null;
  }
): string {
  const ar = (slide.titleAr || slide.title || "").trim();
  const de = (slide.titleDe || "").trim();
  if (lang === "de") return de || ar;
  return ar || de;
}

export function slideSubtitle(
  lang: ShopLang,
  slide: {
    subtitle: string;
    subtitleAr?: string | null;
    subtitleDe?: string | null;
  }
): string {
  const ar = (slide.subtitleAr || slide.subtitle || "").trim();
  const de = (slide.subtitleDe || "").trim();
  if (lang === "de") return de || ar;
  return ar || de;
}

/** Picks the paragraph written in the active language when both scripts are stored. */
export function localizedField(
  lang: ShopLang,
  text: string | null | undefined
): string {
  const raw = (text ?? "").trim();
  if (!raw) return "";
  const chunks = raw
    .split(/\n-{3,}\n|\n\|\|\n|\n{2,}/)
    .map((part) => part.trim())
    .filter(Boolean);
  if (chunks.length < 2) return raw;
  const arabic = chunks.filter((part) => ARABIC.test(part));
  const german = chunks.filter((part) => !ARABIC.test(part));
  if (!arabic.length || !german.length) return raw;
  return (lang === "de" ? german : arabic).join("\n\n");
}
