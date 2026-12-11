/* =====================================================
   JOURNEY AVIATION LLC - MAIN APPLICATION
   ===================================================== */

const money = value =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD"
  }).format(Number(value) || 0);

const CART_KEY = "journey-aviation-demo-cart";

let AVAILABLE_PRODUCTS = [];

/* =====================================================
   CART FUNCTIONS
   ===================================================== */

function getCart() {
  try {
    const cart = JSON.parse(localStorage.getItem(CART_KEY));
    return Array.isArray(cart) ? cart : [];
  } catch {
    return [];
  }
}

function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  updateCartCount();
}

function updateCartCount() {
  const count = getCart().reduce(
    (sum, item) => sum + Number(item.qty || 0),
    0
  );

  document.querySelectorAll(".cart-count").forEach(el => {
    el.textContent = count;
  });
}

/* =====================================================
   TOAST MESSAGE
   ===================================================== */

function showToast(message) {
  let toast = document.querySelector(".toast");

  if (!toast) {
    toast = document.createElement("div");
    toast.className = "toast";
    document.body.appendChild(toast);
  }

  toast.textContent = message;
  toast.classList.add("show");

  clearTimeout(window.toastTimer);

  window.toastTimer = setTimeout(() => {
    toast.classList.remove("show");
  }, 2600);
}

/* =====================================================
   ADD TO CART
   ===================================================== */

function addToCart(id) {
  const product = AVAILABLE_PRODUCTS.find(p => p.id === id);

  if (!product) {
    showToast("This product is not available.");
    return;
  }

  const cart = getCart();
  const found = cart.find(item => item.id === id);

  if (found) {
    found.qty = Number(found.qty || 0) + 1;
  } else {
    cart.push({ id: id, qty: 1 });
  }

  saveCart(cart);
  showToast(`${product.name} added to your cart`);
}

/* =====================================================
   PRODUCT CARD
   ===================================================== */

function productCard(p) {
  return `
    <article class="product-card">
      <a class="product-image"
         href="product.html?id=${encodeURIComponent(p.id)}">
        <img
          src="${p.image}"
          alt="${p.name}"
          loading="lazy"
          onerror="this.style.display='none'"
        >
        <span>${p.tag || "Aircraft Collection"}</span>
      </a>

      <div class="product-card-info">
        <p class="product-category">${p.category || ""}</p>

        <h3>
          <a href="product.html?id=${encodeURIComponent(p.id)}">
            ${p.name}
          </a>
        </h3>

        <div class="product-card-bottom">
          <strong>${money(p.price)}</strong>
          <button class="quick-add"
                  data-add="${p.id}">+</button>
        </div>

        <small>Illustrative product concept</small>
      </div>
    </article>
  `;
}

/* =====================================================
   ADD BUTTON EVENTS
   ===================================================== */

function bindAddButtons(root = document) {
  root.querySelectorAll("[data-add]").forEach(btn => {
    btn.addEventListener("click", () => {
      addToCart(btn.dataset.add);
    });
  });
}
/* =====================================================
   FEATURED PRODUCTS
   ===================================================== */

function renderFeatured() {
  const root = document.querySelector(
    "#featured-products, #featured-grid, #home-products"
  );

  if (!root) return;

  root.innerHTML = AVAILABLE_PRODUCTS
    .slice(0, 4)
    .map(productCard)
    .join("");

  bindAddButtons(root);
}

/* =====================================================
   SHOP PAGE
   ===================================================== */

