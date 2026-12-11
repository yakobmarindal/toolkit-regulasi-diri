/**
 * Adapter Web Audio API lokal untuk isyarat suara lembut opsional Modul 1.
 *
 * CATATAN ARSITEKTUR:
 * Modul ini adalah adapter efek samping (side-effect adapter), BUKAN fungsi murni.
 *
 * Ketentuan keamanan & privasi:
 * - Default `enabled: false` dan TIDAK membuat AudioContext saat modul diimpor atau diinisialisasi pasif.
 * - Tidak memuat file audio eksternal, tidak menggunakan streaming, dan tidak mengakses jaringan.
 * - Sintesis audio hanya menggunakan OscillatorNode dan GainNode lokal.
 * - Aman diimpor dan diuji pada Node.js melalui dependency injection.
 */

export const AUDIO_ERROR_CODES = Object.freeze({
  UNSUPPORTED: 'audio_unsupported',
  CONTEXT_CREATION_FAILED: 'audio_context_creation_failed',
  CONTEXT_RESUME_REJECTED: 'audio_context_resume_rejected',
  DISABLED: 'audio_disabled',
  NODE_CREATION_FAILED: 'audio_node_creation_failed',
  INVALID_VOLUME: 'audio_invalid_volume',
  UNKNOWN_CUE: 'audio_unknown_cue',
});

export const AUDIO_CUE_PRESETS = Object.freeze({
  tense: Object.freeze({ frequency: 330, durationSec: 0.14, gainScale: 0.9 }),
  release: Object.freeze({ frequency: 246.94, durationSec: 0.22, gainScale: 0.85 }),
  inhale: Object.freeze({ frequency: 293.66, durationSec: 0.18, gainScale: 0.8 }),
  hold: Object.freeze({ frequency: 329.63, durationSec: 0.1, gainScale: 0.6 }),
  exhale: Object.freeze({ frequency: 220, durationSec: 0.24, gainScale: 0.8 }),
  complete: Object.freeze({ frequency: 392, durationSec: 0.28, gainScale: 0.95 }),
});

const DEFAULT_VOLUME = 0.08;
const MAX_SAFE_VOLUME = 0.25;

function resolveGlobalAudioContextFactory() {
  if (typeof globalThis === 'undefined') {
    return null;
  }
  const Ctx = globalThis.AudioContext || globalThis.webkitAudioContext;
  if (typeof Ctx !== 'function') {
    return null;
  }
  return () => new Ctx();
}

function clampVolume(value) {
  return Math.min(MAX_SAFE_VOLUME, Math.max(0, value));
}

/**
 * Membuat instance pengelola Web Audio API terisolasi dengan dependency injection.
 * Tidak menyentuh AudioContext pada saat pemanggilan fungsi ini.
 *
 * @param {{
 *   audioContextFactory?: (() => AudioContext | null) | null,
 *   AudioContextClass?: (new () => AudioContext) | null,
 *   defaultVolume?: number
 * }} [deps]
 */
