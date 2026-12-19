const products = [
  {
    id: 1, brand: "MONARI", title: "Блуза с графичным принтом", price: 6993, oldPrice: 9990,
    category: ["knit", "sale"], tag: "−30%",
    image: "https://images.unsplash.com/photo-1434389677669-e08b4cac3105?auto=format&fit=crop&w=800&q=85"
  },
  {
    id: 2, brand: "DIXI COAT", title: "Пальто с высоким воротником", price: 28900, oldPrice: null,
    category: ["coat"], tag: "New",
    image: "https://images.unsplash.com/photo-1544966503-7cc5ac882d5f?auto=format&fit=crop&w=800&q=85"
  },
  {
    id: 3, brand: "RABE", title: "Джемпер из мягкого хлопка", price: 10150, oldPrice: 14500,
    category: ["knit", "sale"], tag: "−30%",
    image: "https://images.unsplash.com/photo-1574201635302-388dd92a4c3f?auto=format&fit=crop&w=800&q=85"
  },
  {
    id: 4, brand: "SCANNDI FINLAND", title: "Утеплённая куртка цвета хаки", price: 33280, oldPrice: 41600,
    category: ["coat", "sale"], tag: "−20%",
    image: "https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=800&q=85"
  },
  {
    id: 5, brand: "BETTY BARCLAY", title: "Жакет свободного силуэта", price: 17600, oldPrice: null,
    category: ["coat"], tag: "New",
    image: "https://images.unsplash.com/photo-1551488831-00ddcb6c6bd3?auto=format&fit=crop&w=800&q=85"
  },
  {
    id: 6, brand: "MARITTA", title: "Стёганый пуховик с капюшоном", price: 46000, oldPrice: 57500,
    category: ["coat", "sale"], tag: "−20%",
    image: "https://images.unsplash.com/photo-1548883354-7622d03aca27?auto=format&fit=crop&w=800&q=85"
  },
  {
    id: 7, brand: "MONARI", title: "Трикотажный костюм с шерстью", price: 18500, oldPrice: null,
    category: ["knit"], tag: "New",
    image: "https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?auto=format&fit=crop&w=800&q=85"
  },
  {
    id: 8, brand: "DAMO", title: "Удлинённая куртка с поясом", price: 18320, oldPrice: 22900,
    category: ["coat", "sale"], tag: "−20%",
    image: "https://images.unsplash.com/photo-1543076447-215ad9ba6923?auto=format&fit=crop&w=800&q=85"
  }
];

const state = {
  filter: "all",
  visible: 4,
  cart: JSON.parse(localStorage.getItem("nordform-cart") || "[]")
};

const productGrid = document.querySelector("#productGrid");
const cartCount = document.querySelector("#cartCount");
const drawerCount = document.querySelector("#drawerCount");
const cartItems = document.querySelector("#cartItems");
const cartTotal = document.querySelector("#cartTotal");
const overlay = document.querySelector("#overlay");
const cartDrawer = document.querySelector("#cartDrawer");
const searchPanel = document.querySelector("#searchPanel");
const toast = document.querySelector("#toast");

const rubles = value => new Intl.NumberFormat("ru-RU").format(value) + " ₽";

function filteredProducts(query = "") {
  const normalized = query.trim().toLowerCase();
  return products.filter(product => {
    const matchesFilter = state.filter === "all" || product.category.includes(state.filter);
    const matchesSearch = !normalized || `${product.brand} ${product.title}`.toLowerCase().includes(normalized);
    return matchesFilter && matchesSearch;
  });
}

function renderProducts(query = "") {
  const list = filteredProducts(query);
  const visibleProducts = query ? list : list.slice(0, state.visible);

  productGrid.innerHTML = visibleProducts.length ? visibleProducts.map(product => `
    <article class="product-card">
      <div class="product-image">
        <span class="product-tag">${product.tag}</span>
        <img src="${product.image}" alt="${product.title}" loading="lazy" />
        <button class="quick-add" data-id="${product.id}">Добавить в корзину</button>
      </div>
      <div class="product-info">
        <p class="product-brand">${product.brand}</p>
        <h3 class="product-title">${product.title}</h3>
        <div class="price">
          <span>${rubles(product.price)}</span>
          ${product.oldPrice ? `<span class="old-price">${rubles(product.oldPrice)}</span>` : ""}
        </div>
      </div>
    </article>
  `).join("") : "<p>По вашему запросу ничего не найдено.</p>";

  document.querySelector("#showMore").style.display =
    !query && state.visible < list.length ? "inline-flex" : "none";
}

