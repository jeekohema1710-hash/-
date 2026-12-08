/* ==========================================================================
   期末作業 - 范茹瓊 (PHẠM NHƯ QUỲNH)
   Modular Shared UI Engine (script.js):
   - Reusable Header, Login Modal, Back-to-Top, and Dark Footer Injection
   - Reusable Star Card & 6 Distinct Merchandise Renderer (Zero Code Duplication)
   - 5 Component States Radio Controller + Button Click Color Toggle
   ========================================================================== */

const STAR_SVG_PATH = "M100 10 L132 56 L186 73 L152 118 L153 174 L100 156 L47 174 L48 118 L14 73 L68 56 Z";

const STAR_FILL = {
  pink: "#FFC2D8",
  yellow: "#FFE3BC",
  mint: "#7BD5DB"
};

/* 3 Character Introduce Cards (RAT · OX · CAT/SECRET) */
const CHARACTER_CARDS_DATA = [
  {
    id: "rat",
    title: "RAT",
    theme: "pink",
    img: "./img/card_rat_art.png",
    alt: "RAT Character IP",
    desc: "Character IP creation, licensing & brand collaborations",
    href: "./rat.html",
    btnText: "See more"
  },
  {
    id: "ox",
    title: "OX",
    theme: "yellow",
    img: "./img/ox_hero_action.png",
    alt: "OX Character IP",
    desc: "Character IP creation, licensing & brand collaborations",
    href: "./ox.html",
    btnText: "See more"
  },
  {
    id: "cat-secret",
    title: "CAT · SECRET",
    theme: "mint",
    img: "./img/card_secret_mouse.png",
    alt: "Mystery Secret Character IP",
    desc: "Hidden blindbox mystery edition — click to reveal or unlock!",
    href: "./rat.html",
    btnText: "See more",
    isSecret: true
  }
];

/* 6 DISTINCT Merchandise Items (Zero Duplicates, All Transparent PNGs!) */
const MERCH_ITEMS_DATA = [
  {
    id: "merch-tote",
    category: "tote",
    theme: "pink",
    kicker: "01 · TOTE BAG COLLECTION",
    title: "越南越愛 Yellow-Strap Canvas Tote",
    price: "$34.99",
    img: "./img/merch_tote_bag.png"
  },
  {
    id: "merch-badana",
    category: "badana",
    theme: "mint",
    kicker: "02 · SILK BADANA COLLECTION",
    title: "6-Zodiac Folk Silk Badana Scarf",
    price: "$24.99",
    img: "./img/merch_bandana_composed.png"
  },
  {
    id: "merch-tshirt",
    category: "tshirt",
    theme: "pink",
    kicker: "03 · APPAREL COLLECTION",
    title: "Oversized Graphic Cotton T-Shirt",
    price: "$44.99",
    img: "./img/merch_tshirt.png"
  },
  {
    id: "merch-keychain",
    category: "keychain",
    theme: "mint",
    kicker: "04 · KEYCHAIN COLLECTION",
    title: "6-Zodiac Acrylic Keychain Set",
    price: "$18.99",
    img: "./img/merch_keychains_6.png"
  },
  {
    id: "merch-stickers",
    category: "keychain badana",
    theme: "yellow",
    kicker: "05 · STATIONERY COLLECTION",
    title: "Die-Cut Meme & 6-Zodiac Sticker Pack",
    price: "$12.99",
    img: "./img/merch_stickers.png"
  },
  {
    id: "merch-blindbox",
    category: "keychain tote",
    theme: "mint",
    kicker: "06 · ART TOY & CHARM",
    title: "3D Vinyl Blindbox & Beaded Phone Charm",
    price: "$29.99",
    img: "./img/merch_blindbox_charm.png"
  }
];

