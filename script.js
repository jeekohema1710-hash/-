/* ==========================================================================
   越南越愛 (Viet Nam Viet Yeu) — Modular Shared UI Engine (script.js)
   - Reusable Header (transparent SVG logo, Pricing menu, EN/繁中/VI switcher, Cart)
   - Reusable Character Introduce & Collection Goods Grid
   - Contact & Quotation Form API integration
   ========================================================================== */

const STAR_SVG_PATH = "M100 10 L132 56 L186 73 L152 118 L153 174 L100 156 L47 174 L48 118 L14 73 L68 56 Z";

const STAR_FILL = {
  pink: "#FFC2D8",
  yellow: "#FFE3BC",
  mint: "#7BD5DB"
};

/* 3 Character Introduce Cards (RAT=mint, OX=yellow, SECRET=pink) */
const CHARACTER_CARDS_DATA = [
  {
    id: "rat",
    title: "RAT",
    titleKey: "charRatTitle",
    theme: "mint",
    img: "./img/card_rat_art.png",
    alt: "RAT Character IP",
    descKey: "charDescMain",
    href: "./rat.html"
  },
  {
    id: "ox",
    title: "OX",
    titleKey: "charOxTitle",
    theme: "yellow",
    img: "./img/ox_hero_action.png",
    alt: "OX Character IP",
    descKey: "charDescMain",
    href: "./ox.html"
  },
  {
    id: "cat-secret",
    title: "SECRET",
    titleKey: "charCatTitle",
    theme: "pink",
    img: "./img/card_secret_mouse.png",
    alt: "Mystery Secret Character IP",
    descKey: "charDescSecret",
    href: "./rat.html",
    isSecret: true
  }
];