function renderShop() {
  const root = document.querySelector("#shop-products");
  if (!root) return;

  const categoryFilter =
    document.querySelector("#category-filter");

  const sortFilter =
    document.querySelector("#sort-filter");

  const searchInput =
    document.querySelector("#search-products");

  const count =
    document.querySelector("#result-count");

  function updateProducts() {
    let products = [...AVAILABLE_PRODUCTS];

    const selectedCategory =
      categoryFilter?.value ||
      new URLSearchParams(location.search).get("category") ||
      "all";

    const searchText =
      (searchInput?.value || "").toLowerCase().trim();

    if (selectedCategory !== "all") {
      products = products.filter(
        p => p.category === selectedCategory
      );
    }

    if (searchText) {
      products = products.filter(p =>
        `${p.name} ${p.category} ${p.short} ${p.description}`
          .toLowerCase()
          .includes(searchText)
      );
    }

    const sort = sortFilter?.value || "featured";

    if (sort === "low") {
      products.sort((a, b) => a.price - b.price);
    } else if (sort === "high") {
      products.sort((a, b) => b.price - a.price);
    } else if (sort === "name") {
      products.sort((a, b) =>
        a.name.localeCompare(b.name)
      );
    }

    if (count) {
      count.textContent = `${products.length} Products`;
    }

    root.innerHTML = products.length
      ? products.map(productCard).join("")
      : `<p class="empty-state">No products found.</p>`;

    bindAddButtons(root);
  }

  categoryFilter?.addEventListener("change", updateProducts);
  sortFilter?.addEventListener("change", updateProducts);
  searchInput?.addEventListener("input", updateProducts);

  const urlCategory =
    new URLSearchParams(location.search).get("category");

  if (
    urlCategory &&
    categoryFilter &&
    [...categoryFilter.options].some(o => o.value === urlCategory)
  ) {
    categoryFilter.value = urlCategory;
  }

  updateProducts();
}

/* =====================================================
   PRODUCT DETAILS PAGE
   ===================================================== */

function renderProduct() {
  const root = document.querySelector("#product-detail");
  if (!root) return;

  const id = new URLSearchParams(location.search).get("id");

  const product = AVAILABLE_PRODUCTS.find(p => p.id === id);

  if (!product) {
    root.innerHTML = `
      <div class="empty-state">
        <h2>Product not found.</h2>
        <a class="btn btn-gold" href="shop.html">
          Return to shop
        </a>
      </div>
    `;
    return;
  }

  const specs = Array.isArray(product.specs)
    ? product.specs
    : [];

  root.innerHTML = `
    <div class="product-detail-image">
      <img src="${product.image}" alt="${product.name}"
           onerror="this.style.display='none'">
    </div>

    <div class="product-detail-info">
      <p class="eyebrow">${product.tag || "JOURNEY COLLECTION"}</p>
      <h1>${product.name}</h1>
      <p class="product-detail-price">${money(product.price)}</p>

      <p>${product.description || product.short || ""}</p>

      <button class="btn btn-gold" data-add="${product.id}">
        Add to cart
      </button>

      <div class="product-specs">
        <h3>Product specifications</h3>
        ${specs.map(s => `
          <div class="spec-row">
            <strong>${s[0]}</strong>
            <span>${s[1]}</span>
          </div>
        `).join("")}
      </div>
    </div>
  `;

  bindAddButtons(root);
}
/* =====================================================
   SHOPPING CART PAGE
   ===================================================== */

function renderCart() {
  const root = document.querySelector("#cart-content");
  if (!root) return;

  const savedCart = getCart();

  const cart = savedCart.filter(item =>
    AVAILABLE_PRODUCTS.some(p => p.id === item.id)
  );

  if (cart.length !== savedCart.length) {
    saveCart(cart);
  }

  if (!cart.length) {
    root.innerHTML = `
      <div class="empty-state">
        <p class="eyebrow">NOTHING SELECTED YET</p>
        <h2>Your cart is <em>waiting.</em></h2>
        <p>Explore the Journey Aviation collection.</p>
        <a class="btn btn-gold" href="shop.html">
          Explore the shop
        </a>
      </div>
    `;
    return;
  }

  let total = 0;

  const rows = cart.map(item => {
    const p = AVAILABLE_PRODUCTS.find(x => x.id === item.id);
    if (!p) return "";

    total += p.price * item.qty;

    return `
      <div class="cart-row">
        <img src="${p.image}" alt="${p.name}">

        <div class="cart-product">
          <a href="product.html?id=${encodeURIComponent(p.id)}">
            ${p.name}
          </a>
          <span>${money(p.price)}</span>
        </div>

        <div class="quantity">
          <button data-qty="${p.id}" data-change="-1">−</button>
          <span>${item.qty}</span>
          <button data-qty="${p.id}" data-change="1">+</button>
        </div>

        <strong>${money(p.price * item.qty)}</strong>

        <button class="remove-item" data-remove="${p.id}">×</button>
      </div>
    `;
  }).join("");

  root.innerHTML = `
    <div class="cart-list">${rows}</div>

    <div class="cart-summary">
      <div>
        <span>Subtotal</span>
        <strong>${money(total)}</strong>
      </div>

      <p>Shipping and taxes are calculated after business setup.</p>

      <button class="btn btn-gold checkout-demo">
        Proceed to checkout
      </button>

      <a class="text-link" href="shop.html">Continue shopping</a>
    </div>
  `;

  root.querySelectorAll("[data-qty]").forEach(btn => {
    btn.addEventListener("click", () => {
      let c = getCart();
      const item = c.find(x => x.id === btn.dataset.qty);

      if (item) {
        item.qty += Number(btn.dataset.change);

        if (item.qty < 1) {
          c = c.filter(x => x.id !== item.id);
        }

        saveCart(c);
        renderCart();
      }
    });
  });

  root.querySelectorAll("[data-remove]").forEach(btn => {
    btn.addEventListener("click", () => {
      saveCart(getCart().filter(
        x => x.id !== btn.dataset.remove
      ));
      renderCart();
    });
  });

  root.querySelector(".checkout-demo").addEventListener("click", () => {
    showToast("Demo only — checkout is not connected.");
  });
}

