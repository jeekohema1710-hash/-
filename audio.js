/* ==========================================================================
   越南越愛 (Viet Nam Viet Yeu) — Modular Isolated Audio Engine
   1) 100% Isolated BGM Pipeline:
      - Standalone HTML5 <audio> for "Bossa Antigua" by Kevin MacLeod
        (incompetech.com — Creative Commons: By Attribution 4.0 License)
      - NEVER shares an AudioContext or mixer bus with click SFX, so
        clicking NEVER ducks, stutters, or interrupts the background music.
   2) 100% Isolated Click & Keypress SFX Pool (NO hover sound):
      - Round-robin pool of 4 preloaded <audio> elements playing
        ./audio/mouse-click.mp3 (pre-filtered 1200Hz high-pass, crisp & light).
   3) Persistent Floating Audio Dock (auto-injected across all pages).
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
    ".nav-link",
    ".product-card",
    ".char-card",
    ".filter-pill",
    ".carousel-btn",
    ".back-to-top-fab",
    ".vnvy-audio-btn",
  ].join(",");

  const state = {
    bgm: null,
    clickPool: [],
    clickIdx: 0,
    bgmEnabled: localStorage.getItem(STORAGE.BGM_ENABLED) !== "false",
    sfxEnabled: localStorage.getItem(STORAGE.SFX_ENABLED) !== "false",
    bgmVolume: parseFloat(localStorage.getItem(STORAGE.BGM_VOLUME) || "0.42"),
    isPlaying: false,
    unlocked: false,
    lastKeyAt: 0,
    fadeTimer: null,
  };

  if (Number.isNaN(state.bgmVolume) || state.bgmVolume < 0 || state.bgmVolume > 1) {
    state.bgmVolume = 0.42;
  }

  /* -------------------- Isolated Click SFX Pool (Zero Hover) -------------------- */
  function initClickPool() {
    if (state.clickPool.length > 0) return;
    for (let i = 0; i < 4; i++) {
      const a = new Audio("./audio/mouse-click.mp3?v=4");
      a.preload = "auto";
      a.volume = 0.16;
      state.clickPool.push(a);
    }
  }

  function playIsolatedClick(volume, rate) {
    if (!state.sfxEnabled) return;
    if (state.clickPool.length === 0) initClickPool();
    const a = state.clickPool[state.clickIdx];
    state.clickIdx = (state.clickIdx + 1) % state.clickPool.length;
    try {
      a.pause();
      a.currentTime = 0;
      a.volume = Math.max(0, Math.min(1, volume));
      a.playbackRate = rate;
      const p = a.play();
      if (p && typeof p.catch === "function") p.catch(() => {});
    } catch (_) {}
  }

  function playClickSound(isInteractive) {
    playIsolatedClick(isInteractive ? 0.18 : 0.1, isInteractive ? 1.0 : 0.96);
  }

  function playKeyClickSound(key) {
    const nowMs = performance.now();
    if (nowMs - state.lastKeyAt < 38) return;
    state.lastKeyAt = nowMs;
    const isBigKey = key === " " || key === "Enter" || key === "Backspace";
    const jitter = 0.94 + Math.random() * 0.1;
    playIsolatedClick(isBigKey ? 0.14 : 0.11, (isBigKey ? 0.9 : 1.0) * jitter);
  }

  /* -------------------- Isolated Bossa Antigua BGM Controller -------------------- */
  function createBgmElement() {
    const audio = new Audio("./audio/bgm-chill-focus.mp3?v=4");
    audio.loop = true;
    audio.preload = "auto";
    audio.volume = 0;

    const savedTime = parseFloat(sessionStorage.getItem(STORAGE.BGM_TIME) || "0");
    if (!Number.isNaN(savedTime) && savedTime > 0) {
      audio.addEventListener(
        "loadedmetadata",
        () => {
          try {
            if (audio.duration && savedTime < audio.duration - 1) {
              audio.currentTime = savedTime;
            }
          } catch (_) {}
        },
        { once: true }
      );
    }

    audio.addEventListener("play", () => {
      state.isPlaying = true;
      updateDockUI();
    });
    audio.addEventListener("pause", () => {
      state.isPlaying = false;
      updateDockUI();
    });

    return audio;
  }

  function fadeBgmTo(targetVol, durationMs, onComplete) {
    if (!state.bgm) return;
    if (state.fadeTimer) clearInterval(state.fadeTimer);
    const clamped = Math.max(0, Math.min(1, targetVol));
    if (durationMs <= 30) {
      state.bgm.volume = clamped;
      if (typeof onComplete === "function") onComplete();
      return;
    }

    const startVol = state.bgm.volume;
    const steps = 18;
    const stepMs = Math.max(15, durationMs / steps);
    let step = 0;

    state.fadeTimer = setInterval(() => {
      step += 1;
      const ratio = Math.min(1, step / steps);
      state.bgm.volume = Math.max(0, Math.min(1, startVol + (clamped - startVol) * ratio));
      if (ratio >= 1) {
        clearInterval(state.fadeTimer);
        state.fadeTimer = null;
        if (typeof onComplete === "function") onComplete();
      }
    }, stepMs);
  }

  function startBgm() {
    if (!state.bgm) state.bgm = createBgmElement();
    // Never touch or restart BGM if it is already playing
    if (!state.bgm.paused) return;

    state.bgm.volume = 0;
    const playPromise = state.bgm.play();
    if (playPromise && typeof playPromise.then === "function") {
      playPromise
        .then(() => {
          fadeBgmTo(state.bgmVolume, 900);
        })
        .catch(() => {
          state.isPlaying = false;
          updateDockUI();
        });
    }
  }

  function stopBgm() {
    if (!state.bgm) return;
    fadeBgmTo(0, 320, () => {
      if (!state.bgmEnabled && state.bgm) {
        state.bgm.pause();
      }
    });
  }

  function toggleBgm() {
    state.unlocked = true;
    if (state.isPlaying) {
      state.bgmEnabled = false;
      localStorage.setItem(STORAGE.BGM_ENABLED, "false");
      stopBgm();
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
    if (state.sfxEnabled) playClickSound(true);
    updateDockUI();
  }

  function setVolume(val) {
    state.bgmVolume = Math.max(0, Math.min(1, val));
    localStorage.setItem(STORAGE.BGM_VOLUME, String(state.bgmVolume));
    if (state.bgm && state.isPlaying) {
      if (state.fadeTimer) {
        clearInterval(state.fadeTimer);
        state.fadeTimer = null;
      }
      state.bgm.volume = state.bgmVolume;
    }
  }

  /* -------------------- Floating Audio Dock UI -------------------- */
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

  /* -------------------- Global Click & Keypress Listeners (NO Hover) -------------------- */
  function bindGlobalEvents() {
    const unlockOnce = () => {
      if (state.unlocked) return;
      state.unlocked = true;
      initClickPool();
      if (state.bgmEnabled && (!state.bgm || state.bgm.paused)) {
        startBgm();
      }
    };

    window.addEventListener("pointerdown", unlockOnce, { once: true, passive: true });
    window.addEventListener("keydown", unlockOnce, { once: true, passive: true });

    // Isolated click SFX on pointerdown
    document.addEventListener(
      "pointerdown",
      (e) => {
        if (e.button !== 0 && e.pointerType === "mouse") return;
        const target = e.target && e.target.closest ? e.target.closest(INTERACTIVE_SELECTOR) : null;
        playClickSound(Boolean(target));
      },
      { passive: true }
    );

    // Isolated click SFX on keypress
    document.addEventListener(
      "keydown",
      (e) => {
        if (e.metaKey || e.ctrlKey || e.altKey) return;
        if (e.key === "Shift" || e.key === "CapsLock" || e.key === "Control" || e.key === "Alt") return;
        playKeyClickSound(e.key);
      },
      { passive: true }
    );

    // Preserve BGM playback position across page navigation
    const saveTime = () => {
      if (state.bgm && !Number.isNaN(state.bgm.currentTime)) {
        sessionStorage.setItem(STORAGE.BGM_TIME, String(state.bgm.currentTime));
      }
    };
    window.addEventListener("pagehide", saveTime);
    window.addEventListener("beforeunload", saveTime);
  }

  /* -------------------- Bootstrap -------------------- */
  function boot() {
    mountDock();
    initClickPool();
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
