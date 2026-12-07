/* ==========================================================================
   越南越愛 (Viet Nam Viet Yeu) — Modular Audio Engine
   1) Tactile Hover & Click SFX (Web Audio API, zero latency)
   2) 888Hz Abundance & 10Hz Alpha Focus Subliminal BGM Player
   3) Persistent Floating Audio Dock (auto-injected across all pages)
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
    ctx: null,
    bgm: null,
    bgmEnabled: localStorage.getItem(STORAGE.BGM_ENABLED) !== "false",
    sfxEnabled: localStorage.getItem(STORAGE.SFX_ENABLED) !== "false",
    bgmVolume: parseFloat(localStorage.getItem(STORAGE.BGM_VOLUME) || "0.38"),
    isPlaying: false,
    unlocked: false,
    lastHoverAt: 0,
    lastHoverEl: null,
    fadeTimer: null,
  };

  if (Number.isNaN(state.bgmVolume) || state.bgmVolume < 0 || state.bgmVolume > 1) {
    state.bgmVolume = 0.38;
  }

  /* -------------------- Web Audio API SFX Engine -------------------- */
  function ensureAudioContext() {
    if (!state.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        state.ctx = new AudioCtx();
      }
    }
    if (state.ctx && state.ctx.state === "suspended") {
      state.ctx.resume().catch(() => {});
    }
    return state.ctx;
  }

  function playHoverSound() {
    if (!state.sfxEnabled) return;
    const nowMs = performance.now();
    if (nowMs - state.lastHoverAt < 65) return;
    state.lastHoverAt = nowMs;

    const ctx = ensureAudioContext();
    if (!ctx || ctx.state !== "running") return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(690, now);
    osc.frequency.exponentialRampToValueAtTime(980, now + 0.042);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.036, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.052);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.058);
  }

  function playClickSound(isInteractive) {
    if (!state.sfxEnabled) return;
    const ctx = ensureAudioContext();
    if (!ctx) return;
    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }

    const now = ctx.currentTime;
    const bodyOsc = ctx.createOscillator();
    const bodyGain = ctx.createGain();

    // Warm tactile wooden/bubble pop
    bodyOsc.type = "triangle";
    bodyOsc.frequency.setValueAtTime(isInteractive ? 540 : 420, now);
    bodyOsc.frequency.exponentialRampToValueAtTime(isInteractive ? 210 : 180, now + 0.058);

    const peak = isInteractive ? 0.095 : 0.042;
    bodyGain.gain.setValueAtTime(0.0001, now);
    bodyGain.gain.linearRampToValueAtTime(peak, now + 0.006);
    bodyGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.072);

    bodyOsc.connect(bodyGain);
    bodyGain.connect(ctx.destination);
    bodyOsc.start(now);
    bodyOsc.stop(now + 0.078);

    // Subtle bright chime sparkle on interactive controls
    if (isInteractive) {
      const sparkOsc = ctx.createOscillator();
      const sparkGain = ctx.createGain();
      sparkOsc.type = "sine";
      sparkOsc.frequency.setValueAtTime(1240, now + 0.006);
      sparkOsc.frequency.exponentialRampToValueAtTime(1560, now + 0.068);

      sparkGain.gain.setValueAtTime(0.0001, now + 0.006);
      sparkGain.gain.linearRampToValueAtTime(0.032, now + 0.016);
      sparkGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.075);

      sparkOsc.connect(sparkGain);
      sparkGain.connect(ctx.destination);
      sparkOsc.start(now + 0.006);
      sparkOsc.stop(now + 0.082);
    }
  }

  /* -------------------- Subliminal BGM Controller -------------------- */
  function createBgmElement() {
    const audio = new Audio("./audio/subliminal-abundance-focus.mp3");
    audio.loop = true;
    audio.preload = "auto";
    audio.volume = 0;

    const savedTime = parseFloat(sessionStorage.getItem(STORAGE.BGM_TIME) || "0");
    if (!Number.isNaN(savedTime) && savedTime > 0 && savedTime < 63) {
      audio.addEventListener(
        "loadedmetadata",
        () => {
          try {
            audio.currentTime = savedTime % (audio.duration || 64);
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

    const startVol = state.bgm.volume;
    const steps = 20;
    const stepMs = Math.max(15, durationMs / steps);
    let step = 0;

    state.fadeTimer = setInterval(() => {
      step += 1;
      const ratio = Math.min(1, step / steps);
      const next = startVol + (targetVol - startVol) * ratio;
      state.bgm.volume = Math.max(0, Math.min(1, next));
      if (ratio >= 1) {
        clearInterval(state.fadeTimer);
        state.fadeTimer = null;
        if (typeof onComplete === "function") onComplete();
      }
    }, stepMs);
  }

  function startBgm() {
    if (!state.bgm) state.bgm = createBgmElement();
    const playPromise = state.bgm.play();
    if (playPromise && typeof playPromise.then === "function") {
      playPromise
        .then(() => {
          fadeBgmTo(state.bgmVolume, 1100);
        })
        .catch(() => {
          state.isPlaying = false;
          updateDockUI();
        });
    }
  }

  function stopBgm() {
    if (!state.bgm) return;
    fadeBgmTo(0, 350, () => {
      state.bgm.pause();
    });
  }

  function toggleBgm() {
    state.unlocked = true;
    ensureAudioContext();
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
      state.bgm.volume = state.bgmVolume;
    }
  }

  /* -------------------- Floating Audio Dock UI -------------------- */
  function mountDock() {
    if (document.getElementById("vnvyAudioDock")) return;

    const dock = document.createElement("aside");
    dock.id = "vnvyAudioDock";
    dock.className = "vnvy-audio-dock";
    dock.setAttribute("aria-label", "Audio & Subliminal Focus Player");

    dock.innerHTML = `
      <button type="button" class="vnvy-audio-btn vnvy-bgm-btn" id="vnvyBgmBtn" title="Subliminal 888Hz Manifest & Focus BGM">
        <span class="vnvy-eq" aria-hidden="true"><i></i><i></i><i></i></span>
        <span class="vnvy-bgm-label">888Hz Focus</span>
      </button>
      <div class="vnvy-vol-wrap" title="Background Music Volume">
        <input type="range" id="vnvyVolSlider" class="vnvy-vol-slider" min="0" max="100" value="${Math.round(state.bgmVolume * 100)}" aria-label="Music Volume" />
      </div>
      <button type="button" class="vnvy-audio-btn vnvy-sfx-btn" id="vnvySfxBtn" title="Toggle Click & Hover Sound Effects" aria-label="Toggle Click & Hover SFX">
        <span id="vnvySfxIcon">🔊</span>
      </button>
    `;

    document.body.appendChild(dock);

    document.getElementById("vnvyBgmBtn").addEventListener("click", (e) => {
      e.stopPropagation();
      toggleBgm();
    });

    document.getElementById("vnvySfxBtn").addEventListener("click", (e) => {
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
      bgmLabel.textContent = state.isPlaying ? "888Hz Focus" : "▶ 888Hz Focus";
    }

    sfxBtn.classList.toggle("is-muted", !state.sfxEnabled);
    sfxBtn.setAttribute("aria-pressed", String(state.sfxEnabled));
    if (sfxIcon) sfxIcon.textContent = state.sfxEnabled ? "🔊" : "🔇";
  }

  /* -------------------- Global Hover & Click Listeners -------------------- */
  function bindGlobalEvents() {
    // Unlock audio + auto-start BGM on first user gesture (if enabled)
    const unlockOnce = () => {
      if (state.unlocked) return;
      state.unlocked = true;
      ensureAudioContext();
      if (state.bgmEnabled && !state.isPlaying) {
        startBgm();
      }
    };

    window.addEventListener("pointerdown", unlockOnce, { once: true, passive: true });
    window.addEventListener("keydown", unlockOnce, { once: true, passive: true });

    // Hover SFX on interactive elements (delegated, deduplicated)
    document.addEventListener(
      "mouseover",
      (e) => {
        const target = e.target && e.target.closest ? e.target.closest(INTERACTIVE_SELECTOR) : null;
        if (!target) {
          state.lastHoverEl = null;
          return;
        }
        if (target !== state.lastHoverEl) {
          state.lastHoverEl = target;
          playHoverSound();
        }
      },
      { passive: true }
    );

    // Click SFX across the entire page (richer pop on buttons/links, soft tap elsewhere)
    document.addEventListener(
      "pointerdown",
      (e) => {
        if (e.button !== 0 && e.pointerType === "mouse") return;
        const target = e.target && e.target.closest ? e.target.closest(INTERACTIVE_SELECTOR) : null;
        playClickSound(Boolean(target));
      },
      { passive: true }
    );

    // Preserve BGM playback position smoothly across page navigation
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
    bindGlobalEvents();
    // Attempt immediate autoplay if browser permits (e.g., returning user / same-origin nav)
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
