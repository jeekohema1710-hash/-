/* ==========================================================================
   越南越愛 (Viet Nam Viet Yeu) — Modular Audio Engine
   1) Crisp Tactile Mouse Click, Micro-Tick Hover & Mechanical Keypress SFX
      (Web Audio API filtered noise transients — real click feel, zero latency)
   2) Cozy Studio Chill Focus BGM ("Bossa Antigua" by Kevin MacLeod,
      incompetech.com — Creative Commons: By Attribution 4.0 License)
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
    noiseBuffer: null,
    bgm: null,
    bgmEnabled: localStorage.getItem(STORAGE.BGM_ENABLED) !== "false",
    sfxEnabled: localStorage.getItem(STORAGE.SFX_ENABLED) !== "false",
    bgmVolume: parseFloat(localStorage.getItem(STORAGE.BGM_VOLUME) || "0.35"),
    isPlaying: false,
    unlocked: false,
    lastHoverAt: 0,
    lastKeyAt: 0,
    lastHoverEl: null,
    fadeTimer: null,
  };

  if (Number.isNaN(state.bgmVolume) || state.bgmVolume < 0 || state.bgmVolume > 1) {
    state.bgmVolume = 0.35;
  }

  /* -------------------- Web Audio API Tactile Click Engine -------------------- */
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
    if (state.ctx && !state.noiseBuffer) {
      // Pre-build a crisp 40ms white-noise buffer for realistic mechanical/mouse clicks
      const len = Math.floor(state.ctx.sampleRate * 0.04);
      const buf = state.ctx.createBuffer(1, len, state.ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      state.noiseBuffer = buf;
    }
    return state.ctx;
  }

  // 1) Crisp Micro-Tick on Hover (subtle, realistic UI tick)
  function playHoverSound() {
    if (!state.sfxEnabled) return;
    const nowMs = performance.now();
    if (nowMs - state.lastHoverAt < 60) return;
    state.lastHoverAt = nowMs;

    const ctx = ensureAudioContext();
    if (!ctx || ctx.state !== "running" || !state.noiseBuffer) return;

    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = state.noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = "highpass";
    filter.frequency.setValueAtTime(4200, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.038, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.009);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    src.start(now);
    src.stop(now + 0.012);
  }

  // 2) Authentic Mouse-Switch Click ("tik" transient)
  function playClickSound(isInteractive) {
    if (!state.sfxEnabled) return;
    const ctx = ensureAudioContext();
    if (!ctx || !state.noiseBuffer) return;
    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }

    const now = ctx.currentTime;

    // Layer A: Sharp microswitch click transient (filtered noise burst)
    const src = ctx.createBufferSource();
    src.buffer = state.noiseBuffer;

    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.setValueAtTime(isInteractive ? 3400 : 2800, now);
    bp.Q.setValueAtTime(2.0, now);

    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(isInteractive ? 0.24 : 0.13, now);
    nGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.015);

    src.connect(bp);
    bp.connect(nGain);
    nGain.connect(ctx.destination);
    src.start(now);
    src.stop(now + 0.018);

    // Layer B: Tight tactile click body (6ms impulse)
    const osc = ctx.createOscillator();
    const oGain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(isInteractive ? 1200 : 900, now);
    osc.frequency.exponentialRampToValueAtTime(340, now + 0.008);

    oGain.gain.setValueAtTime(isInteractive ? 0.065 : 0.032, now);
    oGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.011);

    osc.connect(oGain);
    oGain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.013);
  }

  // 3) Crisp Mechanical Keypress Click (distinct "tik-thock" when typing / pressing keys)
  function playKeyClickSound(key) {
    if (!state.sfxEnabled) return;
    const nowMs = performance.now();
    if (nowMs - state.lastKeyAt < 32) return;
    state.lastKeyAt = nowMs;

    const ctx = ensureAudioContext();
    if (!ctx || !state.noiseBuffer) return;
    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }

    const now = ctx.currentTime;
    const isSpaceOrEnter = key === " " || key === "Enter" || key === "Backspace";
    const jitter = 0.94 + Math.random() * 0.12;

    // Layer A: Crisp switch click snap
    const src = ctx.createBufferSource();
    src.buffer = state.noiseBuffer;

    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.setValueAtTime((isSpaceOrEnter ? 1900 : 2550) * jitter, now);
    bp.Q.setValueAtTime(1.6, now);

    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(isSpaceOrEnter ? 0.22 : 0.18, now);
    nGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.018);

    src.connect(bp);
    bp.connect(nGain);
    nGain.connect(ctx.destination);
    src.start(now);
    src.stop(now + 0.022);

    // Layer B: Keycap bottom-out click body
    const osc = ctx.createOscillator();
    const oGain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime((isSpaceOrEnter ? 460 : 620) * jitter, now);
    osc.frequency.exponentialRampToValueAtTime(160, now + 0.014);

    oGain.gain.setValueAtTime(isSpaceOrEnter ? 0.085 : 0.06, now);
    oGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.018);

    osc.connect(oGain);
    oGain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.02);
  }

  /* -------------------- Chill Focus BGM Controller -------------------- */
  function createBgmElement() {
    const audio = new Audio("./audio/bgm-chill-focus.mp3");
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
          fadeBgmTo(state.bgmVolume, 1000);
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
    dock.setAttribute("aria-label", "Audio & Chill Focus Player");

    dock.innerHTML = `
      <button type="button" class="vnvy-audio-btn vnvy-bgm-btn" id="vnvyBgmBtn" title="Chill Focus Background Music (Bossa Antigua)">
        <span class="vnvy-eq" aria-hidden="true"><i></i><i></i><i></i></span>
        <span class="vnvy-bgm-label">▶ Chill Focus</span>
      </button>
      <div class="vnvy-vol-wrap" title="Background Music Volume">
        <input type="range" id="vnvyVolSlider" class="vnvy-vol-slider" min="0" max="100" value="${Math.round(state.bgmVolume * 100)}" aria-label="Music Volume" />
      </div>
      <button type="button" class="vnvy-audio-btn vnvy-sfx-btn" id="vnvySfxBtn" title="Toggle Click, Hover & Keypress SFX" aria-label="Toggle Click, Hover & Keypress SFX">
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
      bgmLabel.textContent = state.isPlaying ? "Chill Focus" : "▶ Chill Focus";
    }

    sfxBtn.classList.toggle("is-muted", !state.sfxEnabled);
    sfxBtn.setAttribute("aria-pressed", String(state.sfxEnabled));
    if (sfxIcon) sfxIcon.textContent = state.sfxEnabled ? "🔊" : "🔇";
  }

  /* -------------------- Global Hover, Click & Keypress Listeners -------------------- */
  function bindGlobalEvents() {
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

    // Micro-tick hover SFX on interactive elements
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

    // Crisp mouse click SFX on pointerdown
    document.addEventListener(
      "pointerdown",
      (e) => {
        if (e.button !== 0 && e.pointerType === "mouse") return;
        const target = e.target && e.target.closest ? e.target.closest(INTERACTIVE_SELECTOR) : null;
        playClickSound(Boolean(target));
      },
      { passive: true }
    );

    // Crisp mechanical keycap click SFX on keydown
    document.addEventListener(
      "keydown",
      (e) => {
        if (e.metaKey || e.ctrlKey || e.altKey) return;
        if (e.key === "Shift" || e.key === "CapsLock" || e.key === "Control" || e.key === "Alt") return;
        playKeyClickSound(e.key);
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
