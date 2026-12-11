(function () {
  const CFG = window.DIPIU || {};
  const tr = function (k) {
    return window.i18n ? i18n.t(k) : k;
  };
  const CART_KEY = "dipiu_cart";
  const FAV_KEY = "dipiu_favs";

  /* ---------- أعلام إيطاليا ---------- */
  const FLAGS = {
    r: {
      colors: [
        ["#006837", "#009246", "#005a2f"],
        ["#e5e7eb", "#ffffff", "#d1d5db"],
        ["#991b1b", "#ce2b37", "#7f1d1d"],
      ],
      paths: ["M0 10 C 35 2, 65 24, 110 12 C 155 0, 185 20, 220 8 L 220 20 C 185 32, 155 12, 110 24 C 65 36, 35 14, 0 22 Z", "M0 22 C 35 14, 65 36, 110 24 C 155 12, 185 32, 220 20 L 220 32 C 185 44, 155 24, 110 36 C 65 48, 35 26, 0 34 Z", "M0 34 C 35 26, 65 48, 110 36 C 155 24, 185 44, 220 32 L 220 44 C 185 56, 155 36, 110 48 C 65 60, 35 38, 0 46 Z"],
    },
    l: {
      colors: [
        ["#005a2f", "#009246", "#006837"],
        ["#d1d5db", "#ffffff", "#e5e7eb"],
        ["#7f1d1d", "#ce2b37", "#991b1b"],
      ],
      paths: ["M0 8 C 35 20, 65 0, 110 12 C 155 24, 185 2, 220 10 L 220 22 C 185 14, 155 36, 110 24 C 65 12, 35 32, 0 20 Z", "M0 20 C 35 32, 65 12, 110 24 C 155 36, 185 14, 220 22 L 220 34 C 185 26, 155 48, 110 36 C 65 24, 35 44, 0 32 Z", "M0 32 C 35 44, 65 24, 110 36 C 155 48, 185 26, 220 34 L 220 46 C 185 38, 155 60, 110 48 C 65 36, 35 56, 0 44 Z"],
    },
  };

  function buildFlag(side) {
    const f = FLAGS[side];
    let defs = "";
    let shapes = "";
    f.colors.forEach(function (stops, i) {
      const id = "flag-" + side + "-" + i;
      defs += '<linearGradient id="' + id + '" x1="0%" y1="0%" x2="100%" y2="0%">' + '<stop offset="0%" stop-color="' + stops[0] + '"/>' + '<stop offset="50%" stop-color="' + stops[1] + '"/>' + '<stop offset="100%" stop-color="' + stops[2] + '"/></linearGradient>';
      shapes += '<path d="' + f.paths[i] + '" fill="url(#' + id + ')"/>';
    });
    return '<svg viewBox="0 0 220 56" aria-label="Italy flag" role="img"><defs>' + defs + "</defs>" + shapes + "</svg>";
  }

  document.querySelectorAll("[data-flag]").forEach(function (el) {
    el.innerHTML = buildFlag(el.getAttribute("data-flag"));
  });

  /* ---------- تخزين ---------- */
  function readList(key) {
    try {
      const d = JSON.parse(localStorage.getItem(key) || "[]");
      return Array.isArray(d) ? d : [];
    } catch (e) {
      return [];
    }
  }

  function writeList(key, list) {
    try {
      localStorage.setItem(key, JSON.stringify(list));
    } catch (e) {}
  }

  /* ---------- العدادات ---------- */
  function refreshBadges() {
    const cartN = readList(CART_KEY).reduce(function (s, i) {
      return s + Number(i.qty || 1);
    }, 0);
    const favN = readList(FAV_KEY).length;

    const cartEl = document.getElementById("cart-count");
    if (cartEl) cartEl.textContent = cartN;

    document.querySelectorAll("[data-cart-count]").forEach(function (el) {
      el.textContent = cartN;
      el.style.display = cartN ? "" : "none";
    });
    document.querySelectorAll("[data-fav-count]").forEach(function (el) {
      el.textContent = favN;
      el.style.display = favN ? "" : "none";
    });
  }

  /* ---------- المفضلة ---------- */
  function favIndex(list, cat, id) {
    return list.findIndex(function (f) {
      return String(f.id) === String(id) && f.category === cat;
    });
  }

  const Favs = {
    list: function () {
      return readList(FAV_KEY);
    },
    has: function (cat, id) {
      return favIndex(readList(FAV_KEY), cat, id) > -1;
    },
    toggle: function (product, cat) {
      const list = readList(FAV_KEY);
      const i = favIndex(list, cat, product.id);
      if (i > -1) {
        list.splice(i, 1);
      } else {
        list.push({
          id: product.id,
          category: cat,
          name: product.name || "",
          name_ar: product.name_ar || "",
          descreption: product.descreption || product.description || "",
          descreption_ar: product.descreption_ar || "",
          Price: product.Price || product.price || 0,
          imgUrl: product.imgUrl || "",
        });
      }
      writeList(FAV_KEY, list);
      refreshBadges();
      return i === -1;
    },
  };

  function heartButton(product, cat, onChange) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "heart-btn";

    function paint() {
      const on = Favs.has(cat, product.id);
      btn.classList.toggle("is-fav", on);
      btn.innerHTML = '<i class="' + (on ? "fa-solid" : "fa-regular") + ' fa-heart"></i>';
      btn.setAttribute("aria-label", tr(on ? "removeFav" : "addFav"));
      btn.setAttribute("aria-pressed", on ? "true" : "false");
    }

    btn.addEventListener("click", function (e) {
      e.preventDefault();
      e.stopPropagation();
      Favs.toggle(product, cat);
      paint();
      if (onChange) onChange();
    });

    paint();
    return btn;
  }

  /* ---------- مكوّنات المنتج ---------- */
  function el(tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = text;
    return n;
  }

  function priceBox(oldPrice, newPrice) {
    const box = el("div", "price-box");
    [
      ["new", newPrice, "priceNew"],
      ["old", oldPrice, "priceOld"],
    ].forEach(function (row) {
      const item = el("div", "price-item price-item--" + row[0]);
      item.appendChild(el("span", "price-label", tr(row[2])));
      const val = el("span", "price-value", Number(row[1]).toLocaleString());
      val.appendChild(el("span", "price-cur", tr("sy")));
      item.appendChild(val);
      box.appendChild(item);
    });
    return box;
  }

  function productCard(product, cat, onFavChange) {
    const oldPrice = Number(product.Price || product.price) || 0;
    const newPrice = oldPrice / 100;

    const card = el("div", "product cursor-pointer overflow-hidden rounded-2xl border border-[#e7d8c9] bg-[#faf4ee] text-[#211108] shadow-sm transition hover:-translate-y-0.5 hover:shadow-md");

    const img = el("img", "h-44 w-full object-cover");
    img.src = product.imgUrl || "";
    img.alt = i18n.pick(product, "name") || "Product";

    const body = el("div", "p-4 text-center");
    body.appendChild(el("h3", "font-serif text-lg font-bold capitalize text-[#211108]", i18n.pick(product, "name")));
    body.appendChild(el("p", "mt-1 min-h-5 text-xs text-[#6e5848]", i18n.pick(product, "descreption") || product.description || ""));
    body.appendChild(priceBox(oldPrice, newPrice));

    card.appendChild(img);
    card.appendChild(body);
    card.appendChild(heartButton(product, cat, onFavChange));

    card.addEventListener("click", function () {
      window.location.href = "./product.html?category=" + encodeURIComponent(cat) + "&id=" + encodeURIComponent(product.id);
    });

    return card;
  }

  /* ---------- القائمة الجانبية ---------- */
  function buildDrawer() {
    const lat = CFG.MAP_LAT;
    const lng = CFG.MAP_LNG;
    const mapsUrl = CFG.MAPS_URL || "https://www.google.com/maps/search/?api=1&query=" + lat + "," + lng;
    const embedUrl = "https://maps.google.com/maps?q=" + lat + "," + lng + "&z=16&output=embed&hl=" + i18n.lang;
    const waUrl = "https://wa.me/" + (CFG.WHATSAPP_NUMBER || "");
    const page = location.pathname.split("/").pop() || "index.html";

    const nav = [
      ["./index.html", "fa-solid fa-house", "backHome", ""],
      ["./menu.html", "fa-solid fa-mug-hot", "menu", ""],
      ["./events.html", "fa-solid fa-champagne-glasses", "events", ""],
      ["./book.html", "fa-regular fa-calendar-check", "book", ""],
      ["./favorites.html", "fa-solid fa-heart", "favorites", "data-fav-count"],
      ["./cart.html", "fa-solid fa-cart-shopping", "cart", "data-cart-count"],
    ];

    const navHtml = nav
      .map(function (n) {
        const current = n[0].replace("./", "") === page ? " is-current" : "";
        const badge = n[3] ? '<span class="badge" ' + n[3] + ">0</span>" : "";
        return '<a class="drawer__link' + current + '" href="' + n[0] + '"><i class="' + n[1] + '"></i><span>' + tr(n[2]) + "</span>" + badge + "</a>";
      })
      .join("");

    const wrap = document.createElement("div");
    wrap.innerHTML = '<div class="drawer-overlay" id="drawer-overlay"></div>' + '<aside class="drawer" id="drawer" aria-hidden="true">' + '<div class="drawer__head">' + '<div><div class="drawer__brand">Di Più</div><div class="drawer__sub">Café &amp; Lounge</div></div>' + '<button type="button" class="pill-btn pill-btn--icon" id="drawer-close" aria-label="' + tr("close") + '"><i class="fa-solid fa-xmark"></i></button>' + "</div>" + '<div class="drawer__section"><p class="drawer__label">' + tr("drawerNav") + "</p>" + navHtml + "</div>" + '<div class="drawer__section"><p class="drawer__label">' + tr("drawerContact") + "</p>" + '<a class="drawer__link drawer__link--wa" href="' + waUrl + '" target="_blank" rel="noopener"><i class="fa-brands fa-whatsapp"></i><span>' + tr("whatsapp") + "</span></a>" + '<a class="drawer__link drawer__link--ms" href="' + (CFG.MESSENGER_URL || "#") + '" target="_blank" rel="noopener"><i class="fa-brands fa-facebook-messenger"></i><span>' + tr("messenger") + "</span></a>" + "</div>" + '<div class="drawer__section"><p class="drawer__label">' + tr("ourLocation") + "</p>" + '<div class="drawer__map">' + '<iframe id="drawer-map" title="map" referrerpolicy="no-referrer-when-downgrade" tabindex="-1" data-src="' + embedUrl + '"></iframe>' + '<a class="drawer__map-link" href="' + mapsUrl + '" target="_blank" rel="noopener" aria-label="' + tr("openInMaps") + '"><span><i class="fa-solid fa-location-arrow"></i>' + tr("openInMaps") + "</span></a>" + "</div>" + "</div>" + '<div class="drawer__spacer"></div>' + "</aside>";

    while (wrap.firstChild) document.body.appendChild(wrap.firstChild);

    const overlay = document.getElementById("drawer-overlay");
    const drawer = document.getElementById("drawer");
    const mapFrame = document.getElementById("drawer-map");

    function open() {
      if (mapFrame && !mapFrame.getAttribute("src")) mapFrame.setAttribute("src", mapFrame.getAttribute("data-src"));
      overlay.classList.add("open");
      drawer.classList.add("open");
      drawer.setAttribute("aria-hidden", "false");
      document.body.style.overflow = "hidden";
    }

    function close() {
      overlay.classList.remove("open");
      drawer.classList.remove("open");
      drawer.setAttribute("aria-hidden", "true");
      document.body.style.overflow = "";
    }

    document.querySelectorAll("[data-open-drawer]").forEach(function (b) {
      b.addEventListener("click", open);
    });
    overlay.addEventListener("click", close);
    document.getElementById("drawer-close").addEventListener("click", close);
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") close();
    });
  }

  /* ---------- الفوتر ---------- */
  function buildFooter() {
    const f = document.getElementById("site-footer");
    if (!f) return;
    const lat = CFG.MAP_LAT;
    const lng = CFG.MAP_LNG;
    const mapsUrl = CFG.MAPS_URL || "https://www.google.com/maps/search/?api=1&query=" + lat + "," + lng;

    f.className = "site-footer";
    f.innerHTML = '<div class="site-footer__img"></div>' + '<div class="site-footer__inner">' + '<p class="site-footer__brand">Dí piú</p>' + '<p class="site-footer__sub">Café &amp; Lounge</p>' + '<div class="site-footer__social">' + '<a class="social-btn" href="https://wa.me/' + (CFG.WHATSAPP_NUMBER || "") + '" target="_blank" rel="noopener" aria-label="WhatsApp"><i class="fa-brands fa-whatsapp"></i></a>' + '<a class="social-btn" href="' + (CFG.INSTAGRAM_URL || "#") + '" target="_blank" rel="noopener" aria-label="Instagram"><i class="fa-brands fa-instagram"></i></a>' + '<a class="social-btn" href="' + mapsUrl + '" target="_blank" rel="noopener" aria-label="Location"><i class="fa-solid fa-location-dot"></i></a>' + "</div>" + "</div>";
  }

  window.UI = { Favs: Favs, heartButton: heartButton, priceBox: priceBox, productCard: productCard, refreshBadges: refreshBadges };

  buildDrawer();
  buildFooter();
  refreshBadges();
})();
