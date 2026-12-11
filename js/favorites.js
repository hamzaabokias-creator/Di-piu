const favGrid = document.getElementById("fav-grid");
const favEmpty = document.getElementById("fav-empty");

function renderFavorites() {
  const list = UI.Favs.list();
  favGrid.innerHTML = "";

  favGrid.style.display = list.length ? "" : "none";
  favEmpty.style.display = list.length ? "none" : "";

  list.forEach(function (product) {
    // لما تشيل القلب بتختفي البطاقة فوراً
    favGrid.appendChild(UI.productCard(product, product.category, renderFavorites));
  });
}

renderFavorites();