export function createAudioEngine(deps = {}) {
  const options = deps && typeof deps === 'object' ? deps : {};

  let enabled = false;
  let audioCtx = null;
  let lastError = null;
  let volume =
    typeof options.defaultVolume === 'number' &&
    Number.isFinite(options.defaultVolume) &&
    options.defaultVolume >= 0
      ? clampVolume(options.defaultVolume)
      : DEFAULT_VOLUME;

  const activeNodes = new Set();

  function hasInjectedFactory() {
    return (
      Object.prototype.hasOwnProperty.call(options, 'audioContextFactory') ||
      Object.prototype.hasOwnProperty.call(options, 'AudioContextClass')
    );
  }

  function resolveFactory() {
    if (typeof options.audioContextFactory === 'function') {
      return options.audioContextFactory;
    }
    if (typeof options.AudioContextClass === 'function') {
      const InjectedClass = options.AudioContextClass;
      return () => new InjectedClass();
    }
    if (hasInjectedFactory()) {
      return null;
    }
    return resolveGlobalAudioContextFactory();
  }

  function isSupported() {
    try {
      return typeof resolveFactory() === 'function';
    } catch {
      return false;
    }
  }

  function disconnectEntry(entry) {
    if (!entry) {
      return;
    }
    activeNodes.delete(entry);
    try {
      if (entry.osc && typeof entry.osc.disconnect === 'function') {
        entry.osc.disconnect();
      }
    } catch {
      // Abaikan kegagalan disconnect saat pembersihan node
    }
    try {
      if (entry.gain && typeof entry.gain.disconnect === 'function') {
        entry.gain.disconnect();
      }
    } catch {
      // Abaikan kegagalan disconnect gain saat pembersihan node
    }
  }

  function getStatus() {
    return Object.freeze({
      enabled,
      supported: isSupported(),
      contextCreated: audioCtx !== null,
      contextState: audioCtx && typeof audioCtx.state === 'string' ? audioCtx.state : 'uninitialized',
      volume,
      activeNodeCount: activeNodes.size,
      lastError,
    });
  }

  function setVolume(nextVolume) {
    if (typeof nextVolume !== 'number' || !Number.isFinite(nextVolume) || nextVolume < 0) {
      lastError = AUDIO_ERROR_CODES.INVALID_VOLUME;
      return Object.freeze({ ok: false, errorCode: lastError, status: getStatus() });
    }
    volume = clampVolume(nextVolume);
    lastError = null;
    return Object.freeze({ ok: true, errorCode: null, status: getStatus() });
  }

  function stop() {
    for (const entry of [...activeNodes]) {
      try {
        if (
          entry.gain &&
          entry.gain.gain &&
          audioCtx &&
          typeof entry.gain.gain.setValueAtTime === 'function'
        ) {
          entry.gain.gain.setValueAtTime(0, typeof audioCtx.currentTime === 'number' ? audioCtx.currentTime : 0);
        }
      } catch {
        // Abaikan error pengaturan gain saat menghentikan nada
      }
      try {
        if (entry.osc && typeof entry.osc.stop === 'function') {
          entry.osc.stop();
        }
      } catch {
        // Abaikan jika oscillator sudah berhenti sebelumnya
      }
      disconnectEntry(entry);
    }

    return Object.freeze({ ok: true, errorCode: null, status: getStatus() });
  }

  async function enable() {
    const factory = resolveFactory();
    if (typeof factory !== 'function') {
      enabled = false;
      lastError = AUDIO_ERROR_CODES.UNSUPPORTED;
      return Object.freeze({ ok: false, errorCode: lastError, status: getStatus() });
    }

    if (!audioCtx) {
      try {
        const created = factory();
        if (
          !created ||
          typeof created.createOscillator !== 'function' ||
          typeof created.createGain !== 'function'
        ) {
          audioCtx = null;
          enabled = false;
          lastError = AUDIO_ERROR_CODES.CONTEXT_CREATION_FAILED;
          return Object.freeze({ ok: false, errorCode: lastError, status: getStatus() });
        }
        audioCtx = created;
      } catch {
        audioCtx = null;
        enabled = false;
        lastError = AUDIO_ERROR_CODES.CONTEXT_CREATION_FAILED;
        return Object.freeze({ ok: false, errorCode: lastError, status: getStatus() });
      }
    }

    if (audioCtx.state === 'suspended' && typeof audioCtx.resume === 'function') {
      try {
        await audioCtx.resume();
      } catch {
        enabled = false;
        lastError = AUDIO_ERROR_CODES.CONTEXT_RESUME_REJECTED;
        return Object.freeze({ ok: false, errorCode: lastError, status: getStatus() });
      }
    }

    enabled = true;
    lastError = null;
    return Object.freeze({ ok: true, errorCode: null, status: getStatus() });
  }

  function disable() {
    enabled = false;
    stop();
    if (audioCtx && audioCtx.state === 'running' && typeof audioCtx.suspend === 'function') {
      try {
        const res = audioCtx.suspend();
        if (res && typeof res.catch === 'function') {
          res.catch(() => {});
        }
      } catch {
        // Abaikan kegagalan suspend
      }
    }
    lastError = null;
    return Object.freeze({ ok: true, errorCode: null, status: getStatus() });
  }

  function playCue(cueType = 'inhale') {
    if (!enabled || !audioCtx) {
      lastError = AUDIO_ERROR_CODES.DISABLED;
      return Object.freeze({ played: false, errorCode: lastError, status: getStatus() });
    }

    const preset = AUDIO_CUE_PRESETS[cueType];
    if (!preset) {
      lastError = AUDIO_ERROR_CODES.UNKNOWN_CUE;
      return Object.freeze({ played: false, errorCode: lastError, status: getStatus() });
    }

    let osc = null;
    let gain = null;
    try {
      osc = audioCtx.createOscillator();
      gain = audioCtx.createGain();
      if (!osc || !gain || !audioCtx.destination) {
        throw new Error('Node Web Audio tidak lengkap');
      }

      const now = typeof audioCtx.currentTime === 'number' ? audioCtx.currentTime : 0;
      const attackEnd = now + Math.min(0.025, preset.durationSec * 0.25);
      const stopTime = now + preset.durationSec;
      const peakGain = volume * preset.gainScale;

      osc.type = 'sine';
      if (osc.frequency && typeof osc.frequency.setValueAtTime === 'function') {
        osc.frequency.setValueAtTime(preset.frequency, now);
      } else if (osc.frequency) {
        osc.frequency.value = preset.frequency;
      }

      if (gain.gain && typeof gain.gain.setValueAtTime === 'function') {
        gain.gain.setValueAtTime(0.0001, now);
        if (typeof gain.gain.linearRampToValueAtTime === 'function') {
          gain.gain.linearRampToValueAtTime(peakGain, attackEnd);
        }
        if (typeof gain.gain.exponentialRampToValueAtTime === 'function') {
          gain.gain.exponentialRampToValueAtTime(0.0001, stopTime);
        } else if (typeof gain.gain.linearRampToValueAtTime === 'function') {
          gain.gain.linearRampToValueAtTime(0.0001, stopTime);
        }
      } else if (gain.gain) {
        gain.gain.value = peakGain;
      }

      osc.connect(gain);
      gain.connect(audioCtx.destination);

      const entry = { osc, gain };
      activeNodes.add(entry);
      osc.onended = () => {
        disconnectEntry(entry);
      };

      osc.start(now);
      osc.stop(stopTime);

      lastError = null;
      return Object.freeze({ played: true, errorCode: null, status: getStatus() });
    } catch {
      disconnectEntry({ osc, gain });
      lastError = AUDIO_ERROR_CODES.NODE_CREATION_FAILED;
      return Object.freeze({ played: false, errorCode: lastError, status: getStatus() });
    }
  }

  async function cleanup() {
    enabled = false;
    stop();

    if (audioCtx && typeof audioCtx.close === 'function' && audioCtx.state !== 'closed') {
      try {
        await audioCtx.close();
      } catch {
        // Abaikan error penutupan konteks agar cleanup idempoten
      }
    }

    audioCtx = null;
    lastError = null;
    return Object.freeze({ ok: true, errorCode: null, status: getStatus() });
  }

  return Object.freeze({
    getStatus,
    isSupported,
    enable,
    disable,
    setVolume,
    playCue,
    stop,
    cleanup,
  });
}
