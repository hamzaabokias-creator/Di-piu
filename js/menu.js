const categoryListEl = document.getElementById("category");
const mainContainer = document.querySelector("main");

const mainJsonUrl = "./data/main.json";

const categoryCache = {};
let activeRequest = null;

const INACTIVE_CAT_CLASS = "shrink-0 cursor-pointer rounded-full border border-[#d9c3ae]/40 bg-[#2b1b14] px-4 py-1.5 text-xs font-semibold text-[#f7ede2] transition hover:bg-[#3b251b] sm:text-sm";

const ACTIVE_CAT_CLASS = "shrink-0 cursor-pointer rounded-full border border-[#c85a22] bg-[#c85a22] px-4 py-1.5 text-xs font-bold text-white shadow transition sm:text-sm";

function extractProductsArray(rawData) {
  if (Array.isArray(rawData)) return rawData;
  if (Array.isArray(rawData.mostPopular)) return rawData.mostPopular;
  if (Array.isArray(rawData.products)) return rawData.products;
  if (Array.isArray(rawData.items)) return rawData.items;
  if (Array.isArray(rawData.data)) return rawData.data;

  const firstArray = Object.values(rawData).find((val) => Array.isArray(val));
  return firstArray || [];
}

function getCategoryButtons() {
  return Array.from(categoryListEl.querySelectorAll("button[data-cat-btn]"));
}

function styleAllCategories() {
  const buttons = getCategoryButtons();
  buttons.forEach((btn) => {
    btn.className = INACTIVE_CAT_CLASS;
  });
  return buttons;
}

function setActiveButton(selectedBtn) {
  if (selectedBtn) {
    selectedBtn.className = ACTIVE_CAT_CLASS;
  }
}

function createProductCard(product, categoryKey) {
  const oldPrice = Number(product.Price) || 0;
  const newPrice = oldPrice / 100;
  const descText = i18n.pick(product, "descreption") || product.description || "";
  const productId = product.id;

  const card = document.createElement("div");
  card.className = "product cursor-pointer overflow-hidden rounded-2xl border border-[#e7d8c9] bg-[#faf4ee] text-[#211108] shadow-sm transition hover:-translate-y-0.5 hover:shadow-md";

  const img = document.createElement("img");
  img.src = product.imgUrl;
  img.alt = i18n.pick(product, "name") || "Product";
  img.className = "h-44 w-full object-cover";

  const body = document.createElement("div");
  body.className = "p-4 text-center";

  const title = document.createElement("h3");
  title.className = "font-serif text-lg font-bold capitalize text-[#211108]";
  title.textContent = i18n.pick(product, "name");

  const desc = document.createElement("p");
  desc.className = "mt-1 min-h-5 text-xs text-[#6e5848]";
  desc.textContent = descText;

  const priceRow = document.createElement("div");
  priceRow.className = "mt-4 flex flex-row-reverse items-center justify-between rounded-full border border-[#d9c3ae] bg-white/80 px-3.5 py-1 text-xs font-semibold";

  const oldPriceEl = document.createElement("span");
  oldPriceEl.className = "text-[12px] text-[#6e5848]";
  oldPriceEl.textContent = `${oldPrice.toLocaleString()} ${i18n.t("old")}`;

  const newPriceEl = document.createElement("span");
  newPriceEl.className = "text-[10px] font-bold text-[#9c4a1a]";
  newPriceEl.textContent = ` ${newPrice.toLocaleString()} ${i18n.t("new")} `;

  priceRow.appendChild(oldPriceEl);
  priceRow.appendChild(newPriceEl);

  body.appendChild(title);
  body.appendChild(desc);
  body.appendChild(priceRow);

  card.appendChild(img);
  card.appendChild(body);

  card.addEventListener("click", function () {
    window.location.href = `./product.html?category=${encodeURIComponent(categoryKey)}&id=${encodeURIComponent(productId)}`;
  });

  return card;
}

function renderProducts(products, categoryKey) {
  mainContainer.innerHTML = "";

  if (!products.length) {
    const emptyMsg = document.createElement("p");
    emptyMsg.className = "col-span-full py-8 text-center text-sm font-semibold text-[#6e5848]";
    emptyMsg.textContent = i18n.t("noItems");
    mainContainer.appendChild(emptyMsg);
    return;
  }

  products.forEach((product) => {
    mainContainer.appendChild(createProductCard(product, categoryKey));
  });
}

function loadCategoryProducts(categoryObj) {
  const categoryKey = categoryObj.slug || categoryObj.id || categoryObj.name;
  const categoryFileUrl = categoryObj.file || categoryObj.url || categoryObj.jsonUrl;

  mainContainer.innerHTML = "";

  if (categoryCache[categoryKey]) {
    renderProducts(categoryCache[categoryKey], categoryKey);
    return;
  }

  if (!categoryFileUrl) {
    console.error("مسار ملف الصنف غير موجود في main.json:", categoryObj);
    return;
  }

  if (activeRequest && activeRequest.readyState !== 4) {
    activeRequest.abort();
  }

  const xhr = new XMLHttpRequest();
  activeRequest = xhr;
  xhr.open("GET", categoryFileUrl, true);

  xhr.onload = function () {
    if (xhr.status === 200) {
      const parsed = JSON.parse(xhr.responseText);
      const products = extractProductsArray(parsed);
      categoryCache[categoryKey] = products;
      renderProducts(products, categoryKey);
    } else {
      console.error("فشل تحميل ملف الصنف، الحالة:", xhr.status);
    }
  };

  xhr.onerror = function () {
    console.error("حدث خطأ أثناء جلب ملف الصنف:", categoryFileUrl);
  };

  xhr.send();
}

function renderCategories(categories) {
  categoryListEl.innerHTML = "";

  categories.forEach((cat, index) => {
    const li = document.createElement("li");
    const btn = document.createElement("button");
    btn.type = "button";
    btn.setAttribute("data-cat-btn", "true");
    btn.textContent = i18n.pick(cat, "name") || cat.title || `Category ${index + 1}`;

    btn.addEventListener("click", function () {
      styleAllCategories();
      setActiveButton(btn);
      loadCategoryProducts(cat);
    });

    li.appendChild(btn);
    categoryListEl.appendChild(li);
  });

  const buttons = styleAllCategories();
  if (buttons[0] && categories[0]) {
    setActiveButton(buttons[0]);
    loadCategoryProducts(categories[0]);
  }
}

function initMenu() {
  const xhr = new XMLHttpRequest();
  xhr.open("GET", mainJsonUrl, true);

  xhr.onload = function () {
    if (xhr.status === 200) {
      const data = JSON.parse(xhr.responseText);
      const categories = Array.isArray(data) ? data : data.categories || data.main || Object.values(data)[0] || [];
      renderCategories(categories);
    } else {
      console.error("فشل تحميل main.json، الحالة:", xhr.status);
    }
  };

  xhr.onerror = function () {
    console.error("حدث خطأ أثناء الاتصال بـ main.json");
  };

  xhr.send();
}

initMenu();

// عداد السلة على الزر
(function () {
  const badge = document.getElementById("cart-count");
  if (!badge) return;
  try {
    const cart = JSON.parse(localStorage.getItem("dipiu_cart") || "[]");
    badge.textContent = cart.reduce((sum, item) => sum + Number(item.qty || 1), 0);
  } catch (e) {
    badge.textContent = 0;
  }
})();
