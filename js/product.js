const params = new URLSearchParams(window.location.search);
const category = params.get("category") || "popular";
const productId = String(params.get("id") || "1");

const mainJsonUrl = "./data/main.json";

const extraJsonSources = {
  popular: "./data/popularEN.json",
};

let currentProduct = null;
let imagesList = [];
let currentImgIndex = 0;
let quantity = 1;

const imgEl = document.getElementById("product-img");
const nameEl = document.getElementById("product-name");
const taglineEl = document.getElementById("product-tagline");
const descEl = document.getElementById("product-desc");
const oldPriceEl = document.getElementById("old-price");
const newPriceEl = document.getElementById("new-price");
const qtyValueEl = document.getElementById("qty-value");
const feedbackEl = document.getElementById("cart-feedback");
const prevBtn = document.getElementById("prev-img");
const nextBtn = document.getElementById("next-img");
const favBtn = document.getElementById("fav-btn");

function getCart() {
  try {
    return JSON.parse(localStorage.getItem("dipiu_cart") || "[]");
  } catch (e) {
    return [];
  }
}

function updateCartBadge() {
  UI.refreshBadges();
}

function paintFav() {
  if (!favBtn) return;
  const on = !!currentProduct && UI.Favs.has(category, currentProduct.id);
  favBtn.classList.toggle("is-fav", on);
  favBtn.setAttribute("aria-pressed", on ? "true" : "false");
  const icon = favBtn.querySelector("i");
  if (icon) {
    icon.classList.toggle("fa-solid", on);
    icon.classList.toggle("fa-regular", !on);
  }
}

function renderImage() {
  if (!imagesList.length || !imgEl) return;
  imgEl.src = imagesList[currentImgIndex];
  imgEl.alt = currentProduct ? i18n.pick(currentProduct, "name") : "Product";

  const hasMultipleImages = imagesList.length > 1;
  if (prevBtn) prevBtn.style.display = hasMultipleImages ? "flex" : "none";
  if (nextBtn) nextBtn.style.display = hasMultipleImages ? "flex" : "none";
}

function renderProduct(product) {
  currentProduct = product;

  const oldPrice = Number(product.Price || product.price) || 0;
  const newPrice = oldPrice / 100;

  imagesList = Array.isArray(product.images) && product.images.length ? product.images : [product.imgUrl];
  currentImgIndex = 0;

  renderImage();

  if (nameEl) nameEl.textContent = i18n.pick(product, "name");
  if (taglineEl) taglineEl.textContent = i18n.pick(product, "tagline");
  if (descEl) descEl.textContent = i18n.pick(product, "descreption") || product.description || "";
  if (oldPriceEl) oldPriceEl.textContent = `${oldPrice.toLocaleString()} ${i18n.t("old")}`;
  if (newPriceEl) newPriceEl.textContent = `${newPrice.toLocaleString()} ${i18n.t("new")}`;

  paintFav();
}

function extractList(parsedData) {
  if (Array.isArray(parsedData)) return parsedData;
  if (Array.isArray(parsedData.mostPopular)) return parsedData.mostPopular;
  if (Array.isArray(parsedData.products)) return parsedData.products;
  if (Array.isArray(parsedData.items)) return parsedData.items;
  if (Array.isArray(parsedData.data)) return parsedData.data;

  const firstArray = Object.values(parsedData).find((val) => Array.isArray(val));
  return firstArray || [];
}

function loadProductFromCategoryFile(categoryFileUrl) {
  if (!categoryFileUrl) {
    if (nameEl) nameEl.textContent = "Category file not found";
    return;
  }

  const xhr = new XMLHttpRequest();
  xhr.open("GET", categoryFileUrl, true);

  xhr.onload = function () {
    if (xhr.status === 200) {
      const parsed = JSON.parse(xhr.responseText);
      const list = extractList(parsed);
      const found = list.find((item) => String(item.id) === productId);

      if (found) {
        renderProduct(found);
      } else {
        if (nameEl) nameEl.textContent = "Product not found";
      }
    } else {
      console.error("فشل تحميل ملف الصنف، الحالة:", xhr.status);
    }
  };

  xhr.onerror = function () {
    console.error("حدث خطأ أثناء الاتصال بملف الصنف:", categoryFileUrl);
  };

  xhr.send();
}