/* 1. Shared Header HTML Generator */
function renderSiteHeader(activePage) {
  const isAct = (p) => (activePage === p ? "active" : "");
  return `
    <div class="top-utility-row">
      <div class="search-pill">
        <input type="text" placeholder="Search characters, IP..." aria-label="Search characters, IP" />
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line>
        </svg>
      </div>
      <a href="./index.html" class="brand-logo-link" aria-label="越南越愛 Home">
        <img src="./img/logo_vietnam.svg" alt="越南越愛 Logo" class="brand-logo-img" />
      </a>
      <div class="utility-icons">
        <a href="./contact.html" class="util-icon-btn" title="Customer Support" aria-label="Customer Support">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 18v-6a9 9 0 0 1 18 0v6"/><path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"/></svg>
        </a>
        <button type="button" class="util-icon-btn js-open-login" title="Sign In or Register" aria-label="Sign In or Register">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="8" r="4"/><path d="M20 21a8 8 0 1 0-16 0"/></svg>
        </button>
        <a href="./product.html" class="util-icon-btn" title="Wishlist" aria-label="Wishlist">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
        </a>
        <button type="button" class="util-icon-btn js-open-cart" title="Shopping Cart" aria-label="Open Shopping Cart">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>
          <span class="cart-badge" id="cartCountBadge">0</span>
        </button>
      </div>
    </div>

    <nav class="navigation-links-row" aria-label="Main Sitemap Navigation">
      <div class="nav-item-wrap">
        <a href="./index.html" class="nav-link-item ${isAct("home")}">NEW <span class="nav-chev">▾</span></a>
      </div>
      <div class="nav-item-wrap">
        <a href="./rat.html" class="nav-link-item ${isAct("rat") || isAct("ox") ? "active" : ""}">Character <span class="nav-chev">▾</span></a>
        <div class="nav-dropdown-panel">
          <a href="./rat.html" class="${activePage === "rat" ? "active-sub" : ""}">Rat</a>
          <a href="./ox.html" class="${activePage === "ox" ? "active-sub" : ""}">Ox</a>
        </div>
      </div>
      <div class="nav-item-wrap">
        <a href="./story.html" class="nav-link-item ${isAct("story")}">Story <span class="nav-chev">▾</span></a>
      </div>
      <div class="nav-item-wrap">
        <a href="./product.html" class="nav-link-item ${isAct("product")}">Product <span class="nav-chev">▾</span></a>
        <div class="nav-dropdown-panel">
          <a href="./product.html#keychain">Keychain</a>
          <a href="./product.html#tote">Tote</a>
          <a href="./product.html#tshirt">T-shirt</a>
          <a href="./product.html#badana">Badana</a>
        </div>
      </div>
      <div class="nav-item-wrap">
        <a href="./artist.html" class="nav-link-item ${isAct("artist")}">Artist <span class="nav-chev">▾</span></a>
        <div class="nav-dropdown-panel">
          <a href="./artist.html#cv">CV</a>
          <a href="./artist.html#portfolio">Portfolio</a>
        </div>
      </div>
      <div class="nav-item-wrap">
        <a href="./contact.html" class="nav-link-item ${isAct("contact")}">Contact</a>
      </div>
    </nav>
  `;
}