/* =====================================================
   WEBSITE FOOTER
   ===================================================== */

function setupFooter() {
  const footer = document.querySelector(".site-footer, #site-footer");
  if (!footer) return;

  footer.innerHTML = `
    <div class="footer-inner">
      <div class="footer-brand">
        <a href="index.html" class="footer-logo">
          JOURNEY AVIATION
        </a>
        <p>Premium aviation models for those who look beyond the horizon.</p>
      </div>

      <div class="footer-column">
        <h3>Explore</h3>
        <a href="index.html">Home</a>
        <a href="shop.html">Shop</a>
        <a href="about.html">Our Story</a>
        <a href="contact.html">Contact</a>
      </div>

      <div class="footer-column">
        <h3>Customer Information</h3>
        <a href="shipping.html">Shipping</a>
        <a href="returns.html">Returns</a>
        <a href="privacy.html">Privacy Policy</a>
        <a href="terms.html">Terms</a>
      </div>

      <div class="footer-column">
        <h3>Contact</h3>
        <p>Journeyaviation@outlook.com</p>
      </div>
    </div>

    <div class="footer-bottom">
      <p>© ${new Date().getFullYear()} Journey Aviation LLC. All rights reserved.</p>
      <p>Product prices are display placeholders and require supplier confirmation.</p>
    </div>
  `;
}

/* =====================================================
   FORMS
   ===================================================== */

function setupForms() {
  const newsletter = document.querySelector(".newsletter-form");

  if (newsletter) {
    newsletter.addEventListener("submit", event => {
      event.preventDefault();
      showToast("Thank you for subscribing!");
      newsletter.reset();
    });
  }

  const contactForm = document.querySelector("#contact-form");

  if (contactForm) {
    contactForm.addEventListener("submit", event => {
      event.preventDefault();

      const feedback = document.querySelector("#contact-feedback");

      if (feedback) {
        feedback.textContent =
          "Thank you for contacting Journey Aviation. This demo form is not connected to email yet.";
      }

      contactForm.reset();
    });
  }
}

/* =====================================================
   MOBILE MENU
   ===================================================== */

function setupMenu() {
  const menuButton = document.querySelector(".menu-toggle");
  const nav = document.querySelector(".main-nav");

  if (!menuButton || !nav) return;

  menuButton.addEventListener("click", () => {
    nav.classList.toggle("open");

    menuButton.textContent =
      nav.classList.contains("open") ? "✕" : "☰";

    menuButton.setAttribute(
      "aria-expanded",
      nav.classList.contains("open")
    );
  });
}

/* =====================================================
   INITIALIZE WEBSITE
   ===================================================== */

function initApp() {
  setupFooter();
  setupMenu();
  setupForms();

  AVAILABLE_PRODUCTS = Array.isArray(PRODUCTS)
    ? PRODUCTS
    : [];

  console.log("Products loaded:", AVAILABLE_PRODUCTS.length);

  updateCartCount();
  renderFeatured();
  renderShop();
  renderProduct();
  renderCart();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initApp);
} else {
  initApp();
}
