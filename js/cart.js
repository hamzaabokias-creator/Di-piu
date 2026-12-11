const WHATSAPP_NUMBER = (window.DIPIU && window.DIPIU.WHATSAPP_NUMBER) || "963900000000";
const TABLES_COUNT = (window.DIPIU && window.DIPIU.TABLES_COUNT) || 12;
const CART_KEY = "dipiu_cart";
const TABLE_KEY = "dipiu_table";

const itemsEl = document.getElementById("cart-items");
const emptyEl = document.getElementById("cart-empty");
const summaryEl = document.getElementById("cart-summary");
const totalOldEl = document.getElementById("total-old");
const totalNewEl = document.getElementById("total-new");
const itemsCountEl = document.getElementById("items-count");
const whatsappBtn = document.getElementById("whatsapp-btn");
const clearBtn = document.getElementById("clear-btn");
const tableGridEl = document.getElementById("table-grid");
const tableErrorEl = document.getElementById("table-error");

let selectedTable = null;
try {
  const saved = Number(localStorage.getItem(TABLE_KEY));
  if (saved >= 1 && saved <= TABLES_COUNT) selectedTable = saved;
} catch (e) {}

function getCart() {
  try {
    const data = JSON.parse(localStorage.getItem(CART_KEY) || "[]");
    return Array.isArray(data) ? data : [];
  } catch (e) {
    return [];
  }
}

function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
}

function fmt(n) {
  return Number(n).toLocaleString();
}

function changeQty(index, delta) {
  const cart = getCart();
  if (!cart[index]) return;
  const next = Number(cart[index].qty || 1) + delta;
  if (next < 1) return;
  cart[index].qty = next;
  saveCart(cart);
  renderCart();
}

function removeItem(index) {
  const cart = getCart();
  cart.splice(index, 1);
  saveCart(cart);
  renderCart();
}

function createQtyButton(label, onClick, disabled) {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.textContent = label;
  btn.className = "h-8 w-8 rounded-full border border-[#d9c3ae] bg-white text-lg font-bold text-[#211108] transition hover:bg-[#c85a22] hover:text-white";
  if (disabled) {
    btn.disabled = true;
    btn.classList.add("opacity-40", "cursor-not-allowed");
  }
  btn.addEventListener("click", onClick);
  return btn;
}

function createCartItem(item, index) {
  const qty = Number(item.qty || 1);
  const oldPrice = Number(item.oldPrice) || 0;
  const newPrice = Number(item.newPrice) || 0;

  const card = document.createElement("div");
  card.className = "flex gap-3 overflow-hidden rounded-2xl border border-[#e7d8c9] bg-[#faf4ee] p-3 text-[#211108] shadow-sm";

  const img = document.createElement("img");
  img.src = item.imgUrl || "";
  img.alt = i18n.pick(item, "name") || "Product";
  img.className = "h-24 w-24 shrink-0 rounded-xl object-cover";

  const info = document.createElement("div");
  info.className = "flex min-w-0 flex-1 flex-col justify-between";

  const top = document.createElement("div");
  top.className = "flex items-start justify-between gap-2";

  const title = document.createElement("h3");
  title.className = "font-serif text-base font-bold capitalize text-[#211108] sm:text-lg";
  title.textContent = i18n.pick(item, "name");

  const delBtn = document.createElement("button");
  delBtn.type = "button";
  delBtn.setAttribute("aria-label", "Remove item");
  delBtn.className = "shrink-0 rounded-full border border-[#ce2b37] px-2.5 py-0.5 text-xs font-semibold text-[#ce2b37] transition hover:bg-[#ce2b37] hover:text-white";
  delBtn.textContent = i18n.t("remove");
  delBtn.addEventListener("click", function () {
    removeItem(index);
  });

  top.appendChild(title);
  top.appendChild(delBtn);

  const bottom = document.createElement("div");
  bottom.className = "mt-2 flex items-center justify-between gap-2";

  const qtyBox = document.createElement("div");
  qtyBox.className = "flex items-center gap-2";

  const qtyValue = document.createElement("span");
  qtyValue.className = "min-w-6 text-center font-bold";
  qtyValue.textContent = qty;

  qtyBox.appendChild(
    createQtyButton(
      "−",
      function () {
        changeQty(index, -1);
      },
      qty <= 1,
    ),
  );
  qtyBox.appendChild(qtyValue);
  qtyBox.appendChild(
    createQtyButton(
      "+",
      function () {
        changeQty(index, 1);
      },
      false,
    ),
  );

  const prices = document.createElement("div");
  prices.className = "flex flex-col items-end text-xs font-semibold leading-tight";

  const lineOld = document.createElement("span");
  lineOld.className = "text-[11px] text-[#6e5848]";
  lineOld.textContent = `${fmt(oldPrice * qty)} ${i18n.t("old")}`;

  const lineNew = document.createElement("span");
  lineNew.className = "text-sm font-bold text-[#9c4a1a]";
  lineNew.textContent = `${fmt(newPrice * qty)} ${i18n.t("new")}`;

  prices.appendChild(lineOld);
  prices.appendChild(lineNew);

  bottom.appendChild(qtyBox);
  bottom.appendChild(prices);

  info.appendChild(top);
  info.appendChild(bottom);

  card.appendChild(img);
  card.appendChild(info);

  return card;
}

