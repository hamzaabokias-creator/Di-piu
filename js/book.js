(function () {
  const WHATSAPP_NUMBER = (window.DIPIU && window.DIPIU.WHATSAPP_NUMBER) || "963900000000";
  const MIN_GUESTS = 1;
  const MAX_GUESTS = 20;

  const form = document.getElementById("book-form");
  const nameEl = document.getElementById("name");
  const dateEl = document.getElementById("date");
  const timeEl = document.getElementById("time");
  const notesEl = document.getElementById("notes");
  const errorEl = document.getElementById("form-error");
  const guestsValueEl = document.getElementById("guests-value");
  const minusBtn = document.getElementById("guests-minus");
  const plusBtn = document.getElementById("guests-plus");

  let guests = 2;

  function pad(n) {
    return String(n).padStart(2, "0");
  }

  const now = new Date();
  const todayStr = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
  dateEl.min = todayStr;

  function renderGuests() {
    guestsValueEl.textContent = guests;
  }

  minusBtn.addEventListener("click", function () {
    if (guests > MIN_GUESTS) guests -= 1;
    renderGuests();
  });

  plusBtn.addEventListener("click", function () {
    if (guests < MAX_GUESTS) guests += 1;
    renderGuests();
  });

  function formatTime(value) {
    const parts = value.split(":").map(Number);
    const h = parts[0];
    const m = parts[1];
    const suffix = h < 12 ? "صباحاً" : "مساءً";
    const h12 = h % 12 || 12;
    return `${h12}:${pad(m)} ${suffix}`;
  }

  function formatDate(value) {
    const parts = value.split("-").map(Number);
    const dt = new Date(parts[0], parts[1] - 1, parts[2]);
    const day = dt.toLocaleDateString("ar", { weekday: "long" });
    return `${day} ${pad(parts[2])}/${pad(parts[1])}/${parts[0]}`;
  }

  function showError(key) {
    errorEl.textContent = i18n.t(key);
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    errorEl.textContent = "";

    const name = nameEl.value.trim();
    const date = dateEl.value;
    const time = timeEl.value;
    const notes = notesEl.value.trim();

    if (!name) return showError("errName");
    if (!date) return showError("errDate");
    if (!time) return showError("errTime");
    if (time < "08:00") return showError("errHours");

    const nowTime = `${pad(new Date().getHours())}:${pad(new Date().getMinutes())}`;
    if (date === todayStr && time <= nowTime) return showError("errPast");

    const lines = ["*حجز جديد - Dí piú*", "──────────", `الاسم: ${name}`, `عدد الأشخاص: ${guests}`, `التاريخ: ${formatDate(date)}`, `الساعة: ${formatTime(time)}`];
    if (notes) lines.push(`الملاحظات: ${notes}`);

    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join("\n"))}`;
    window.open(url, "_blank");
  });

  renderGuests();
})();
