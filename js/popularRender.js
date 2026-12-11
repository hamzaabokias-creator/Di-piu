const mainContainer = document.querySelector("main");

const jsonUrl = "./data/popularEN.json";

const xhr = new XMLHttpRequest();
xhr.open("GET", jsonUrl, true);

xhr.onload = function () {
  if (xhr.status === 200) {
    const data = JSON.parse(xhr.responseText);
    const items = data.mostPopular || [];

    mainContainer.className = "mx-auto my-6 grid max-w-6xl grid-cols-2 gap-4 px-4 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-4 bg-white py-6 rounded-2xl shadow-md -mt-0.5";

    items.forEach((product) => {
      const oldPrice = Number(product.Price) || 0;
      const newPrice = oldPrice / 100;

      const card = document.createElement("div");
      card.className = "product cursor-pointer overflow-hidden rounded-2xl border border-[#e7d8c9] bg-[#faf4ee] text-[#211108] shadow-sm";

      const img = document.createElement("img");
      img.src = product.imgUrl;
      img.alt = i18n.pick(product, "name");
      img.className = "h-44 w-full object-cover";

      const body = document.createElement("div");
      body.className = "p-4 text-center";

      const title = document.createElement("h3");
      title.className = "font-serif text-lg font-bold capitalize text-[#211108]";
      title.textContent = i18n.pick(product, "name");

      const desc = document.createElement("p");
      desc.className = "mt-1 min-h-5 text-xs text-[#6e5848]";
      desc.textContent = i18n.pick(product, "descreption") || product.description || "";

      const priceRow = document.createElement("div");
      priceRow.className = "mt-4 flex flex-row-reverse items-center justify-between rounded-full border border-[#d9c3ae] bg-white/80 px-3.5 py-1 text-xs font-semibold";

      const oldPriceEl = document.createElement("span");
      oldPriceEl.className = "text-[#6e5848] text-[12px]";
      oldPriceEl.textContent = `${oldPrice.toLocaleString()} ${i18n.t("old")}`;

      const newPriceEl = document.createElement("span");
      newPriceEl.className = "font-bold text-[#9c4a1a] text-[10px]";
      newPriceEl.textContent = ` ${newPrice.toLocaleString()} ${i18n.t("new")} `;

      priceRow.appendChild(oldPriceEl);
      priceRow.appendChild(newPriceEl);

      body.appendChild(title);
      body.appendChild(desc);
      body.appendChild(priceRow);

      card.appendChild(img);
      card.appendChild(body);

      card.addEventListener("click", function () {
        window.location.href = `./product.html?category=popular&id=${encodeURIComponent(product.id)}`;
      });

      mainContainer.appendChild(card);
    });
  } else {
    console.error("فشل تحميل ملف JSON، الحالة:", xhr.status);
  }
};

xhr.onerror = function () {
  console.error("حدث خطأ أثناء الاتصال بملف JSON");
};

xhr.send();
