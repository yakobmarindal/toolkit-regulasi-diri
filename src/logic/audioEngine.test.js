import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { AUDIO_ERROR_CODES, createAudioEngine } from './audioEngine.js';

function createMockWebAudioEnv({ initialState = 'suspended', resumeReject = false, throwOnOscillator = false } = {}) {
  const createdContexts = [];
  const createdOscillators = [];
  const createdGains = [];

  function factory() {
    const ctx = {
      state: initialState,
      currentTime: 10,
      destination: { kind: 'mock-destination' },
      resumeCalls: 0,
      suspendCalls: 0,
      closeCalls: 0,
      async resume() {
        ctx.resumeCalls += 1;
        if (resumeReject) {
          throw new Error('Blocked by autoplay policy');
        }
        ctx.state = 'running';
      },
      async suspend() {
        ctx.suspendCalls += 1;
        ctx.state = 'suspended';
      },
      async close() {
        ctx.closeCalls += 1;
        ctx.state = 'closed';
      },
      createOscillator() {
        if (throwOnOscillator) {
          throw new Error('Failed to create oscillator');
        }
        const osc = {
          type: 'sine',
          frequency: {
            value: 0,
            setValueAtTime(val) {
              osc.frequency.value = val;
            },
          },
          startedAt: null,
          stoppedAt: null,
          disconnected: false,
          connectedTo: null,
          onended: null,
          connect(target) {
            osc.connectedTo = target;
          },
          disconnect() {
            osc.disconnected = true;
          },
          start(when) {
            osc.startedAt = when;
          },
          stop(when) {
            osc.stoppedAt = when;
          },
        };
        createdOscillators.push(osc);
        return osc;
      },
      createGain() {
        const gainNode = {
          gain: {
            value: 0,
            events: [],
            setValueAtTime(val, time) {
              gainNode.gain.value = val;
              gainNode.gain.events.push({ fn: 'setValueAtTime', val, time });
            },
            linearRampToValueAtTime(val, time) {
              gainNode.gain.value = val;
              gainNode.gain.events.push({ fn: 'linearRampToValueAtTime', val, time });
            },
            exponentialRampToValueAtTime(val, time) {
              gainNode.gain.value = val;
              gainNode.gain.events.push({ fn: 'exponentialRampToValueAtTime', val, time });
            },
          },
          disconnected: false,
          connectedTo: null,
          connect(target) {
            gainNode.connectedTo = target;
          },
          disconnect() {
            gainNode.disconnected = true;
          },
        };
        createdGains.push(gainNode);
        return gainNode;
      },
    };
    createdContexts.push(ctx);
    return ctx;
  }

  return { factory, createdContexts, createdOscillators, createdGains };
}