/* 2. Shared Dark Footer + Login Modal HTML Generator */
function renderSiteFooter() {
  return `
    <div class="container">
      <div class="footer-columns-grid">
        <div>
          <h4 class="footer-col-title">JOIN THE COMMUNITY</h4>
          <p class="footer-col-desc">Updates on new character IP releases, exhibitions, and limited merchandise drops.</p>
          <form class="newsletter-pill-form" onsubmit="event.preventDefault(); alert('Subscribed!');">
            <input type="email" placeholder="Your email address" aria-label="Your email address" required />
            <button type="submit">Sign Up</button>
          </form>
        </div>
        <div>
          <h4 class="footer-col-title">INTRODUCE</h4>
          <div class="footer-links-list">
            <a href="./story.html">Brand Story</a>
            <a href="./artist.html#cv">Author Introduction</a>
            <a href="./rat.html">THE RAT</a>
            <a href="./ox.html">THE OX</a>
          </div>
        </div>
        <div>
          <h4 class="footer-col-title">INFORMATION</h4>
          <div class="footer-links-list">
            <a href="./artist.html#portfolio">Design Services</a>
            <a href="./index.html#story-preview">Partners &amp; Clients</a>
            <a href="./contact.html">Contact Studio</a>
          </div>
        </div>
        <div>
          <h4 class="footer-col-title">SHOP MERCH</h4>
          <div class="footer-links-list">
            <a href="./product.html#keychain">Acrylic Keychains</a>
            <a href="./product.html#badana">Silk Bandanas</a>
            <a href="./product.html#tote">Canvas Tote Bags</a>
            <a href="./product.html#tshirt">Oversized T-Shirts</a>
          </div>
        </div>
      </div>
      <div class="footer-bottom-bar">
        <span>© 2026 Jee Phạm Studio · All Rights Reserved.</span>
        <div class="tri-dots-row" aria-hidden="true">
          <span class="tri-dot pink"></span>
          <span class="tri-dot mint"></span>
          <span class="tri-dot yellow"></span>
        </div>
      </div>
    </div>
  `;
}

/* 3. Render Character Cards Grid */
function renderCharacterGrid(container) {
  container.innerHTML = CHARACTER_CARDS_DATA.map((c) => `
    <article class="char-star-card theme-${c.theme}" id="${c.id}">
      <div class="star-visual-stage">
        <svg class="star-backdrop-svg" viewBox="0 0 200 200" aria-hidden="true">
          <path fill="${STAR_FILL[c.theme]}" d="${STAR_SVG_PATH}"/>
        </svg>
        <img src="${c.img}" alt="${c.alt}" class="stage-char-img" />
      </div>
      <h3 class="char-card-title">${c.title}</h3>
      <p class="char-card-desc">${c.desc}</p>
      <a href="${c.href}" class="btn-pill btn-${c.theme}">
        <span class="norm-text">${c.btnText}</span>
        <span class="err-text">⚠ Invalid</span>
      </a>
    </article>
  `).join("");
}

/* 4. Render 6 Distinct Merchandise Cards Grid */
function renderMerchGrid(container) {
  container.innerHTML = MERCH_ITEMS_DATA.map((m) => `
    <article class="shop-star-card theme-${m.theme}" id="${m.id}" data-category="${m.category}">
      <div class="shop-visual-stage">
        <svg class="star-backdrop-svg" viewBox="0 0 200 200" aria-hidden="true">
          <path fill="${STAR_FILL[m.theme]}" d="${STAR_SVG_PATH}"/>
        </svg>
        <img src="${m.img}" alt="${m.title}" class="stage-char-img" />
      </div>
      <span class="shop-meta-kicker">${m.kicker}</span>
      <h3 class="shop-meta-title">${m.title}</h3>
      <div class="shop-price-action-row">
        <span class="shop-price-tag">${m.price}</span>
        <button type="button" class="btn-pill btn-${m.theme} shop-pick-btn" data-merch-id="${m.id}">
          <span class="norm-text">Add to Cart</span>
          <span class="err-text">⚠ Invalid</span>
        </button>
      </div>
    </article>
  `).join("");
}

