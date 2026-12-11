// ====== الفعاليات: ضيف فعالياتك بهالمصفوفة (فاضية = بتظهر رسالة "ما في فعاليات") ======
const EVENTS = [
  // مثال (شيل // وعدّل):
  // {
  //   title: "Live Music Night", title_ar: "أمسية موسيقى حية",
  //   date: "2026-12-25", time: "8:00 PM",
  //   description: "An evening of live jazz.", description_ar: "أمسية جاز حية.",
  //   imgUrl: "./images/events/live.jpg"
  // },
];

// ====== أو اكتب كودك الخاص تحت هالسطر ======

(function () {
  const list = document.getElementById("events-list");
  const empty = document.getElementById("events-empty");
  if (!list || !empty) return;

  empty.style.display = EVENTS.length ? "none" : "";

  EVENTS.forEach(function (ev) {
    const card = document.createElement("article");
    card.className = "card event-card";

    if (ev.imgUrl) {
      const img = document.createElement("img");
      img.src = ev.imgUrl;
      img.alt = i18n.pick(ev, "title");
      card.appendChild(img);
    }

    const h = document.createElement("h3");
    h.textContent = i18n.pick(ev, "title");
    card.appendChild(h);

    const meta = document.createElement("p");
    meta.className = "meta";
    meta.textContent = [ev.date, ev.time].filter(Boolean).join(" • ");
    card.appendChild(meta);

    const desc = i18n.pick(ev, "description");
    if (desc) {
      const p = document.createElement("p");
      p.textContent = desc;
      card.appendChild(p);
    }

    list.appendChild(card);
  });
})();
