/* ==========================================================================
   越南越愛 (Viet Nam Viet Yeu) — Interactive Shopping Cart & Checkout Module
   - Persists cart items in localStorage across all pages
   - Slide-over Cart Drawer + Checkout Form connected to POST /api/orders
   - Full EN / 繁體中文 / Tiếng Việt translation support via VNVY_I18N
   ========================================================================== */

(function initVnvyCart() {
  "use strict";

  const CART_KEY = "vnvy_shopping_cart_v1";
  let toastTimer = null;
  let inCheckoutStep = false;

  const tr = (k) => (window.VNVY_I18N ? window.VNVY_I18N.t(k) : k);

  function readCart() {
    try {
      const parsed = JSON.parse(localStorage.getItem(CART_KEY) || "[]");
      return Array.isArray(parsed) ? parsed : [];
    } catch (_) {
      return [];
    }
  }

  function saveCart(items) {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(items));
    } catch (_) {}
    renderCart();
  }

  function parsePrice(str) {
    const n = parseFloat(String(str || "0").replace(/[^0-9.]/g, ""));
    return Number.isNaN(n) ? 0 : n;
  }

  function addItem(merch) {
    const items = readCart();
    const hit = items.find((i) => i.id === merch.id);
    if (hit) hit.qty += 1;
    else items.push({ id: merch.id, title: merch.title, price: merch.price, img: merch.img, qty: 1 });
    saveCart(items);
    showToast(`${merch.title}`);
  }

  function changeQty(id, delta) {
    const items = readCart();
    const idx = items.findIndex((i) => i.id === id);
    if (idx < 0) return;
    items[idx].qty += delta;
    if (items[idx].qty <= 0) items.splice(idx, 1);
    saveCart(items);
  }

  function removeItem(id) {
    saveCart(readCart().filter((i) => i.id !== id));
  }

  function clearCart() {
    inCheckoutStep = false;
    saveCart([]);
  }

  function ensureDrawer() {
    if (document.getElementById("vnvyCartBackdrop")) return;

    const backdrop = document.createElement("div");
    backdrop.id = "vnvyCartBackdrop";
    backdrop.className = "vnvy-cart-backdrop";
    backdrop.setAttribute("role", "dialog");
    backdrop.setAttribute("aria-modal", "true");
    backdrop.innerHTML = `
      <div class="vnvy-cart-drawer">
        <div class="vnvy-cart-header">
          <h3 class="vnvy-cart-title" id="vnvyCartTitle">Shopping Bag</h3>
          <button type="button" class="vnvy-cart-close" id="vnvyCartClose" aria-label="Close">×</button>
        </div>
        <div class="vnvy-cart-items" id="vnvyCartItems"></div>
        <form class="vnvy-checkout-form" id="vnvyCheckoutForm" style="display:none;">
          <input type="text" id="coName" class="form-input-field" placeholder="Full Name" required />
          <input type="email" id="coEmail" class="form-input-field" placeholder="Email Address" required />
          <input type="tel" id="coPhone" class="form-input-field" placeholder="Phone Number" />
          <input type="text" id="coAddress" class="form-input-field" placeholder="Shipping Address" required />
          <textarea id="coNote" class="form-textarea-field" placeholder="Order note (optional)..." style="min-height:72px;"></textarea>
          <div class="vnvy-cart-actions">
            <button type="button" class="vnvy-cart-clear" id="vnvyCoBack">Back</button>
            <button type="submit" class="vnvy-cart-checkout" id="vnvyCoSubmit">Confirm Order</button>
          </div>
        </form>
        <div class="vnvy-cart-footer" id="vnvyCartFooter">
          <div class="vnvy-cart-total-row">
            <span id="vnvyCartSubtotalLabel">Subtotal</span>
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
    toast.innerHTML = `<span id="vnvyCartToastMsg"></span><button type="button" id="vnvyToastViewBtn">View Bag</button>`;
    document.body.appendChild(toast);

    document.getElementById("vnvyCartClose").addEventListener("click", closeDrawer);
    backdrop.addEventListener("click", (e) => {
      if (e.target === backdrop) closeDrawer();
    });
    document.getElementById("vnvyToastViewBtn").addEventListener("click", () => {
      toast.classList.remove("is-show");
      openDrawer();
    });
    document.getElementById("vnvyCartClear").addEventListener("click", clearCart);
    document.getElementById("vnvyCartCheckout").addEventListener("click", () => {
      if (readCart().length === 0) return;
      inCheckoutStep = true;
      renderCart();
    });
    document.getElementById("vnvyCoBack").addEventListener("click", () => {
      inCheckoutStep = false;
      renderCart();
    });

    document.getElementById("vnvyCheckoutForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      const items = readCart();
      if (items.length === 0) return;
      const submitBtn = document.getElementById("vnvyCoSubmit");
      submitBtn.disabled = true;
      submitBtn.textContent = tr("sending");

      const payload = {
        customer: {
          name: document.getElementById("coName").value.trim(),
          email: document.getElementById("coEmail").value.trim(),
          phone: document.getElementById("coPhone").value.trim(),
          address: document.getElementById("coAddress").value.trim(),
        },
        items: items.map((i) => ({ id: i.id, qty: i.qty })),
        note: document.getElementById("coNote").value.trim(),
        lang: window.VNVY_I18N ? window.VNVY_I18N.getLang() : "en",
      };

      const res = window.VNVY_API
        ? await window.VNVY_API.submitOrder(payload)
        : { ok: true, offline: true, order: { id: "LOCAL" } };

      const orderId = (res.order && res.order.id) || "VNVY";
      const total = items.reduce((s, i) => s + parsePrice(i.price) * i.qty, 0).toFixed(2);
      alert(`Order ${orderId} confirmed!\nTotal: $${total} USD\nStudio Email: jeekohema1710@gmail.com`);
      e.target.reset();
      submitBtn.disabled = false;
      clearCart();
      closeDrawer();
    });

    document.getElementById("vnvyCartItems").addEventListener("click", (e) => {
      const dec = e.target.closest("[data-cart-dec]");
      if (dec) return changeQty(dec.getAttribute("data-cart-dec"), -1);
      const inc = e.target.closest("[data-cart-inc]");
      if (inc) return changeQty(inc.getAttribute("data-cart-inc"), 1);
      const rem = e.target.closest("[data-cart-rem]");
      if (rem) return removeItem(rem.getAttribute("data-cart-rem"));
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeDrawer();
    });
  }

  function renderCart() {
    const items = readCart();
    const count = items.reduce((s, i) => s + i.qty, 0);
    const badge = document.getElementById("cartCountBadge");
    if (badge) badge.textContent = String(count);

    const listEl = document.getElementById("vnvyCartItems");
    const formEl = document.getElementById("vnvyCheckoutForm");
    const footEl = document.getElementById("vnvyCartFooter");
    const totalEl = document.getElementById("vnvyCartTotal");
    if (!listEl || !formEl || !footEl) return;

    document.getElementById("vnvyCartTitle").textContent = inCheckoutStep ? tr("checkoutTitle") : tr("cartTitle");
    document.getElementById("vnvyCartSubtotalLabel").textContent = tr("cartSubtotal");
    document.getElementById("vnvyCartClear").textContent = tr("cartClear");
    document.getElementById("vnvyCartCheckout").textContent = tr("cartCheckout");
    document.getElementById("vnvyCoBack").textContent = tr("checkoutBack");
    document.getElementById("vnvyCoSubmit").textContent = tr("checkoutSubmit");

    const subtotal = items.reduce((s, i) => s + parsePrice(i.price) * i.qty, 0);
    totalEl.textContent = `$${subtotal.toFixed(2)}`;

    if (inCheckoutStep && items.length > 0) {
      listEl.style.display = "none";
      footEl.style.display = "none";
      formEl.style.display = "flex";
      return;
    }

    inCheckoutStep = false;
    formEl.style.display = "none";
    listEl.style.display = "flex";
    footEl.style.display = "block";

    if (items.length === 0) {
      listEl.innerHTML = `<div class="vnvy-cart-empty">${tr("cartEmpty")}</div>`;
      return;
    }

    listEl.innerHTML = items
      .map(
        (i) => `
      <div class="vnvy-cart-item">
        <img src="${i.img}" alt="${i.title}" class="vnvy-cart-thumb" />
        <div class="vnvy-cart-item-info">
          <h4>${i.title}</h4>
          <div class="vnvy-cart-item-price">${i.price}</div>
          <div class="vnvy-cart-qty-row">
            <button type="button" class="vnvy-qty-btn" data-cart-dec="${i.id}">−</button>
            <span class="vnvy-qty-val">${i.qty}</span>
            <button type="button" class="vnvy-qty-btn" data-cart-inc="${i.id}">+</button>
          </div>
        </div>
        <button type="button" class="vnvy-cart-remove" data-cart-rem="${i.id}" aria-label="Remove">×</button>
      </div>
    `
      )
      .join("");
  }

  function openDrawer() {
    ensureDrawer();
    inCheckoutStep = false;
    renderCart();
    document.getElementById("vnvyCartBackdrop").classList.add("is-open");
  }

  function closeDrawer() {
    const el = document.getElementById("vnvyCartBackdrop");
    if (el) el.classList.remove("is-open");
  }

  function showToast(title) {
    ensureDrawer();
    const toast = document.getElementById("vnvyCartToast");
    document.getElementById("vnvyCartToastMsg").textContent = `${tr("addedToCart")}: ${title}`;
    document.getElementById("vnvyToastViewBtn").textContent = tr("cartTitle");
    toast.classList.add("is-show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("is-show"), 2600);
  }

  window.VNVY_CART = { addItem, openDrawer, closeDrawer, renderCart };

  document.addEventListener("DOMContentLoaded", () => {
    ensureDrawer();
    renderCart();
    document.addEventListener("click", (e) => {
      if (e.target.closest(".js-open-cart")) {
        e.preventDefault();
        openDrawer();
      }
    });
  });

  window.addEventListener("vnvy:langchange", renderCart);
})();
