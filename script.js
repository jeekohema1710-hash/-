/* ==========================================================================
   期末作業 - 11320614 范茹瓊 (PHẠM NHƯ QUỲNH)
   Modular Shared UI Engine (script.js):
   - Reusable Header, Login Modal, Back-to-Top, and Dark Footer Injection
   - Reusable Star Card & 6 Distinct Merchandise Renderer (Zero Code Duplication)
   - 5 Component States Radio Controller + Button Click Color Toggle
   ========================================================================== */

const STAR_SVG_PATH = "M100 10 L132 56 L186 73 L152 118 L153 174 L100 156 L47 174 L48 118 L14 73 L68 56 Z";

const STAR_FILL = {
  pink: "#FF9DC1",
  yellow: "#FFE3BC",
  mint: "#7BD5DB"
};

/* 3 Character Introduce Cards (RAT · OX · CAT/SECRET) */
const CHARACTER_CARDS_DATA = [
  {
    id: "rat",
    title: "RAT",
    theme: "mint",
    img: "./img/card_rat_art.png",
    alt: "RAT Character IP (Chuột Tý)",
    desc: "Character IP creation, licensing & brand collaborations",
    href: "./rat.html",
    btnText: "See more"
  },
  {
    id: "ox",
    title: "OX",
    theme: "pink",
    img: "./img/ox_hero_action.png",
    alt: "OX Character IP (Trâu Ngưu)",
    desc: "Character IP creation, licensing & brand collaborations",
    href: "./ox.html",
    btnText: "See more"
  },
  {
    id: "cat-secret",
    title: "CAT · SECRET",
    theme: "yellow",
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
    theme: "yellow",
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
        <img src="./img/logo_vietnam.png" alt="越南越愛 Logo" class="brand-logo-img" />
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
        <a href="./product.html" class="util-icon-btn" title="Shopping Bag" aria-label="Shopping Bag">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>
          <span class="cart-badge" id="cartCountBadge">2</span>
        </a>
      </div>
    </div>

    <nav class="navigation-links-row" aria-label="Main Sitemap Navigation">
      <div class="nav-item-wrap">
        <a href="./index.html" class="nav-link-item ${isAct("home")}">NEW <span class="nav-chev">▾</span></a>
      </div>
      <div class="nav-item-wrap">
        <a href="./rat.html" class="nav-link-item ${isAct("rat") || isAct("ox") ? "active" : ""}">Character <span class="nav-chev">▾</span></a>
        <div class="nav-dropdown-panel">
          <a href="./rat.html" class="${activePage === "rat" ? "active-sub" : ""}">Rat (Chuột Tý) <span>→</span></a>
          <a href="./ox.html" class="${activePage === "ox" ? "active-sub" : ""}">Ox (Trâu Ngưu) <span>→</span></a>
        </div>
      </div>
      <div class="nav-item-wrap">
        <a href="./story.html" class="nav-link-item ${isAct("story")}">Story <span class="nav-chev">▾</span></a>
      </div>
      <div class="nav-item-wrap">
        <a href="./product.html" class="nav-link-item ${isAct("product")}">Product <span class="nav-chev">▾</span></a>
        <div class="nav-dropdown-panel">
          <a href="./product.html#keychain">Keychain <span>→</span></a>
          <a href="./product.html#tote">Tote <span>→</span></a>
          <a href="./product.html#tshirt">T-shirt <span>→</span></a>
          <a href="./product.html#badana">Badana <span>→</span></a>
        </div>
      </div>
      <div class="nav-item-wrap">
        <a href="./artist.html" class="nav-link-item ${isAct("artist")}">Artist <span class="nav-chev">▾</span></a>
        <div class="nav-dropdown-panel">
          <a href="./artist.html#cv">CV (范茹瓊) <span>→</span></a>
          <a href="./artist.html#portfolio">Portfolio 2024 <span>→</span></a>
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
            <a href="./rat.html">THE RAT (Chuột Tý)</a>
            <a href="./ox.html">THE OX (Trâu Ngưu)</a>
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
        <span>© 2026 Jee Phạm Studio (11320614 范茹瓊) · All Rights Reserved.</span>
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
    <article class="shop-star-card" id="${m.id}" data-category="${m.category}">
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
        <button type="button" class="btn-pill btn-${m.theme} shop-pick-btn">
          <span class="norm-text">Pick Now</span>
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
      const badge = document.getElementById("cartCountBadge");
      if (badge) {
        const cur = parseInt(badge.textContent || "2", 10);
        badge.textContent = btn.classList.contains("is-clicked") ? String(cur + 1) : String(Math.max(0, cur - 1));
      }
      const norm = btn.querySelector(".norm-text");
      if (norm) norm.textContent = btn.classList.contains("is-clicked") ? "✓ Picked" : "Pick Now";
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