describe('Modul 1 — Audio Engine (Web Audio API Lokal via Dependency Injection)', () => {
  it('status awal disabled dan tidak membuat AudioContext saat inisialisasi pasif', () => {
    const env = createMockWebAudioEnv();
    const engine = createAudioEngine({ audioContextFactory: env.factory });
    const status = engine.getStatus();

    assert.equal(status.enabled, false);
    assert.equal(status.supported, true);
    assert.equal(status.contextCreated, false);
    assert.equal(status.contextState, 'uninitialized');
    assert.equal(env.createdContexts.length, 0);
  });

  it('playCue menolak pemutaran apabila audio belum diaktifkan secara eksplisit', () => {
    const env = createMockWebAudioEnv();
    const engine = createAudioEngine({ audioContextFactory: env.factory });

    const res = engine.playCue('inhale');
    assert.equal(res.played, false);
    assert.equal(res.errorCode, AUDIO_ERROR_CODES.DISABLED);
    assert.equal(env.createdContexts.length, 0);
    assert.equal(env.createdOscillators.length, 0);
  });

  it('enable() membuat AudioContext secara eksplisit dan playCue menyintesis OscillatorNode + GainNode lokal', async () => {
    const env = createMockWebAudioEnv({ initialState: 'suspended' });
    const engine = createAudioEngine({ audioContextFactory: env.factory, defaultVolume: 0.1 });

    const enabledRes = await engine.enable();
    assert.equal(enabledRes.ok, true);
    assert.equal(enabledRes.errorCode, null);
    assert.equal(enabledRes.status.enabled, true);
    assert.equal(enabledRes.status.contextCreated, true);
    assert.equal(env.createdContexts.length, 1);
    assert.equal(env.createdContexts[0].resumeCalls, 1);
    assert.equal(env.createdContexts[0].state, 'running');

    const cueRes = engine.playCue('tense');
    assert.equal(cueRes.played, true);
    assert.equal(cueRes.status.activeNodeCount, 1);
    assert.equal(env.createdOscillators.length, 1);
    assert.equal(env.createdGains.length, 1);
    assert.equal(env.createdOscillators[0].type, 'sine');
    assert.equal(env.createdOscillators[0].connectedTo, env.createdGains[0]);
    assert.equal(env.createdGains[0].connectedTo, env.createdContexts[0].destination);
  });

  it('stop() dan disable() menghentikan serta membersihkan node aktif dan aman dipanggil berulang', async () => {
    const env = createMockWebAudioEnv({ initialState: 'running' });
    const engine = createAudioEngine({ audioContextFactory: env.factory });

    await engine.enable();
    engine.playCue('inhale');
    engine.playCue('exhale');
    assert.equal(engine.getStatus().activeNodeCount, 2);

    const stop1 = engine.stop();
    const stop2 = engine.stop();
    assert.equal(stop1.ok, true);
    assert.equal(stop2.ok, true);
    assert.equal(engine.getStatus().activeNodeCount, 0);
    assert.equal(env.createdOscillators.every((o) => o.disconnected), true);
    assert.equal(env.createdGains.every((g) => g.disconnected), true);

    const disRes = engine.disable();
    assert.equal(disRes.ok, true);
    assert.equal(disRes.status.enabled, false);
    assert.equal(env.createdContexts[0].suspendCalls, 1);
  });

  it('cleanup() menutup AudioContext dan tidak menghasilkan error saat dipanggil berulang', async () => {
    const env = createMockWebAudioEnv({ initialState: 'running' });
    const engine = createAudioEngine({ audioContextFactory: env.factory });

    await engine.enable();
    engine.playCue('release');

    const c1 = await engine.cleanup();
    const c2 = await engine.cleanup();

    assert.equal(c1.ok, true);
    assert.equal(c2.ok, true);
    assert.equal(env.createdContexts[0].closeCalls, 1);
    assert.equal(engine.getStatus().contextCreated, false);
    assert.equal(engine.getStatus().enabled, false);
  });

  it('mengembalikan kondisi unsupported secara aman pada lingkungan tanpa AudioContext (Node.js)', async () => {
    const engine = createAudioEngine({ audioContextFactory: null });
    assert.equal(engine.isSupported(), false);

    const res = await engine.enable();
    assert.equal(res.ok, false);
    assert.equal(res.errorCode, AUDIO_ERROR_CODES.UNSUPPORTED);
    assert.equal(res.status.enabled, false);
    assert.equal(res.status.contextCreated, false);

    // Default di Node.js tanpa injeksi factory juga harus aman unsupported
    const defaultNodeEngine = createAudioEngine();
    assert.equal(defaultNodeEngine.isSupported(), false);
    const defaultRes = await defaultNodeEngine.enable();
    assert.equal(defaultRes.errorCode, AUDIO_ERROR_CODES.UNSUPPORTED);
  });

  it('menangani kegagalan konstruktor, penolakan resume, kegagalan node, cue tidak dikenal, dan volume invalid', async () => {
    const brokenFactoryEngine = createAudioEngine({
      audioContextFactory: () => {
        throw new Error('Hardware locked');
      },
    });
    const brokenRes = await brokenFactoryEngine.enable();
    assert.equal(brokenRes.ok, false);
    assert.equal(brokenRes.errorCode, AUDIO_ERROR_CODES.CONTEXT_CREATION_FAILED);

    const rejectedEnv = createMockWebAudioEnv({ initialState: 'suspended', resumeReject: true });
    const rejectedEngine = createAudioEngine({ audioContextFactory: rejectedEnv.factory });
    const rejectedRes = await rejectedEngine.enable();
    assert.equal(rejectedRes.ok, false);
    assert.equal(rejectedRes.errorCode, AUDIO_ERROR_CODES.CONTEXT_RESUME_REJECTED);

    const badNodeEnv = createMockWebAudioEnv({ initialState: 'running', throwOnOscillator: true });
    const badNodeEngine = createAudioEngine({ audioContextFactory: badNodeEnv.factory });
    await badNodeEngine.enable();
    const badCueRes = badNodeEngine.playCue('inhale');
    assert.equal(badCueRes.played, false);
    assert.equal(badCueRes.errorCode, AUDIO_ERROR_CODES.NODE_CREATION_FAILED);

    const unknownCueRes = badNodeEngine.playCue('alarm-keras');
    assert.equal(unknownCueRes.played, false);
    assert.equal(unknownCueRes.errorCode, AUDIO_ERROR_CODES.UNKNOWN_CUE);

    const badVolRes = badNodeEngine.setVolume(-0.5);
    assert.equal(badVolRes.ok, false);
    assert.equal(badVolRes.errorCode, AUDIO_ERROR_CODES.INVALID_VOLUME);
    const validVolRes = badNodeEngine.setVolume(0.9); // di-clamp aman ke MAX_SAFE_VOLUME (0.25)
    assert.equal(validVolRes.ok, true);
    assert.equal(validVolRes.status.volume, 0.25);
  });

  it('mendukung injeksi AudioContextClass dan memakai ulang konteks saat enable() dipanggil berulang', async () => {
    const env = createMockWebAudioEnv({ initialState: 'running' });
    class MockAudioCtx {
      constructor() {
        return env.factory();
      }
    }

    const engine = createAudioEngine({ AudioContextClass: MockAudioCtx });
    assert.equal(engine.isSupported(), true);

    await engine.enable();
    await engine.enable();
    assert.equal(env.createdContexts.length, 1);
    assert.equal(engine.getStatus().enabled, true);
  });

  it('callback osc.onended membersihkan node dari activeNodeCount secara otomatis', async () => {
    const env = createMockWebAudioEnv({ initialState: 'running' });
    const engine = createAudioEngine({ audioContextFactory: env.factory });

    await engine.enable();
    engine.playCue('complete');
    assert.equal(engine.getStatus().activeNodeCount, 1);

    env.createdOscillators[0].onended();
    assert.equal(engine.getStatus().activeNodeCount, 0);
    assert.equal(env.createdOscillators[0].disconnected, true);
    assert.equal(env.createdGains[0].disconnected, true);
  });

  it('playCue setelah disable() atau cleanup() tertolak aman tanpa membuat AudioContext baru', async () => {
    const env = createMockWebAudioEnv({ initialState: 'running' });
    const engine = createAudioEngine({ audioContextFactory: env.factory });

    await engine.enable();
    engine.disable();
    const afterDisable = engine.playCue('inhale');
    assert.equal(afterDisable.played, false);
    assert.equal(afterDisable.errorCode, AUDIO_ERROR_CODES.DISABLED);

    await engine.cleanup();
    const afterCleanup = engine.playCue('exhale');
    assert.equal(afterCleanup.played, false);
    assert.equal(afterCleanup.errorCode, AUDIO_ERROR_CODES.DISABLED);
    assert.equal(env.createdContexts.length, 1);
  });
});