document.addEventListener("DOMContentLoaded", () => {
  // Inject Shared Header & Footer
  const headerEl = document.querySelector(".site-header[data-active-page]");
  if (headerEl) {
    headerEl.innerHTML = renderSiteHeader(headerEl.getAttribute("data-active-page"));
  }
  const footerEl = document.querySelector(".site-footer-dark[data-shared-footer]");
  if (footerEl) {
    footerEl.innerHTML = renderSiteFooter();
  }

  // Render Reusable Character Cards & 6 Distinct Merchandise Cards
  const charGridEl = document.getElementById("jsCharacterCardsGrid");
  if (charGridEl) renderCharacterGrid(charGridEl);

  const merchGridEl = document.getElementById("jsMerchGrid6");
  if (merchGridEl) renderMerchGrid(merchGridEl);

  // Loading Overlay auto-hide
  const loadingOverlay = document.getElementById("loadingOverlay");
  if (loadingOverlay) {
    setTimeout(() => loadingOverlay.classList.add("is-hidden"), 1050);
  }

  // Button Click Color Toggle (DS / Button_Pill 5 States convention)
  document.addEventListener("click", (e) => {
    const btn = e.target.closest(".btn-pill");
    if (!btn) return;
    if (btn.classList.contains("is-disabled") || btn.disabled) {
      e.preventDefault();
      return;
    }
    btn.classList.toggle("is-clicked");

    if (btn.classList.contains("shop-pick-btn")) {
      e.preventDefault();
      const merchId = btn.getAttribute("data-merch-id");
      const item = MERCH_ITEMS_DATA.find((x) => x.id === merchId);
      if (item) {
        addToCart(item);
        const norm = btn.querySelector(".norm-text");
        if (norm) {
          norm.textContent = "✓ Added";
          btn.classList.add("is-clicked");
          clearTimeout(btn._addedTimer);
          btn._addedTimer = setTimeout(() => {
            norm.textContent = "Add to Cart";
            btn.classList.remove("is-clicked");
          }, 1100);
        }
      }
    }
  });

  // 5 Component States Radio Switcher (Video 3: input[type="radio"]:checked + label)
  document.querySelectorAll('input[name="compStateRadio"]').forEach((radio) => {
    radio.addEventListener("change", () => {
      document.querySelectorAll(".js-state-scope").forEach((scope) => {
        scope.className = `js-state-scope state-mode-${radio.value}`;
      });
    });
  });

  // Merchandise Category Radio Filter (All / Keychain / Tote / T-shirt / Badana)
  const shopRadios = document.querySelectorAll('input[name="shopCategoryFilter"]');
  if (shopRadios.length > 0) {
    const applyShopFilter = (cat) => {
      document.querySelectorAll(".shop-star-card[data-category]").forEach((card) => {
        const cats = (card.getAttribute("data-category") || "").split(" ");
        card.style.display = (cat === "all" || cats.includes(cat)) ? "flex" : "none";
      });
    };
    shopRadios.forEach((r) => r.addEventListener("change", () => applyShopFilter(r.value)));
    const hash = window.location.hash.replace("#", "").toLowerCase();
    if (["keychain", "tote", "tshirt", "badana"].includes(hash)) {
      const target = document.querySelector(`input[name="shopCategoryFilter"][value="${hash}"]`);
      if (target) {
        target.checked = true;
        applyShopFilter(hash);
      }
    }
  }

  // Artist Page Filter (All / CV / Illustration / Graphic Design / Photography)
  const artistRadios = document.querySelectorAll('input[name="artistSectionFilter"]');
  if (artistRadios.length > 0) {
    const applyArtistFilter = (sec) => {
      document.querySelectorAll(".behance-slide-figure[data-section]").forEach((fig) => {
        const secs = (fig.getAttribute("data-section") || "").split(" ");
        fig.style.display = (sec === "all" || secs.includes(sec)) ? "block" : "none";
      });
    };
    artistRadios.forEach((r) => r.addEventListener("change", () => applyArtistFilter(r.value)));
    const hash = window.location.hash.replace("#", "").toLowerCase();
    if (["cv", "portfolio", "illustration", "design", "photography"].includes(hash)) {
      const target = document.querySelector(`input[name="artistSectionFilter"][value="${hash}"]`);
      if (target) {
        target.checked = true;
        applyArtistFilter(hash);
      }
    }
  }

  // Login Modal & Back-to-Top
  const loginModal = document.getElementById("loginModalBackdrop");
  if (loginModal) {
    document.querySelectorAll(".js-open-login").forEach((b) => {
      b.addEventListener("click", (e) => {
        e.preventDefault();
        loginModal.classList.add("is-open");
      });
    });
    const closeBtn = document.getElementById("closeLoginModal");
    if (closeBtn) closeBtn.addEventListener("click", () => loginModal.classList.remove("is-open"));
    loginModal.addEventListener("click", (e) => {
      if (e.target === loginModal) loginModal.classList.remove("is-open");
    });
  }

  const backToTopBtn = document.getElementById("backToTopBtn");
  if (backToTopBtn) {
    backToTopBtn.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
  }
});


