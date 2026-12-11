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
      mainContainer.appendChild(UI.productCard(product, "popular"));
    });
  } else {
    console.error("فشل تحميل ملف JSON، الحالة:", xhr.status);
  }
};

xhr.onerror = function () {
  console.error("حدث خطأ أثناء الاتصال بملف JSON");
};

xhr.send();
