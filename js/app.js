/* =====================================================
   JOURNEY AVIATION LLC - MAIN APPLICATION
   ===================================================== */

const money = value =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD"
  }).format(value);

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
   CHECK WHICH PRODUCT IMAGES EXIST
   ===================================================== */

function checkProductImages() {
  return Promise.all(
    PRODUCTS.map(product =>
      new Promise(resolve => {
        if (!product.image) {
          resolve(null);
          return;
        }

        const img = new Image();

        img.onload = () => resolve(product);
        img.onerror = () => resolve(null);

        img.src = new URL(
          product.image,
          document.baseURI
        ).href;
      })
    )
  ).then(results => results.filter(Boolean));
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
  const product = AVAILABLE_PRODUCTS.find(
    p => p.id === id
  );

  if (!product) {
    showToast("This product is not available.");
    return;
  }

  const cart = getCart();
  const found = cart.find(item => item.id === id);

  if (found) {
    found.qty += 1;
  } else {
    cart.push({
      id: id,
      qty: 1
    });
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

      <a
        class="product-image"
        href="product.html?id=${encodeURIComponent(p.id)}"
      >
        <img
          src="${p.image}"
          alt="${p.name}"
          loading="lazy"
        >

        <span>${p.tag}</span>
      </a>

      <div class="product-card-info">

        <p class="product-category">
          ${p.category}
        </p>

        <h3>
          <a href="product.html?id=${encodeURIComponent(p.id)}">
            ${p.name}
          </a>
        </h3>

        <div class="product-card-bottom">
          <strong>${money(p.price)}</strong>

          <button
            class="quick-add"
            data-add="${p.id}"
            aria-label="Add ${p.name} to cart"
          >+</button>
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
  const el = document.querySelector("#featured-products");

  if (!el) return;

  el.innerHTML = AVAILABLE_PRODUCTS
    .slice(0, 4)
    .map(productCard)
    .join("");

  bindAddButtons(el);
}

/* =====================================================
   SHOP PAGE
   ===================================================== */

function renderShop() {
  const grid = document.querySelector("#shop-products");

  if (!grid) return;

  const category = document.querySelector("#category-filter");
  const sort = document.querySelector("#sort-filter");
  const search = document.querySelector("#search-products");

  if (!category || !sort || !search) return;

  const params = new URLSearchParams(location.search);

  if (params.has("category")) {
    category.value = params.get("category");
  }

  function update() {
    let list = [...AVAILABLE_PRODUCTS];

    if (category.value !== "all") {
      list = list.filter(
        p => p.category === category.value
      );
    }

    const q = search.value.trim().toLowerCase();

    if (q) {
      list = list.filter(p =>
        (
          p.name + " " +
          p.short + " " +
          p.category
        ).toLowerCase().includes(q)
      );
    }

    if (sort.value === "low") {
      list.sort((a, b) => a.price - b.price);
    }

    if (sort.value === "high") {
      list.sort((a, b) => b.price - a.price);
    }

    if (sort.value === "name") {
      list.sort((a, b) =>
        a.name.localeCompare(b.name)
      );
    }

    grid.innerHTML = list.length
      ? list.map(productCard).join("")
      : `
        <div class="empty-state">
          <h3>No products found</h3>
          <p>Try another category or search term.</p>
        </div>
      `;

    const resultCount =
      document.querySelector("#result-count");

    if (resultCount) {
      resultCount.textContent =
        `${list.length} product${list.length === 1 ? "" : "s"}`;
    }

    bindAddButtons(grid);
  }

  category.addEventListener("change", update);
  sort.addEventListener("change", update);
  search.addEventListener("input", update);

  update();
}

/* =====================================================
   PRODUCT DETAILS PAGE
   ===================================================== */

function renderProduct() {
  const root = document.querySelector("#product-detail");

  if (!root) return;

  const id = new URLSearchParams(location.search).get("id");

  const p = AVAILABLE_PRODUCTS.find(
    product => product.id === id
  );

  if (!p) {
    root.innerHTML = `
      <div class="empty-state">
        <h2>Product not available</h2>

        <p>
          This product image has not been uploaded yet.
        </p>

        <a class="btn btn-gold" href="shop.html">
          Return to shop
        </a>
      </div>
    `;

    return;
  }

  document.title = `${p.name} | Journey Aviation LLC`;

  root.innerHTML = `
    <div class="detail-image">
      <img src="${p.image}" alt="${p.name}">
    </div>

    <div class="detail-info">

      <p class="eyebrow">${p.tag}</p>

      <p class="product-category">
        ${p.category}
      </p>

      <h1>${p.name}</h1>

      <div class="detail-price">
        ${money(p.price)}
      </div>

      <p class="detail-description">
        ${p.description}
      </p>

      <div class="availability">
        <span></span>
        Demonstration product — availability not confirmed
      </div>

      <button
        class="btn btn-gold add-detail"
        data-add="${p.id}"
      >
        Add to cart <span>↗</span>
      </button>

      <p class="small-note">
        No payment is collected on this demonstration website.
      </p>

      <div class="spec-table">
        <h3>Product overview</h3>

        ${(p.specs || []).map(s => `
          <div>
            <span>${s[0]}</span>
            <strong>${s[1]}</strong>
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

        <p>
          Explore the Journey Aviation LLC collection
          to discover your next aviation piece.
        </p>

        <a class="btn btn-gold" href="shop.html">
          Explore the shop ↗
        </a>
      </div>
    `;

    return;
  }

  let total = 0;

  const rows = cart.map(item => {
    const p = AVAILABLE_PRODUCTS.find(
      x => x.id === item.id
    );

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
          <button
            data-qty="${p.id}"
            data-change="-1"
            aria-label="Decrease quantity"
          >−</button>

          <span>${item.qty}</span>

          <button
            data-qty="${p.id}"
            data-change="1"
            aria-label="Increase quantity"
          >+</button>
        </div>

        <strong>${money(p.price * item.qty)}</strong>

        <button
          class="remove-item"
          data-remove="${p.id}"
          aria-label="Remove ${p.name}"
        >×</button>
      </div>
    `;
  }).join("");

  root.innerHTML = `
    <div class="cart-list">
      ${rows}
    </div>

    <div class="cart-summary">
      <div>
        <span>Subtotal</span>
        <strong>${money(total)}</strong>
      </div>

      <p>
        Shipping and taxes are calculated after business setup.
        This is a demonstration cart only.
      </p>

      <button class="btn btn-gold checkout-demo">
        Proceed to checkout ↗
      </button>

      <a class="text-link" href="shop.html">
        Continue shopping
      </a>
    </div>
  `;

  root.querySelectorAll("[data-qty]").forEach(btn => {
    btn.addEventListener("click", () => {
      let c = getCart();

      const item = c.find(
        x => x.id === btn.dataset.qty
      );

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
      saveCart(
        getCart().filter(x => x.id !== btn.dataset.remove)
      );

      renderCart();
    });
  });

  root.querySelector(".checkout-demo").addEventListener("click", () => {
    showToast("Demo only — checkout is not connected.");
  });
}

