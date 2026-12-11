(function () {
  const STORAGE_KEY = "dipiu_lang";
  const DEFAULT_LANG = "en";

  const dict = {
    en: {
      // الرئيسية
      menu: "Menu",
      events: "Events",
      book: "Book",
      heroLine1: "A little taste of Italy.",
      heroLine2a: "A little",
      heroMore: "more",
      heroLine2b: "of everything.",
      hours: "8am → 12am",
      mostPopular: "the most popular",

      // تنقل
      backMenu: "Menu",
      backHome: "Home",
      cart: "Cart",

      // المنيو والمنتج
      menuTitle: "Dí piú MENU",
      categories: "the category ....",
      addToOrder: "Add to order",
      added: "Added {qty} × {name} to order",
      old: "S.Y old",
      new: "S.Y new",
      noItems: "No items in this category.",

      // السلة
      cartTitle: "Dí piú CART",
      items: "items",
      total: "Total",
      cartEmptyTitle: "Your cart is empty",
      cartEmptyText: "Add some delicious drinks first.",
      browseMenu: "Browse menu",
      chooseTable: "Choose your table",
      tableRequired: "Please choose a table first.",
      orderWhatsapp: "Order via WhatsApp",
      clearCart: "Clear cart",
      remove: "Remove",
      confirmClear: "Clear all items from your cart?",

      // الحجز
      bookTitle: "Dí piú BOOKING",
      bookSub: "Open daily 8am → 12am",
      bookName: "Your name",
      bookNamePh: "e.g. Ahmad",
      bookGuests: "Number of guests",
      bookDate: "Date",
      bookTime: "Time",
      bookNotes: "Notes (optional)",
      bookNotesPh: "Birthday, window seat, ...",
      bookSend: "Book via WhatsApp",
      errName: "Please enter your name.",
      errDate: "Please choose a date.",
      errTime: "Please choose a time.",
      errHours: "We are open from 8am to 12am.",
      errPast: "This time has already passed.",
    },
    ar: {
      menu: "القائمة",
      events: "الفعاليات",
      book: "احجز",
      heroLine1: "لمحة صغيرة من إيطاليا.",
      heroLine2a: "ولمسة",
      heroMore: "أكثر",
      heroLine2b: "من كل شي.",
      hours: "8 صباحاً → 12 منتصف الليل",
      mostPopular: "الأكثر طلباً",

      backMenu: "القائمة",
      backHome: "الرئيسية",
      cart: "السلة",

      menuTitle: "قائمة Dí piú",
      categories: "الأصناف ....",
      addToOrder: "أضف للطلب",
      added: "تمت إضافة {qty} × {name} للطلب",
      old: "ل.س قديم",
      new: "ل.س جديد",
      noItems: "ما في منتجات بهالصنف.",

      cartTitle: "سلة Dí piú",
      items: "منتجات",
      total: "المجموع",
      cartEmptyTitle: "السلة فاضية",
      cartEmptyText: "ضيف مشروبات لذيذة أول.",
      browseMenu: "تصفح القائمة",
      chooseTable: "اختر طاولتك",
      tableRequired: "لازم تختار طاولة أول.",
      orderWhatsapp: "اطلب عبر واتس اب",
      clearCart: "تفريغ السلة",
      remove: "حذف",
      confirmClear: "تفريغ كل المنتجات من السلة؟",

      bookTitle: "حجز Dí piú",
      bookSub: "مفتوح يومياً 8 صباحاً → 12 منتصف الليل",
      bookName: "الاسم",
      bookNamePh: "مثال: أحمد",
      bookGuests: "عدد الأشخاص",
      bookDate: "التاريخ",
      bookTime: "الساعة",
      bookNotes: "ملاحظات (اختياري)",
      bookNotesPh: "عيد ميلاد، جنب الشباك، ...",
      bookSend: "احجز عبر واتس اب",
      errName: "اكتب اسمك لو سمحت.",
      errDate: "اختر التاريخ.",
      errTime: "اختر الساعة.",
      errHours: "دوامنا من 8 صباحاً حتى 12 منتصف الليل.",
      errPast: "هالوقت مضى.",
    },
  };

  function getLang() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === "ar" || saved === "en") return saved;
    } catch (e) {}
    return DEFAULT_LANG;
  }

  const lang = getLang();

  function t(key, vars) {
    let text = (dict[lang] && dict[lang][key]) || dict.en[key] || key;
    if (vars) {
      Object.keys(vars).forEach(function (k) {
        text = text.replace("{" + k + "}", vars[k]);
      });
    }
    return text;
  }

  function pick(obj, field) {
    if (!obj) return "";
    return obj[field + "_" + lang] || obj[field] || "";
  }

  function applyStatic() {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";

    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      el.textContent = t(el.getAttribute("data-i18n"));
    });

    document.querySelectorAll("[data-i18n-placeholder]").forEach(function (el) {
      el.setAttribute("placeholder", t(el.getAttribute("data-i18n-placeholder")));
    });

    const toggle = document.getElementById("lang-toggle");
    if (toggle) {
      const label = document.getElementById("lang-label") || toggle;
      label.textContent = lang === "ar" ? "English" : "العربية";
      toggle.addEventListener("click", function () {
        try {
          localStorage.setItem(STORAGE_KEY, lang === "ar" ? "en" : "ar");
        } catch (e) {}
        location.reload();
      });
    }
  }

  window.i18n = { lang: lang, t: t, pick: pick };
  applyStatic();
})();
