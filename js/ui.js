(function () {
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

  // عداد السلة
  const badge = document.getElementById("cart-count");
  if (badge) {
    try {
      const cart = JSON.parse(localStorage.getItem("dipiu_cart") || "[]");
      badge.textContent = cart.reduce(function (sum, item) {
        return sum + Number(item.qty || 1);
      }, 0);
    } catch (e) {
      badge.textContent = 0;
    }
  }
})();
