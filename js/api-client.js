/* ==========================================================================
   越南越愛 (Viet Nam Viet Yeu) — Frontend REST API Client
   - Talks to Node/Express backend (/api/contact, /api/orders, /api/quotes,
     /api/portfolio) when running via `npm start` (http://localhost:3001).
   - Falls back gracefully to localStorage + mailto when opened statically.
   ========================================================================== */

(function initVnvyApi() {
  "use strict";

  function resolveApiBase() {
    if (window.location.protocol === "http:" || window.location.protocol === "https:") {
      if (window.location.port === "3001") return "";
      if (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1") {
        return "http://localhost:3001";
      }
    }
    return "http://localhost:3001";
  }

  async function postJson(endpoint, payload) {
    const base = resolveApiBase();
    const res = await fetch(`${base}${endpoint}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || `Request failed (${res.status})`);
    }
    return data;
  }

  function saveOfflineFallback(bucket, entry) {
    try {
      const key = `vnvy_offline_${bucket}`;
      const list = JSON.parse(localStorage.getItem(key) || "[]");
      list.unshift({ ...entry, savedOfflineAt: new Date().toISOString() });
      localStorage.setItem(key, JSON.stringify(list));
    } catch (_) {}
  }

  async function sendContact(payload) {
    try {
      return await postJson("/api/contact", payload);
    } catch (_) {
      saveOfflineFallback("messages", payload);
      return {
        ok: true,
        offline: true,
        record: { id: `LOCAL-${Date.now().toString(36).toUpperCase()}` },
      };
    }
  }

  async function submitOrder(payload) {
    try {
      return await postJson("/api/orders", payload);
    } catch (_) {
      saveOfflineFallback("orders", payload);
      return {
        ok: true,
        offline: true,
        order: { id: `LOCAL-${Date.now().toString(36).toUpperCase()}` },
      };
    }
  }

  async function submitQuote(payload) {
    try {
      return await postJson("/api/quotes", payload);
    } catch (_) {
      saveOfflineFallback("quotes", payload);
      return {
        ok: true,
        offline: true,
        quote: { id: `LOCAL-${Date.now().toString(36).toUpperCase()}` },
      };
    }
  }

  window.VNVY_API = { sendContact, submitOrder, submitQuote };
})();