/* 6 Collection Items (Silk Badana = mint, matched title/price/button colors) */
const MERCH_ITEMS_DATA = [
  {
    id: "merch-tote",
    category: "tote",
    theme: "pink",
    kicker: "01 · TOTE BAG COLLECTION",
    title: "Canvas Tote",
    price: "$34.99",
    img: "./img/merch_tote_bag.png"
  },
  {
    id: "merch-badana",
    category: "badana",
    theme: "mint",
    kicker: "02 · SILK BADANA COLLECTION",
    title: "Silk Badana Scarf",
    price: "$24.99",
    img: "./img/merch_bandana_composed.png"
  },
  {
    id: "merch-tshirt",
    category: "tshirt",
    theme: "pink",
    kicker: "03 · APPAREL COLLECTION",
    title: "Oversized Cotton T-Shirt",
    price: "$44.99",
    img: "./img/merch_tshirt.png"
  },
  {
    id: "merch-keychain",
    category: "keychain",
    theme: "mint",
    kicker: "04 · KEYCHAIN COLLECTION",
    title: "Acrylic Keychain Set",
    price: "$18.99",
    img: "./img/merch_keychains_6.png"
  },
  {
    id: "merch-stickers",
    category: "keychain badana",
    theme: "yellow",
    kicker: "05 · STATIONERY COLLECTION",
    title: "Meme Sticker Pack",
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
        <input type="text" placeholder="Search characters, IP..." data-i18n-placeholder="searchPlaceholder" aria-label="Search characters, IP" />
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line>
        </svg>
      </div>
      <a href="./index.html" class="brand-logo-link" aria-label="越南越愛 Home">
        <img src="./img/logo_vietnam.svg" alt="越南越愛 Logo" class="brand-logo-img" />
      </a>
      <div class="utility-icons">
        <div class="lang-switcher-group" role="group" aria-label="Language Switcher">
          <button type="button" class="lang-pill-btn" data-lang="en">EN</button>
          <button type="button" class="lang-pill-btn" data-lang="zh">繁中</button>
          <button type="button" class="lang-pill-btn" data-lang="vi">VI</button>
        </div>
        <button type="button" class="util-icon-btn js-open-login" title="Sign In or Register" aria-label="Sign In or Register">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="8" r="4"/><path d="M20 21a8 8 0 1 0-16 0"/></svg>
        </button>
        <button type="button" class="util-icon-btn js-open-cart" title="Shopping Bag" aria-label="Open Shopping Bag">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>
          <span class="cart-badge" id="cartCountBadge">0</span>
        </button>
      </div>
    </div>

    <nav class="navigation-links-row" aria-label="Main Sitemap Navigation">
      <div class="nav-item-wrap">
        <a href="./index.html" class="nav-link-item ${isAct("home")}"><span data-i18n="navNew">NEW</span> <span class="nav-chev">▾</span></a>
      </div>
      <div class="nav-item-wrap">
        <a href="./rat.html" class="nav-link-item ${isAct("rat") || isAct("ox") ? "active" : ""}"><span data-i18n="navCharacter">Character</span> <span class="nav-chev">▾</span></a>
        <div class="nav-dropdown-panel">
          <a href="./rat.html" class="${activePage === "rat" ? "active-sub" : ""}" data-i18n="ddRat">Rat</a>
          <a href="./ox.html" class="${activePage === "ox" ? "active-sub" : ""}" data-i18n="ddOx">Ox</a>
        </div>
      </div>
      <div class="nav-item-wrap">
        <a href="./story.html" class="nav-link-item ${isAct("story")}"><span data-i18n="navStory">Story</span> <span class="nav-chev">▾</span></a>
      </div>
      <div class="nav-item-wrap">
        <a href="./product.html" class="nav-link-item ${isAct("product")}"><span data-i18n="navProduct">Product</span> <span class="nav-chev">▾</span></a>
        <div class="nav-dropdown-panel">
          <a href="./product.html#keychain" data-i18n="ddKeychain">Keychain</a>
          <a href="./product.html#tote" data-i18n="ddTote">Tote</a>
          <a href="./product.html#tshirt" data-i18n="ddTshirt">T-shirt</a>
          <a href="./product.html#badana" data-i18n="ddBadana">Badana</a>
        </div>
      </div>
      <div class="nav-item-wrap">
        <a href="./pricing.html" class="nav-link-item ${isAct("pricing")}"><span data-i18n="navPricing">Pricing</span> <span class="nav-chev">▾</span></a>
        <div class="nav-dropdown-panel">
          <a href="./pricing.html#ip-design" data-i18n="ddPricingIp">Character IP Design</a>
          <a href="./pricing.html#illustration" data-i18n="ddPricingIllust">Illustration &amp; Merch</a>
          <a href="./pricing.html#quote" data-i18n="ddPricingQuote">Request Quote</a>
        </div>
      </div>
      <div class="nav-item-wrap">
        <a href="./artist.html" class="nav-link-item ${isAct("artist")}"><span data-i18n="navArtist">Artist</span> <span class="nav-chev">▾</span></a>
        <div class="nav-dropdown-panel">
          <a href="./artist.html#cv" data-i18n="ddCv">CV</a>
          <a href="./artist.html#portfolio" data-i18n="ddPortfolio">Portfolio</a>
        </div>
      </div>
      <div class="nav-item-wrap">
        <a href="./contact.html" class="nav-link-item ${isAct("contact")}" data-i18n="navContact">Contact</a>
      </div>
    </nav>
  `;
}

/* 2. Shared Dark Footer HTML Generator */
function renderSiteFooter() {
  return `
    <div class="container">
      <div class="footer-columns-grid">
        <div>
          <h4 class="footer-col-title" data-i18n="footerJoin">JOIN THE COMMUNITY</h4>
          <p class="footer-col-desc" data-i18n="footerJoinDesc">Updates on new character IP releases, exhibitions, and limited merchandise drops.</p>
          <form class="newsletter-pill-form" onsubmit="event.preventDefault(); alert('Subscribed!');">
            <input type="email" placeholder="Your email address" aria-label="Your email address" required />
            <button type="submit" data-i18n="footerSignUp">Sign Up</button>
          </form>
        </div>
        <div>
          <h4 class="footer-col-title" data-i18n="footerIntroduce">INTRODUCE</h4>
          <div class="footer-links-list">
            <a href="./story.html" data-i18n="navStory">Story</a>
            <a href="./artist.html#cv" data-i18n="ddCv">CV</a>
            <a href="./rat.html">THE RAT</a>
            <a href="./ox.html">THE OX</a>
          </div>
        </div>
        <div>
          <h4 class="footer-col-title" data-i18n="footerInfo">INFORMATION</h4>
          <div class="footer-links-list">
            <a href="./pricing.html" data-i18n="navPricing">Pricing</a>
            <a href="./artist.html#portfolio" data-i18n="ddPortfolio">Portfolio</a>
            <a href="./contact.html" data-i18n="navContact">Contact</a>
          </div>
        </div>
        <div>
          <h4 class="footer-col-title" data-i18n="footerShop">SHOP MERCH</h4>
          <div class="footer-links-list">
            <a href="./product.html#keychain" data-i18n="ddKeychain">Keychain</a>
            <a href="./product.html#badana" data-i18n="ddBadana">Badana</a>
            <a href="./product.html#tote" data-i18n="ddTote">Tote</a>
            <a href="./product.html#tshirt" data-i18n="ddTshirt">T-shirt</a>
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
      <h3 class="char-card-title" data-i18n="${c.titleKey}">${c.title}</h3>
      <p class="char-card-desc" data-i18n="${c.descKey}">Character IP creation, licensing &amp; brand collaborations</p>
      <a href="${c.href}" class="btn-pill btn-${c.theme}">
        <span class="norm-text" data-i18n="seeMore">See more</span>
        <span class="err-text">⚠ Invalid</span>
      </a>
    </article>
  `).join("");
}

/* 4. Render 6 Collection Goods Cards Grid */
function renderMerchGrid(container) {
  container.innerHTML = MERCH_ITEMS_DATA.map((m, idx) => `
    <article class="shop-star-card theme-${m.theme}" id="${m.id}" data-category="${m.category}">
      <div class="shop-visual-stage">
        <svg class="star-backdrop-svg" viewBox="0 0 200 200" aria-hidden="true">
          <path fill="${STAR_FILL[m.theme]}" d="${STAR_SVG_PATH}"/>
        </svg>
        <img src="${m.img}" alt="${m.title}" class="stage-char-img" />
      </div>
      <span class="shop-meta-kicker" data-i18n="merch${idx + 1}Kicker">${m.kicker}</span>
      <h3 class="shop-meta-title" data-i18n="merch${idx + 1}Title">${m.title}</h3>
      <div class="shop-price-action-row">
        <span class="shop-price-tag">${m.price}</span>
        <button type="button" class="btn-pill btn-${m.theme} shop-pick-btn" data-merch-id="${m.id}">
          <span class="norm-text" data-i18n="addToCart">Add to Cart</span>
          <span class="err-text">⚠ Invalid</span>
        </button>
      </div>
    </article>
  `).join("");
}

document.addEventListener("DOMContentLoaded", () => {
  const headerEl = document.querySelector(".site-header[data-active-page]");
  if (headerEl) {
    headerEl.innerHTML = renderSiteHeader(headerEl.getAttribute("data-active-page"));
  }
  const footerEl = document.querySelector(".site-footer-dark[data-shared-footer]");
  if (footerEl) {
    footerEl.innerHTML = renderSiteFooter();
  }

  const charGridEl = document.getElementById("jsCharacterCardsGrid");
  if (charGridEl) renderCharacterGrid(charGridEl);

  const merchGridEl = document.getElementById("jsMerchGrid6");
  if (merchGridEl) renderMerchGrid(merchGridEl);

  if (window.VNVY_I18N) {
    window.VNVY_I18N.applyTranslations(document);
  }
  if (window.VNVY_CART) {
    window.VNVY_CART.renderCart();
  }

  const loadingOverlay = document.getElementById("loadingOverlay");
  if (loadingOverlay) {
    setTimeout(() => loadingOverlay.classList.add("is-hidden"), 950);
  }

  // Add to Cart & Button Click Handler
  document.addEventListener("click", (e) => {
    const btn = e.target.closest(".btn-pill");
    if (!btn) return;
    if (btn.classList.contains("is-disabled") || btn.disabled) {
      e.preventDefault();
      return;
    }

    if (btn.classList.contains("shop-pick-btn")) {
      e.preventDefault();
      const merchId = btn.getAttribute("data-merch-id");
      const item = MERCH_ITEMS_DATA.find((x) => x.id === merchId);
      if (item && window.VNVY_CART) {
        window.VNVY_CART.addItem(item);
        const norm = btn.querySelector(".norm-text");
        if (norm) {
          norm.textContent = window.VNVY_I18N ? window.VNVY_I18N.t("addedToCart") : "✓ Added";
          btn.classList.add("is-clicked");
          clearTimeout(btn._addedTimer);
          btn._addedTimer = setTimeout(() => {
            norm.textContent = window.VNVY_I18N ? window.VNVY_I18N.t("addToCart") : "Add to Cart";
            btn.classList.remove("is-clicked");
          }, 1100);
        }
      }
      return;
    }

    if (btn.classList.contains("js-pick-quote")) {
      const pkg = btn.getAttribute("data-package");
      const sel = document.getElementById("quoteServiceSelect");
      if (sel && pkg) sel.value = pkg;
      const quoteSec = document.getElementById("quote");
      if (quoteSec) quoteSec.scrollIntoView({ behavior: "smooth" });
    }
  });

  // Contact Forms -> Backend POST /api/contact
  document.querySelectorAll(".js-contact-form").forEach((form) => {
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const submitBtn = form.querySelector('button[type="submit"]');
      const label = submitBtn && submitBtn.querySelector(".norm-text");
      if (submitBtn) submitBtn.disabled = true;
      if (label && window.VNVY_I18N) label.textContent = window.VNVY_I18N.t("sending");

      const fd = new FormData(form);
      const payload = {
        name: String(fd.get("name") || "").trim(),
        email: String(fd.get("email") || "").trim(),
        message: String(fd.get("message") || "").trim(),
        lang: window.VNVY_I18N ? window.VNVY_I18N.getLang() : "en",
      };

      const res = window.VNVY_API
        ? await window.VNVY_API.sendContact(payload)
        : { ok: true, offline: true, record: { id: "LOCAL" } };

      alert(`Thank you! Message ${res.record ? res.record.id : ""} received for jeekohema1710@gmail.com.`);
      form.reset();
      if (submitBtn) submitBtn.disabled = false;
      if (label && window.VNVY_I18N) label.textContent = window.VNVY_I18N.t("sendMessage");
    });
  });

  // Quotation Form -> Backend POST /api/quotes
  const quoteForm = document.getElementById("jsQuoteForm");
  if (quoteForm) {
    quoteForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const submitBtn = quoteForm.querySelector('button[type="submit"]');
      const label = submitBtn && submitBtn.querySelector(".norm-text");
      if (submitBtn) submitBtn.disabled = true;
      if (label && window.VNVY_I18N) label.textContent = window.VNVY_I18N.t("sending");

      const fd = new FormData(quoteForm);
      const payload = {
        name: String(fd.get("name") || "").trim(),
        email: String(fd.get("email") || "").trim(),
        service: String(fd.get("service") || "").trim(),
        budget: String(fd.get("budget") || "").trim(),
        timeline: String(fd.get("timeline") || "").trim(),
        brief: String(fd.get("brief") || "").trim(),
        lang: window.VNVY_I18N ? window.VNVY_I18N.getLang() : "en",
      };

      const res = window.VNVY_API
        ? await window.VNVY_API.submitQuote(payload)
        : { ok: true, offline: true, quote: { id: "LOCAL" } };

      alert(`Quotation request ${res.quote ? res.quote.id : ""} submitted!\nWe will reply via jeekohema1710@gmail.com.`);
      quoteForm.reset();
      if (submitBtn) submitBtn.disabled = false;
      if (label && window.VNVY_I18N) label.textContent = window.VNVY_I18N.t("submitQuote");
    });
  }

  // 5 Component States Radio Switcher
  document.querySelectorAll('input[name="compStateRadio"]').forEach((radio) => {
    radio.addEventListener("change", () => {
      document.querySelectorAll(".js-state-scope").forEach((scope) => {
        scope.className = `js-state-scope state-mode-${radio.value}`;
      });
    });
  });

  // Merchandise Category Radio Filter
  const shopRadios = document.querySelectorAll('input[name="shopCategoryFilter"]');
  if (shopRadios.length > 0) {
    const applyShopFilter = (cat) => {
      document.querySelectorAll(".shop-star-card[data-category]").forEach((card) => {
        const cats = (card.getAttribute("data-category") || "").split(" ");
        card.style.display = cat === "all" || cats.includes(cat) ? "flex" : "none";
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

  // Artist Page Filter
  const artistRadios = document.querySelectorAll('input[name="artistSectionFilter"]');
  if (artistRadios.length > 0) {
    const applyArtistFilter = (sec) => {
      document.querySelectorAll(".behance-slide-figure[data-section]").forEach((fig) => {
        const secs = (fig.getAttribute("data-section") || "").split(" ");
        fig.style.display = sec === "all" || secs.includes(sec) ? "block" : "none";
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


/* ==================== 6. SMOOTH SCROLL FADE-IN OBSERVER ==================== */
function initFadeInAnimations() {
  const selectors = [
    "main section",
    ".char-star-card",
    ".shop-star-card",
    ".pricing-tier-card",
    ".contact-info-pill-card",
    ".partner-logo-item",
    ".char-turn-item",
    ".behance-slide-figure"
  ];
  const targets = Array.from(document.querySelectorAll(selectors.join(", ")));
  if (targets.length === 0) return;

  targets.forEach((el, idx) => {
    el.classList.add("vnvy-fade-in");
    if (el.matches(".char-star-card, .shop-star-card, .pricing-tier-card, .partner-logo-item, .char-turn-item")) {
      el.style.setProperty("--fade-delay", `${(idx % 4) * 75}ms`);
    }
  });

  if (!("IntersectionObserver" in window)) {
    targets.forEach((el) => el.classList.add("is-visible"));
    return;
  }

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.08, rootMargin: "0px 0px -30px 0px" }
  );

  targets.forEach((el) => io.observe(el));
}

document.addEventListener("DOMContentLoaded", () => {
  requestAnimationFrame(initFadeInAnimations);
});