/* ==================== 5. INTERACTIVE SHOPPING CART CONTROLLER ==================== */
const CART_STORAGE_KEY = "vnvy_shopping_cart_v1";
let cartToastTimer = null;

function readCart() {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch (_) {
    return [];
  }
}

function saveCart(items) {
  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
  } catch (_) {}
  updateCartUI();
}

function parsePriceNum(priceStr) {
  const n = parseFloat(String(priceStr || "0").replace(/[^0-9.]/g, ""));
  return Number.isNaN(n) ? 0 : n;
}

function addToCart(merchItem) {
  const items = readCart();
  const existing = items.find((i) => i.id === merchItem.id);
  if (existing) {
    existing.qty += 1;
  } else {
    items.push({
      id: merchItem.id,
      title: merchItem.title,
      price: merchItem.price,
      img: merchItem.img,
      qty: 1
    });
  }
  saveCart(items);
  showCartToast(`Added "${merchItem.title}" to cart`);
}

function changeCartQty(id, delta) {
  const items = readCart();
  const idx = items.findIndex((i) => i.id === id);
  if (idx < 0) return;
  items[idx].qty += delta;
  if (items[idx].qty <= 0) items.splice(idx, 1);
  saveCart(items);
}

function removeCartItem(id) {
  saveCart(readCart().filter((i) => i.id !== id));
}

function clearCart() {
  saveCart([]);
}

function ensureCartUI() {
  if (document.getElementById("vnvyCartBackdrop")) return;

  const backdrop = document.createElement("div");
  backdrop.id = "vnvyCartBackdrop";
  backdrop.className = "vnvy-cart-backdrop";
  backdrop.setAttribute("role", "dialog");
  backdrop.setAttribute("aria-modal", "true");
  backdrop.setAttribute("aria-label", "Shopping Cart");
  backdrop.innerHTML = `
    <div class="vnvy-cart-drawer">
      <div class="vnvy-cart-header">
        <h3 class="vnvy-cart-title">Shopping Bag</h3>
        <button type="button" class="vnvy-cart-close" id="vnvyCartClose" aria-label="Close Cart">×</button>
      </div>
      <div class="vnvy-cart-items" id="vnvyCartItems"></div>
      <div class="vnvy-cart-footer">
        <div class="vnvy-cart-total-row">
          <span>Subtotal</span>
          <span class="vnvy-cart-total-val" id="vnvyCartTotal">$0.00</span>
        </div>
        <div class="vnvy-cart-actions">
          <button type="button" class="vnvy-cart-clear" id="vnvyCartClear">Clear</button>
          <button type="button" class="vnvy-cart-checkout" id="vnvyCartCheckout">Checkout</button>
        </div>
      </div>
    </div>
  `;
  document.body.appendChild(backdrop);

  const toast = document.createElement("div");
  toast.id = "vnvyCartToast";
  toast.className = "vnvy-cart-toast";
  toast.innerHTML = `<span id="vnvyCartToastMsg">Added to cart</span><button type="button" id="vnvyToastViewBtn">View Bag</button>`;
  document.body.appendChild(toast);

  document.getElementById("vnvyCartClose").addEventListener("click", closeCartDrawer);
  backdrop.addEventListener("click", (e) => {
    if (e.target === backdrop) closeCartDrawer();
  });
  document.getElementById("vnvyToastViewBtn").addEventListener("click", () => {
    toast.classList.remove("is-show");
    openCartDrawer();
  });
  document.getElementById("vnvyCartClear").addEventListener("click", () => {
    if (readCart().length > 0) clearCart();
  });
  document.getElementById("vnvyCartCheckout").addEventListener("click", () => {
    const items = readCart();
    if (items.length === 0) {
      alert("Your shopping bag is currently empty!");
      return;
    }
    const total = items.reduce((sum, i) => sum + parsePriceNum(i.price) * i.qty, 0);
    const count = items.reduce((sum, i) => sum + i.qty, 0);
    alert(`Thank you for your order!\nItems: ${count}\nTotal: $${total.toFixed(2)}\nConfirmation will be sent via jeekohema1710@gmail.com.`);
    clearCart();
    closeCartDrawer();
  });

  document.getElementById("vnvyCartItems").addEventListener("click", (e) => {
    const dec = e.target.closest("[data-cart-dec]");
    if (dec) return changeCartQty(dec.getAttribute("data-cart-dec"), -1);
    const inc = e.target.closest("[data-cart-inc]");
    if (inc) return changeCartQty(inc.getAttribute("data-cart-inc"), 1);
    const rem = e.target.closest("[data-cart-rem]");
    if (rem) return removeCartItem(rem.getAttribute("data-cart-rem"));
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeCartDrawer();
  });
}

