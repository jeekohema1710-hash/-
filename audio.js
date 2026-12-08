/* ==========================================================================
   越南越愛 (Viet Nam Viet Yeu) — Modular Unified Audio Engine
   1) Real Mouse-Click Sample SFX (audio/mouse-click.mp3 decoded into
      AudioBuffer — polyphonic, zero latency, NEVER interrupts BGM!)
   2) Unified Web Audio Mixer Bus (BGM + SFX mixed smoothly in one stream
      so clicking never ducks, clips, or cuts out the background music)
   3) Ultra-Soft Studio Piano Focus BGM:
      "Evening Fall - Piano" Kevin MacLeod (incompetech.com)
      Licensed under Creative Commons: By Attribution 4.0 License
      http://creativecommons.org/licenses/by/4.0/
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
    bgmGain: null,
    sfxGain: null,
    mediaSourceAttached: false,
    clickBuffer: null,
    clickLoading: false,
    bgm: null,
    bgmEnabled: localStorage.getItem(STORAGE.BGM_ENABLED) !== "false",
    sfxEnabled: localStorage.getItem(STORAGE.SFX_ENABLED) !== "false",
    bgmVolume: parseFloat(localStorage.getItem(STORAGE.BGM_VOLUME) || "0.42"),
    isPlaying: false,
    unlocked: false,
    lastHoverAt: 0,
    lastKeyAt: 0,
    lastHoverEl: null,
    fadeTimer: null,
  };

  if (Number.isNaN(state.bgmVolume) || state.bgmVolume < 0 || state.bgmVolume > 1) {
    state.bgmVolume = 0.42;
  }

  /* -------------------- Unified Web Audio Mixer -------------------- */
  function ensureAudioContext() {
    if (!state.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        state.ctx = new AudioCtx();
        state.bgmGain = state.ctx.createGain();
        state.sfxGain = state.ctx.createGain();
        state.bgmGain.gain.value = state.bgmVolume;
        state.sfxGain.gain.value = 1.0;

        // High-pass SFX at 1200Hz so low-end click thump never triggers OS audio ducking
        const sfxHighpass = state.ctx.createBiquadFilter();
        sfxHighpass.type = "highpass";
        sfxHighpass.frequency.value = 1200;

        state.bgmGain.connect(state.ctx.destination);
        state.sfxGain.connect(sfxHighpass);
        sfxHighpass.connect(state.ctx.destination);
      }
    }
    if (state.ctx && state.ctx.state === "suspended") {
      state.ctx.resume().catch(() => {});
    }
    if (state.ctx && !state.clickBuffer && !state.clickLoading) {
      loadClickSample();
    }
    return state.ctx;
  }

  function loadClickSample() {
    if (!state.ctx || state.clickLoading) return;
    state.clickLoading = true;
    fetch("./audio/mouse-click.mp3?v=2")
      .then((res) => {
        if (!res.ok) throw new Error("Failed to load mouse-click.mp3");
        return res.arrayBuffer();
      })
      .then((buf) => state.ctx.decodeAudioData(buf))
      .then((decoded) => {
        state.clickBuffer = decoded;
      })
      .catch(() => {
        state.clickLoading = false;
      });
  }

  // Play decoded mouse-click.mp3 sample polyphonically (never cuts off BGM)
  function triggerClickSample(volume, playbackRate) {
    if (!state.sfxEnabled) return;
    const ctx = ensureAudioContext();
    if (!ctx || !state.clickBuffer || !state.sfxGain) return;
    if (ctx.state !== "running") return;

    const src = ctx.createBufferSource();
    src.buffer = state.clickBuffer;
    src.playbackRate.value = playbackRate;

    const gain = ctx.createGain();
    gain.gain.value = volume;

    src.connect(gain);
    gain.connect(state.sfxGain);
    src.start(0);
  }

  function playHoverSound() {
    const nowMs = performance.now();
    if (nowMs - state.lastHoverAt < 75) return;
    state.lastHoverAt = nowMs;
    triggerClickSample(0.04, 1.35);
  }

  function playClickSound(isInteractive) {
    triggerClickSample(isInteractive ? 0.13 : 0.075, isInteractive ? 1.02 : 0.96);
  }

  function playKeyClickSound(key) {
    const nowMs = performance.now();
    if (nowMs - state.lastKeyAt < 35) return;
    state.lastKeyAt = nowMs;
    const isBigKey = key === " " || key === "Enter" || key === "Backspace";
    const jitter = 0.93 + Math.random() * 0.12;
    triggerClickSample(isBigKey ? 0.11 : 0.085, (isBigKey ? 0.88 : 0.98) * jitter);
  }

  /* -------------------- Soft Piano Focus BGM Controller -------------------- */
  function createBgmElement() {
    const audio = new Audio("./audio/bgm-chill-focus.mp3?v=2");
    audio.loop = true;
    audio.preload = "auto";
    audio.crossOrigin = "anonymous";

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

  function attachBgmToMixer() {
    if (!state.bgm || state.mediaSourceAttached) return;
    // Only route through Web Audio MediaElementSource on http(s) to avoid file:// CORS silence
    if (window.location.protocol !== "http:" && window.location.protocol !== "https:") return;
    const ctx = ensureAudioContext();
    if (!ctx || !state.bgmGain) return;
    try {
      const source = ctx.createMediaElementSource(state.bgm);
      source.connect(state.bgmGain);
      state.bgm.volume = 1.0; // Volume is now controlled smoothly via bgmGain
      state.mediaSourceAttached = true;
    } catch (_) {
      state.mediaSourceAttached = false;
    }
  }

  function setBgmGain(targetVol, durationSec) {
    const clamped = Math.max(0, Math.min(1, targetVol));
    if (state.mediaSourceAttached && state.ctx && state.bgmGain) {
      const now = state.ctx.currentTime;
      state.bgmGain.gain.cancelScheduledValues(now);
      state.bgmGain.gain.setValueAtTime(state.bgmGain.gain.value, now);
      state.bgmGain.gain.linearRampToValueAtTime(clamped, now + Math.max(0.02, durationSec));
      return;
    }
    // Fallback for file:// protocol
    if (!state.bgm) return;
    if (state.fadeTimer) clearInterval(state.fadeTimer);
    if (durationSec <= 0.05) {
      state.bgm.volume = clamped;
      return;
    }
    const startVol = state.bgm.volume;
    const steps = 16;
    const stepMs = Math.max(15, (durationSec * 1000) / steps);
    let step = 0;
    state.fadeTimer = setInterval(() => {
      step += 1;
      const ratio = Math.min(1, step / steps);
      state.bgm.volume = Math.max(0, Math.min(1, startVol + (clamped - startVol) * ratio));
      if (ratio >= 1) {
        clearInterval(state.fadeTimer);
        state.fadeTimer = null;
      }
    }, stepMs);
  }

  function startBgm() {
    if (!state.bgm) state.bgm = createBgmElement();
    // Guard: never restart or re-fade if already playing smoothly
    if (!state.bgm.paused) return;

    attachBgmToMixer();
    setBgmGain(0, 0);

    const playPromise = state.bgm.play();
    if (playPromise && typeof playPromise.then === "function") {
      playPromise
        .then(() => {
          setBgmGain(state.bgmVolume, 0.9);
        })
        .catch(() => {
          state.isPlaying = false;
          updateDockUI();
        });
    }
  }

  function stopBgm() {
    if (!state.bgm) return;
    setBgmGain(0, 0.3);
    setTimeout(() => {
      if (!state.bgmEnabled && state.bgm) {
        state.bgm.pause();
      }
    }, 320);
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
    if (state.isPlaying) {
      setBgmGain(state.bgmVolume, 0.05);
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
      <button type="button" class="vnvy-audio-btn vnvy-bgm-btn" id="vnvyBgmBtn" title="Soft Focus — Evening Fall (Piano) by Kevin MacLeod (incompetech.com, CC BY 4.0)">
        <span class="vnvy-eq" aria-hidden="true"><i></i><i></i><i></i></span>
        <span class="vnvy-bgm-label">▶ Chill Focus</span>
      </button>
      <div class="vnvy-vol-wrap" title="Background Music Volume">
        <input type="range" id="vnvyVolSlider" class="vnvy-vol-slider" min="0" max="100" value="${Math.round(state.bgmVolume * 100)}" aria-label="Music Volume" />
      </div>
      <button type="button" class="vnvy-audio-btn vnvy-sfx-btn" id="vnvySfxBtn" title="Toggle Mouse Click, Hover & Keypress SFX" aria-label="Toggle Mouse Click, Hover & Keypress SFX">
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

  /* -------------------- Global Hover, Click & Keypress Listeners -------------------- */
  function bindGlobalEvents() {
    const unlockOnce = () => {
      if (state.unlocked) return;
      state.unlocked = true;
      ensureAudioContext();
      if (state.bgmEnabled && (!state.bgm || state.bgm.paused)) {
        startBgm();
      }
    };

    window.addEventListener("pointerdown", unlockOnce, { once: true, passive: true });
    window.addEventListener("keydown", unlockOnce, { once: true, passive: true });

    // Subtle hover tick on interactive elements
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

    // Real mouse-click sample on pointerdown
    document.addEventListener(
      "pointerdown",
      (e) => {
        if (e.button !== 0 && e.pointerType === "mouse") return;
        const target = e.target && e.target.closest ? e.target.closest(INTERACTIVE_SELECTOR) : null;
        playClickSound(Boolean(target));
      },
      { passive: true }
    );

    // Crisp click on keypress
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
    // Preload click sample right away if AudioContext can be initialized
    try {
      ensureAudioContext();
    } catch (_) {}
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