function initProductPage() {
  if (!category) {
    if (nameEl) nameEl.textContent = "Category is missing";
    return;
  }

  if (extraJsonSources[category]) {
    loadProductFromCategoryFile(extraJsonSources[category]);
    return;
  }

  const xhr = new XMLHttpRequest();
  xhr.open("GET", mainJsonUrl, true);

  xhr.onload = function () {
    if (xhr.status === 200) {
      const mainData = JSON.parse(xhr.responseText);
      const categories = Array.isArray(mainData) ? mainData : mainData.categories || [];

      const matchedCategory = categories.find((cat) => String(cat.id || cat.slug || cat.name) === category);

      if (!matchedCategory) {
        if (nameEl) nameEl.textContent = "Category not found";
        return;
      }

      const fileUrl = matchedCategory.file || matchedCategory.url || matchedCategory.jsonUrl;
      loadProductFromCategoryFile(fileUrl);
    } else {
      console.error("فشل تحميل main.json، الحالة:", xhr.status);
    }
  };

  xhr.onerror = function () {
    console.error("حدث خطأ أثناء الاتصال بـ main.json");
  };

  xhr.send();
}

if (prevBtn) {
  prevBtn.addEventListener("click", function () {
    if (imagesList.length <= 1) return;
    currentImgIndex = (currentImgIndex - 1 + imagesList.length) % imagesList.length;
    renderImage();
  });
}

if (nextBtn) {
  nextBtn.addEventListener("click", function () {
    if (imagesList.length <= 1) return;
    currentImgIndex = (currentImgIndex + 1) % imagesList.length;
    renderImage();
  });
}

const qtyMinusBtn = document.getElementById("qty-minus");
const qtyPlusBtn = document.getElementById("qty-plus");

if (qtyMinusBtn) {
  qtyMinusBtn.addEventListener("click", function () {
    if (quantity > 1) {
      quantity -= 1;
      if (qtyValueEl) qtyValueEl.textContent = quantity;
    }
  });
}

if (qtyPlusBtn) {
  qtyPlusBtn.addEventListener("click", function () {
    quantity += 1;
    if (qtyValueEl) qtyValueEl.textContent = quantity;
  });
}

// زر المفضلة (محفوظ فعلياً)
if (favBtn) {
  favBtn.addEventListener("click", function () {
    if (!currentProduct) return;
    UI.Favs.toggle(currentProduct, category);
    paintFav();
  });
}

const addToCartBtn = document.getElementById("add-to-cart-btn");
if (addToCartBtn) {
  addToCartBtn.addEventListener("click", function () {
    if (!currentProduct) return;

    const priceValue = Number(currentProduct.Price || currentProduct.price) || 0;
    const cart = getCart();
    const existingIndex = cart.findIndex((item) => String(item.id) === String(currentProduct.id) && item.category === category);

    if (existingIndex > -1) {
      cart[existingIndex].qty += quantity;
    } else {
      cart.push({
        id: currentProduct.id,
        category: category,
        name: currentProduct.name,
        name_ar: currentProduct.name_ar || "",
        oldPrice: priceValue,
        newPrice: priceValue / 100,
        imgUrl: imagesList[0],
        qty: quantity,
      });
    }

    localStorage.setItem("dipiu_cart", JSON.stringify(cart));
    updateCartBadge();

    if (feedbackEl) {
      feedbackEl.textContent = i18n.t("added", { qty: quantity, name: i18n.pick(currentProduct, "name") });
    }
    quantity = 1;
    if (qtyValueEl) qtyValueEl.textContent = quantity;
  });
}

updateCartBadge();
initProductPage();