function openCartDrawer() {
  ensureCartUI();
  updateCartUI();
  const backdrop = document.getElementById("vnvyCartBackdrop");
  if (backdrop) backdrop.classList.add("is-open");
}

function closeCartDrawer() {
  const backdrop = document.getElementById("vnvyCartBackdrop");
  if (backdrop) backdrop.classList.remove("is-open");
}

function showCartToast(msg) {
  ensureCartUI();
  const toast = document.getElementById("vnvyCartToast");
  const msgEl = document.getElementById("vnvyCartToastMsg");
  if (!toast || !msgEl) return;
  msgEl.textContent = msg;
  toast.classList.add("is-show");
  clearTimeout(cartToastTimer);
  cartToastTimer = setTimeout(() => toast.classList.remove("is-show"), 2600);
}

function updateCartUI() {
  const items = readCart();
  const totalCount = items.reduce((sum, i) => sum + i.qty, 0);
  const badge = document.getElementById("cartCountBadge");
  if (badge) badge.textContent = String(totalCount);

  const listEl = document.getElementById("vnvyCartItems");
  const totalEl = document.getElementById("vnvyCartTotal");
  if (!listEl || !totalEl) return;

  if (items.length === 0) {
    listEl.innerHTML = `<div class="vnvy-cart-empty">Your shopping bag is empty.<br />Click <strong>Add to Cart</strong> on any item!</div>`;
    totalEl.textContent = "$0.00";
    return;
  }

  let subtotal = 0;
  listEl.innerHTML = items.map((i) => {
    const unit = parsePriceNum(i.price);
    subtotal += unit * i.qty;
    return `
      <div class="vnvy-cart-item">
        <img src="${i.img}" alt="${i.title}" class="vnvy-cart-thumb" />
        <div class="vnvy-cart-item-info">
          <h4>${i.title}</h4>
          <div class="vnvy-cart-item-price">${i.price}</div>
          <div class="vnvy-cart-qty-row">
            <button type="button" class="vnvy-qty-btn" data-cart-dec="${i.id}" aria-label="Decrease quantity">−</button>
            <span class="vnvy-qty-val">${i.qty}</span>
            <button type="button" class="vnvy-qty-btn" data-cart-inc="${i.id}" aria-label="Increase quantity">+</button>
          </div>
        </div>
        <button type="button" class="vnvy-cart-remove" data-cart-rem="${i.id}" title="Remove item" aria-label="Remove item">×</button>
      </div>
    `;
  }).join("");
  totalEl.textContent = `$${subtotal.toFixed(2)}`;
}

document.addEventListener("DOMContentLoaded", () => {
  ensureCartUI();
  updateCartUI();
  document.addEventListener("click", (e) => {
    if (e.target.closest(".js-open-cart")) {
      e.preventDefault();
      openCartDrawer();
    }
  });
});
