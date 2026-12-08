/* ==========================================================================
   越南越愛 (Viet Nam Viet Yeu) — Completely Separated Audio Engine
   - BGM Pipeline: Standalone HTML5 <audio> playing "Bossa Antigua" by Kevin MacLeod
     (incompetech.com — Creative Commons: By Attribution 4.0 License).
   - Click SFX Pipeline: Separate Web Audio AudioContext (sfxCtx) playing
     decoded ./audio/mouse-click.mp3 AudioBuffer polyphonically.
     NEVER touches bgmAudio and NEVER shares an HTML5 media session!
   - Hover sound: completely removed.
   ========================================================================== */

(function initVnvyAudio() {
  "use strict";

  const STORAGE = {
    BGM_ENABLED: "vnvy_bgm_enabled",
    SFX_ENABLED: "vnvy_sfx_enabled",
    BGM_VOLUME: "vnvy_bgm_volume",
    BGM_TIME: "vnvy_bgm_time",
  };

  const INTERACTIVE_SELECTOR = [
    "a",
    "button",
    "input[type='submit']",
    "input[type='button']",
    "[role='button']",
    ".btn-pill",
    ".nav-link-item",
    ".shop-star-card",
    ".char-star-card",
    ".shop-filter-label",
    ".back-to-top-fab",
    ".vnvy-audio-btn",
  ].join(",");

  /* -------- 1. Standalone HTML5 <audio> for BGM ONLY -------- */
  const bgmAudio = new Audio("./audio/bgm-chill-focus.mp3?v=8");
  bgmAudio.loop = true;
  bgmAudio.preload = "auto";

  /* -------- 2. Standalone Web Audio Context for Click SFX ONLY -------- */
  let sfxCtx = null;
  let clickBuffer = null;
  let clickLoading = false;

  function ensureSfxEngine() {
    if (!sfxCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) sfxCtx = new Ctx();
    }
    if (sfxCtx && sfxCtx.state === "suspended") {
      sfxCtx.resume().catch(() => {});
    }
    if (sfxCtx && !clickBuffer && !clickLoading) {
      clickLoading = true;
      fetch("./audio/mouse-click.mp3?v=6")
        .then((r) => {
          if (!r.ok) throw new Error("click sfx load failed");
          return r.arrayBuffer();
        })
        .then((buf) => sfxCtx.decodeAudioData(buf))
        .then((decoded) => {
          clickBuffer = decoded;
        })
        .catch(() => {
          clickLoading = false;
        });
    }
  }

  function playClickSfx(volume, rate) {
    if (!state.sfxEnabled) return;
    ensureSfxEngine();
    if (!sfxCtx || !clickBuffer || sfxCtx.state !== "running") return;
    try {
      const src = sfxCtx.createBufferSource();
      src.buffer = clickBuffer;
      src.playbackRate.value = rate;
      const gain = sfxCtx.createGain();
      gain.gain.value = Math.max(0, Math.min(1, volume));
      src.connect(gain);
      gain.connect(sfxCtx.destination);
      src.start(0);
    } catch (_) {}
  }

  /* -------- Shared UI State -------- */
  const state = {
    bgmEnabled: localStorage.getItem(STORAGE.BGM_ENABLED) !== "false",
    sfxEnabled: localStorage.getItem(STORAGE.SFX_ENABLED) !== "false",
    bgmVolume: parseFloat(localStorage.getItem(STORAGE.BGM_VOLUME) || "0.40"),
    isPlaying: false,
    unlocked: false,
    lastKeyAt: 0,
  };

  if (Number.isNaN(state.bgmVolume) || state.bgmVolume < 0 || state.bgmVolume > 1) {
    state.bgmVolume = 0.4;
  }
  bgmAudio.volume = state.bgmVolume;

  const savedTime = parseFloat(sessionStorage.getItem(STORAGE.BGM_TIME) || "0");
  if (!Number.isNaN(savedTime) && savedTime > 0) {
    bgmAudio.addEventListener(
      "loadedmetadata",
      () => {
        try {
          if (bgmAudio.duration && savedTime < bgmAudio.duration - 1) {
            bgmAudio.currentTime = savedTime;
          }
        } catch (_) {}
      },
      { once: true }
    );
  }

  bgmAudio.addEventListener("play", () => {
    state.isPlaying = true;
    updateDockUI();
  });
  bgmAudio.addEventListener("pause", () => {
    state.isPlaying = false;
    updateDockUI();
  });

  function startBgm() {
    if (!bgmAudio.paused) return;
    bgmAudio.volume = state.bgmVolume;
    const p = bgmAudio.play();
    if (p && typeof p.catch === "function") {
      p.catch(() => {
        state.isPlaying = false;
        updateDockUI();
      });
    }
  }

  function toggleBgm() {
    state.unlocked = true;
    if (state.isPlaying) {
      state.bgmEnabled = false;
      localStorage.setItem(STORAGE.BGM_ENABLED, "false");
      bgmAudio.pause();
    } else {
      state.bgmEnabled = true;
      localStorage.setItem(STORAGE.BGM_ENABLED, "true");
      startBgm();
    }
    updateDockUI();
  }

  function toggleSfx() {
    state.sfxEnabled = !state.sfxEnabled;
    localStorage.setItem(STORAGE.SFX_ENABLED, String(state.sfxEnabled));
    if (state.sfxEnabled) playClickSfx(0.16, 1.0);
    updateDockUI();
  }

  function setVolume(val) {
    state.bgmVolume = Math.max(0, Math.min(1, val));
    localStorage.setItem(STORAGE.BGM_VOLUME, String(state.bgmVolume));
    bgmAudio.volume = state.bgmVolume;
  }

  function mountDock() {
    if (document.getElementById("vnvyAudioDock")) return;

    const dock = document.createElement("aside");
    dock.id = "vnvyAudioDock";
    dock.className = "vnvy-audio-dock";
    dock.setAttribute("aria-label", "Audio & Chill Focus Player");

    dock.innerHTML = `
      <button type="button" class="vnvy-audio-btn vnvy-bgm-btn" id="vnvyBgmBtn" title="Chill Focus — Bossa Antigua by Kevin MacLeod (incompetech.com, CC BY 4.0)">
        <span class="vnvy-eq" aria-hidden="true"><i></i><i></i><i></i></span>
        <span class="vnvy-bgm-label">▶ Chill Focus</span>
      </button>
      <div class="vnvy-vol-wrap" title="Background Music Volume">
        <input type="range" id="vnvyVolSlider" class="vnvy-vol-slider" min="0" max="100" value="${Math.round(state.bgmVolume * 100)}" aria-label="Music Volume" />
      </div>
      <button type="button" class="vnvy-audio-btn vnvy-sfx-btn" id="vnvySfxBtn" title="Toggle Mouse Click & Keypress SFX" aria-label="Toggle Mouse Click & Keypress SFX">
        <span id="vnvySfxIcon">🔊</span>
      </button>
    `;

    document.body.appendChild(dock);

    const bgmBtn = document.getElementById("vnvyBgmBtn");
    const sfxBtn = document.getElementById("vnvySfxBtn");

    bgmBtn.addEventListener("pointerdown", (e) => e.stopPropagation());
    sfxBtn.addEventListener("pointerdown", (e) => e.stopPropagation());

    bgmBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      toggleBgm();
    });

    sfxBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      toggleSfx();
    });

    document.getElementById("vnvyVolSlider").addEventListener("input", (e) => {
      setVolume(Number(e.target.value) / 100);
    });

    updateDockUI();
  }

  function updateDockUI() {
    const bgmBtn = document.getElementById("vnvyBgmBtn");
    const sfxBtn = document.getElementById("vnvySfxBtn");
    const sfxIcon = document.getElementById("vnvySfxIcon");
    if (!bgmBtn || !sfxBtn) return;

    bgmBtn.classList.toggle("is-playing", state.isPlaying);
    bgmBtn.setAttribute("aria-pressed", String(state.isPlaying));
    const bgmLabel = bgmBtn.querySelector(".vnvy-bgm-label");
    if (bgmLabel) {
      bgmLabel.textContent = state.isPlaying ? "Chill Focus" : "▶ Chill Focus";
    }

    sfxBtn.classList.toggle("is-muted", !state.sfxEnabled);
    sfxBtn.setAttribute("aria-pressed", String(state.sfxEnabled));
    if (sfxIcon) sfxIcon.textContent = state.sfxEnabled ? "🔊" : "🔇";
  }

  function bindGlobalEvents() {
    const unlockOnce = () => {
      if (state.unlocked) return;
      state.unlocked = true;
      ensureSfxEngine();
      if (state.bgmEnabled && bgmAudio.paused) {
        startBgm();
      }
    };

    window.addEventListener("pointerdown", unlockOnce, { once: true, passive: true });
    window.addEventListener("keydown", unlockOnce, { once: true, passive: true });

    document.addEventListener(
      "pointerdown",
      (e) => {
        if (e.button !== 0 && e.pointerType === "mouse") return;
        const isInteractive = Boolean(e.target && e.target.closest && e.target.closest(INTERACTIVE_SELECTOR));
        playClickSfx(isInteractive ? 0.16 : 0.09, isInteractive ? 1.0 : 0.96);
      },
      { passive: true }
    );

    document.addEventListener(
      "keydown",
      (e) => {
        if (e.metaKey || e.ctrlKey || e.altKey) return;
        if (e.key === "Shift" || e.key === "CapsLock" || e.key === "Control" || e.key === "Alt") return;
        const nowMs = performance.now();
        if (nowMs - state.lastKeyAt < 40) return;
        state.lastKeyAt = nowMs;
        playClickSfx(0.11, 0.96);
      },
      { passive: true }
    );

    const saveTime = () => {
      if (!Number.isNaN(bgmAudio.currentTime)) {
        sessionStorage.setItem(STORAGE.BGM_TIME, String(bgmAudio.currentTime));
      }
    };
    window.addEventListener("pagehide", saveTime);
    window.addEventListener("beforeunload", saveTime);
  }

  function boot() {
    mountDock();
    try {
      ensureSfxEngine();
    } catch (_) {}
    bindGlobalEvents();
    if (state.bgmEnabled) {
      startBgm();
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot, { once: true });
  } else {
    boot();
  }
})();