function updateCart() {
  localStorage.setItem("nordform-cart", JSON.stringify(state.cart));
  const amount = state.cart.length;
  cartCount.textContent = amount;
  drawerCount.textContent = amount;

  if (!amount) {
    cartItems.innerHTML = '<p class="empty-cart">Пока здесь пусто.<br />Добавьте то, что понравилось.</p>';
  } else {
    cartItems.innerHTML = state.cart.map((id, index) => {
      const product = products.find(item => item.id === id);
      return `
        <article class="cart-item">
          <img src="${product.image}" alt="${product.title}" />
          <div><p>${product.brand}</p><h4>${product.title}</h4><strong>${rubles(product.price)}</strong></div>
          <button class="cart-remove" data-index="${index}" aria-label="Удалить">×</button>
        </article>`;
    }).join("");
  }

  const total = state.cart.reduce((sum, id) => sum + products.find(item => item.id === id).price, 0);
  cartTotal.textContent = rubles(total);
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove("show"), 1800);
}

function closePanels() {
  cartDrawer.classList.remove("open");
  searchPanel.classList.remove("open");
  overlay.classList.remove("open");
  document.body.classList.remove("locked");
  cartDrawer.setAttribute("aria-hidden", "true");
  searchPanel.setAttribute("aria-hidden", "true");
}

function openPanel(panel) {
  closePanels();
  panel.classList.add("open");
  overlay.classList.add("open");
  document.body.classList.add("locked");
  panel.setAttribute("aria-hidden", "false");
}

document.querySelectorAll(".filter").forEach(button => {
  button.addEventListener("click", () => {
    document.querySelector(".filter.active").classList.remove("active");
    button.classList.add("active");
    state.filter = button.dataset.filter;
    state.visible = 4;
    renderProducts();
  });
});

document.querySelector("#showMore").addEventListener("click", () => {
  state.visible += 4;
  renderProducts();
});

productGrid.addEventListener("click", event => {
  const button = event.target.closest(".quick-add");
  if (!button) return;
  state.cart.push(Number(button.dataset.id));
  updateCart();
  showToast("Товар добавлен в корзину");
});

cartItems.addEventListener("click", event => {
  const button = event.target.closest(".cart-remove");
  if (!button) return;
  state.cart.splice(Number(button.dataset.index), 1);
  updateCart();
});

document.querySelector("#cartButton").addEventListener("click", () => openPanel(cartDrawer));
document.querySelector("#cartClose").addEventListener("click", closePanels);
document.querySelector("#searchButton").addEventListener("click", () => {
  openPanel(searchPanel);
  setTimeout(() => document.querySelector("#searchInput").focus(), 350);
});
document.querySelector("#searchClose").addEventListener("click", closePanels);
overlay.addEventListener("click", closePanels);
document.addEventListener("keydown", event => event.key === "Escape" && closePanels());

document.querySelector("#searchInput").addEventListener("input", event => {
  state.filter = "all";
  document.querySelectorAll(".filter").forEach((button, index) => button.classList.toggle("active", index === 0));
  renderProducts(event.target.value);
});
document.querySelector("#searchInput").addEventListener("keydown", event => {
  if (event.key === "Enter" && event.target.value.trim()) {
    closePanels();
    document.querySelector("#catalog").scrollIntoView();
  }
});

document.querySelector("#menuButton").addEventListener("click", () => {
  document.querySelector("#nav").classList.toggle("open");
});
document.querySelectorAll("#nav a").forEach(link => link.addEventListener("click", () => {
  document.querySelector("#nav").classList.remove("open");
}));

document.querySelector("#newsletterForm").addEventListener("submit", event => {
  event.preventDefault();
  showToast("Спасибо! Вы подписаны");
  event.target.reset();
});

document.querySelector(".checkout").addEventListener("click", () => {
  showToast(state.cart.length ? "Заказ готов к оформлению" : "Корзина пока пуста");
});

renderProducts();
updateCart();