function renderTables() {
  tableGridEl.innerHTML = "";
  for (let n = 1; n <= TABLES_COUNT; n++) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = n;
    btn.className = "table-chip" + (selectedTable === n ? " is-active" : "");
    btn.addEventListener("click", function () {
      selectedTable = n;
      try {
        localStorage.setItem(TABLE_KEY, String(n));
      } catch (e) {}
      tableErrorEl.textContent = "";
      renderTables();
    });
    tableGridEl.appendChild(btn);
  }
}

function renderCart() {
  const cart = getCart();
  itemsEl.innerHTML = "";

  const totalItems = cart.reduce((sum, item) => sum + Number(item.qty || 1), 0);
  itemsCountEl.textContent = totalItems;
  if (window.UI) UI.refreshBadges();
  if (!cart.length) {
    emptyEl.classList.remove("hidden");
    summaryEl.classList.add("hidden");
    return;
  }

  emptyEl.classList.add("hidden");
  summaryEl.classList.remove("hidden");

  let totalOld = 0;
  let totalNew = 0;

  cart.forEach((item, index) => {
    const qty = Number(item.qty || 1);
    totalOld += (Number(item.oldPrice) || 0) * qty;
    totalNew += (Number(item.newPrice) || 0) * qty;
    itemsEl.appendChild(createCartItem(item, index));
  });

  totalOldEl.textContent = `${fmt(totalOld)} ${i18n.t("old")}`;
  totalNewEl.textContent = `${i18n.t("total")}: ${fmt(totalNew)} ${i18n.t("new")}`;
}

// الرسالة دايماً بالعربي وبدون أسعار
function buildWhatsappMessage() {
  const cart = getCart();

  const lines = cart.map(function (item) {
    const name = item.name_ar || item.name;
    return `${name}: ${Number(item.qty || 1)}`;
  });

  return ["*طلب جديد - Dí piú*", "──────────", ...lines, "──────────", `الطاولة: ${selectedTable}`].join("\n");
}

whatsappBtn.addEventListener("click", function () {
  if (!getCart().length) return;

  if (!selectedTable) {
    tableErrorEl.textContent = i18n.t("tableRequired");
    tableGridEl.scrollIntoView({ behavior: "smooth", block: "center" });
    return;
  }

  const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(buildWhatsappMessage())}`;
  window.open(url, "_blank");
});

clearBtn.addEventListener("click", function () {
  if (confirm(i18n.t("confirmClear"))) {
    saveCart([]);
    renderCart();
  }
});

renderTables();
renderCart();