/* =====================================================
   FOOTER
   ===================================================== */

function setupFooter() {
  document.querySelectorAll(".site-footer").forEach(f => {
    f.innerHTML = `
      <div class="footer-main">

        <div class="footer-brand">
          <a href="index.html">
            <img src="assets/logo.svg" alt="Journey Aviation LLC">
          </a>

          <p>
            Premium aviation collectibles and hobby products
            for enthusiasts, collectors and flight simulation fans.
          </p>

          <div class="footer-contact">
            <strong>745 N 59th St.</strong>
            <span>East St. Louis, IL 62203, United States</span>

            <a href="mailto:Journeyaviation@outlook.com">
              Journeyaviation@outlook.com
            </a>

            <span>
              Customer service: Monday–Friday,
              7:00 AM–5:00 PM Eastern Time
            </span>
          </div>
        </div>

        <div>
          <h4>EXPLORE</h4>
          <a href="shop.html">Shop all</a>
          <a href="shop.html?category=models">Aircraft models</a>
          <a href="shop.html?category=cargo">Cargo aircraft</a>
          <a href="shop.html?category=military">Military aircraft</a>
          <a href="shop.html?category=vintage">Vintage aircraft</a>
        </div>

        <div>
          <h4>COMPANY</h4>
          <a href="about.html">About us</a>
          <a href="contact.html">Contact us</a>
        </div>

        <div>
          <h4>CUSTOMER INFORMATION</h4>
          <a href="shipping.html">Shipping information</a>
          <a href="returns.html">Returns &amp; refunds</a>
          <a href="privacy.html">Privacy policy</a>
          <a href="terms.html">Terms &amp; conditions</a>
        </div>

      </div>

      <div class="footer-bottom">
        <span>© ${new Date().getFullYear()} Journey Aviation LLC.</span>
        <span>United States · Prices displayed in USD</span>
      </div>

      <p class="demo-disclaimer">
        DEMONSTRATION STORE: Product listings, images and prices
        are illustrative. Supplier details, stock and licensing
        are unverified. Checkout, payments and enquiry forms
        are not connected.
      </p>
    `;
  });
}

/* =====================================================
   FORMS
   ===================================================== */

function setupForms() {
  document.querySelectorAll(".newsletter-form").forEach(f => {
    f.addEventListener("submit", e => {
      e.preventDefault();

      showToast(
        "Thanks! Newsletter signup is a demo and is not saved."
      );

      f.reset();
    });
  });

  const contact = document.querySelector("#contact-form");

  if (contact) {
    contact.addEventListener("submit", e => {
      e.preventDefault();

      const feedback =
        document.querySelector("#contact-feedback");

      if (feedback) {
        feedback.textContent =
          "Thank you. This demo form is working visually, but no message has been sent.";
      }

      contact.reset();
    });
  }
}

/* =====================================================
   MOBILE MENU
   ===================================================== */

function setupMenu() {
  const btn = document.querySelector(".menu-toggle");
  const nav = document.querySelector(".main-nav");

  if (btn && nav) {
    btn.addEventListener("click", () => {
      const open = nav.classList.toggle("open");

      btn.setAttribute("aria-expanded", String(open));
      btn.textContent = open ? "×" : "☰";
    });
  }
}

/* =====================================================
   INITIALIZE WEBSITE
   ===================================================== */

async function initApp() {
  setupFooter();
  setupMenu();
  setupForms();

  try {
    AVAILABLE_PRODUCTS = await checkProductImages();
  } catch (error) {
    console.error("Could not check product images:", error);
    AVAILABLE_PRODUCTS = [];
  }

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
