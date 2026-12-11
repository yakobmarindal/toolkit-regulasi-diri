import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import {
  createPmrState,
  DEFAULT_PMR_DURATIONS_MS,
  DURATION_METADATA,
  getActivePmrStep,
  getPmrProgress,
  nextStep,
  pause,
  PMR_MODES,
  PMR_MUSCLE_GROUPS,
  PMR_STATUSES,
  reset,
  resume,
  skipStep,
  start,
  switchMode,
  tick,
} from './pmrEngine.js';

describe('Modul 1 — PMR & Ritme Napas State Machine Murni', () => {
  it('initial state memiliki 6 kelompok otot PMR, status idle, dan penanda parameter desain awal non-klinis', () => {
    const state = createPmrState();

    assert.equal(PMR_MUSCLE_GROUPS.length, 6);
    assert.equal(state.mode, PMR_MODES.PMR);
    assert.equal(state.status, PMR_STATUSES.IDLE);
    assert.equal(state.steps.length, 12);
    assert.equal(state.activeStepIndex, 0);
    assert.equal(state.elapsedInStepMs, 0);
    assert.equal(state.totalElapsedMs, 0);
    assert.deepEqual(state.completedStepIds, []);
    assert.deepEqual(state.skippedStepIds, []);
    assert.equal(state.durationMetadata.isClinicalDose, false);
    assert.equal(state.durationMetadata.status, 'initial-design-parameter');
    assert.deepEqual(DURATION_METADATA, {
      isClinicalDose: false,
      status: 'initial-design-parameter',
    });
    assert.equal(state.lastValidationError, null);
  });

  it('transisi start -> pause -> resume -> reset berjalan sesuai kontrak status', () => {
    const idle = createPmrState();
    const running = start(idle);
    assert.equal(running.status, PMR_STATUSES.RUNNING);
    assert.equal(running.lastValidationError, null);

    const paused = pause(running);
    assert.equal(paused.status, PMR_STATUSES.PAUSED);

    const resumed = resume(paused);
    assert.equal(resumed.status, PMR_STATUSES.RUNNING);

    const progressed = tick(resumed, 3000);
    assert.equal(progressed.elapsedInStepMs, 3000);

    const restarted = reset(progressed);
    assert.equal(restarted.status, PMR_STATUSES.IDLE);
    assert.equal(restarted.activeStepIndex, 0);
    assert.equal(restarted.elapsedInStepMs, 0);
    assert.equal(restarted.totalElapsedMs, 0);
    assert.equal(restarted.mode, PMR_MODES.PMR);
  });

  it('aksi tidak valid pada suatu status ditolak aman dengan lastValidationError tanpa merusak progres', () => {
    const idle = createPmrState();
    const pauseOnIdle = pause(idle);
    assert.equal(pauseOnIdle.status, PMR_STATUSES.IDLE);
    assert.equal(pauseOnIdle.lastValidationError, 'invalid_action_for_status');

    const resumeOnIdle = resume(idle);
    assert.equal(resumeOnIdle.lastValidationError, 'invalid_action_for_status');

    const nextOnIdle = nextStep(idle);
    assert.equal(nextOnIdle.lastValidationError, 'invalid_action_for_status');

    const running = start(idle);
    const startWhileRunning = start(running);
    assert.equal(startWhileRunning.status, PMR_STATUSES.RUNNING);
    assert.equal(startWhileRunning.lastValidationError, 'invalid_action_for_status');
  });

  it('tick menolak deltaMs negatif, NaN, Infinity, non-angka, dan tick saat status bukan running', () => {
    const idle = createPmrState();
    assert.equal(tick(idle, 1000).lastValidationError, 'invalid_action_for_status');

    const running = start(idle);
    for (const badDelta of [-1, -500, NaN, Infinity, -Infinity, '1000', null]) {
      const invalid = tick(running, badDelta);
      assert.equal(invalid.lastValidationError, 'invalid_tick_delta');
      assert.equal(invalid.elapsedInStepMs, 0);
      assert.equal(invalid.totalElapsedMs, 0);
    }

    const paused = pause(running);
    assert.equal(tick(paused, 1000).lastValidationError, 'invalid_action_for_status');
  });

  it('tick dengan deltaMs 0 maupun tepat pada batas durasi bekerja deterministik', () => {
    let state = start(createPmrState());
    state = tick(state, 0);
    assert.equal(state.elapsedInStepMs, 0);
    assert.equal(state.lastValidationError, null);

    // Langkah 1 (tense) berdurasi default 5000 ms
    state = tick(state, DEFAULT_PMR_DURATIONS_MS.tenseMs);
    assert.equal(state.activeStepIndex, 1);
    assert.equal(state.elapsedInStepMs, 0);
    assert.equal(state.totalElapsedMs, 5000);
    assert.deepEqual(state.completedStepIds, ['pmr-1-tense']);
    assert.equal(getActivePmrStep(state).phase, 'release');
  });

  it('tick yang melampaui satu atau seluruh sesi meneruskan sisa waktu dan berhenti di completed', () => {
    let state = start(createPmrState({ mode: PMR_MODES.PMR }));
    // Langkah 1 (5000) + sebagian langkah 2 (10000) dengan satu tick 12000 ms
    state = tick(state, 12000);
    assert.equal(state.activeStepIndex, 1);
    assert.equal(state.elapsedInStepMs, 7000);
    assert.equal(state.totalElapsedMs, 12000);

    // Selesaikan seluruh sisa 6 kelompok otot (total durasi 6 * 15000 = 90000 ms)
    state = tick(state, 120000);
    assert.equal(state.status, PMR_STATUSES.COMPLETED);
    assert.equal(state.activeStepIndex, 12);
    assert.equal(state.elapsedInStepMs, 0);
    assert.equal(state.totalElapsedMs, 90000);
    assert.equal(state.completedStepIds.length, 12);
    assert.equal(getActivePmrStep(state), null);
  });

  it('melintasi seluruh enam kelompok otot PMR secara berurutan dari tangan hingga kaki', () => {
    let state = start(createPmrState({ mode: PMR_MODES.PMR }));
    const visitedGroups = [];

    while (state.status !== PMR_STATUSES.COMPLETED) {
      const step = getActivePmrStep(state);
      if (step.phase === 'tense') {
        visitedGroups.push(step.muscleGroupKey);
      }
      state = nextStep(state);
    }

    assert.deepEqual(visitedGroups, [...PMR_MUSCLE_GROUPS]);
    assert.equal(state.completedStepIds.length, 12);
    assert.equal(state.skippedStepIds.length, 0);
  });

  it('membedakan semantik nextStep (completed) dan skipStep (skipped) dalam progres sesi', () => {
    let state = start(createPmrState({ mode: PMR_MODES.PMR }));

    state = nextStep(state); // selesaikan pmr-1-tense
    state = skipStep(state); // lewati pmr-1-release (misal kurang nyaman)
    state = nextStep(state); // selesaikan pmr-2-tense

    assert.deepEqual(state.completedStepIds, ['pmr-1-tense', 'pmr-2-tense']);
    assert.deepEqual(state.skippedStepIds, ['pmr-1-release']);
    assert.equal(state.stepOutcomes['pmr-1-tense'], 'completed');
    assert.equal(state.stepOutcomes['pmr-1-release'], 'skipped');

    const progress = getPmrProgress(state);
    assert.equal(progress.completedCount, 2);
    assert.equal(progress.skippedCount, 1);
    assert.equal(progress.handledSteps, 3);
    assert.equal(progress.remainingSteps, 9);
  });

  it('switchMode mengganti ke mode breathing dan combined secara bersih tanpa membawa progres lama', () => {
    let state = start(createPmrState({ mode: PMR_MODES.PMR }));
    state = tick(state, 6000);
    assert.equal(state.completedStepIds.length, 1);

    const breathingState = switchMode(state, PMR_MODES.BREATHING);
    assert.equal(breathingState.mode, PMR_MODES.BREATHING);
    assert.equal(breathingState.status, PMR_STATUSES.IDLE);
    assert.equal(breathingState.activeStepIndex, 0);
    assert.equal(breathingState.totalElapsedMs, 0);
    assert.deepEqual(breathingState.completedStepIds, []);
    assert.equal(breathingState.steps.length, 12); // 4 siklus * (inhale, hold, exhale)

    const combinedState = switchMode(breathingState, PMR_MODES.COMBINED);
    assert.equal(combinedState.mode, PMR_MODES.COMBINED);
    assert.equal(combinedState.steps.length, 24);

    const invalidSwitch = switchMode(state, 'hypnosis');
    assert.equal(invalidSwitch.mode, PMR_MODES.PMR);
    assert.equal(invalidSwitch.lastValidationError, 'invalid_mode');
  });

  it('mendukung konfigurasi parameter durasi kustom termasuk holdMs 0 (jeda opsional dilewati)', () => {
    const customState = createPmrState({
      mode: PMR_MODES.BREATHING,
      durations: {
        inhaleMs: 3000,
        holdMs: 0,
        exhaleMs: 5000,
        breathingCycles: 2,
      },
    });

    assert.equal(customState.steps.length, 4); // 2 siklus * (inhale + exhale)
    assert.equal(customState.steps[0].durationMs, 3000);
    assert.equal(customState.steps[1].phase, 'exhale');
    assert.equal(customState.steps[1].durationMs, 5000);
  });

  it('menjamin immutability dan determinisme: input identik selalu menghasilkan state identik tanpa mutasi', () => {
    const initial = createPmrState({ mode: PMR_MODES.COMBINED });
    const snapshot = structuredClone(initial);

    const runA = tick(start(initial), 8500);
    const runB = tick(start(initial), 8500);

    assert.deepEqual(initial, snapshot);
    assert.deepEqual(runA, runB);
    assert.equal(Object.isFrozen(runA), true);
    assert.equal(Object.isFrozen(runA.completedStepIds), true);
  });

  it('createPmrState dengan mode tidak valid fallback ke pmr dan mencatat invalid_mode', () => {
    const state = createPmrState({ mode: 'yoga-ekstrem' });
    assert.equal(state.mode, PMR_MODES.PMR);
    assert.equal(state.status, PMR_STATUSES.IDLE);
    assert.equal(state.lastValidationError, 'invalid_mode');
  });

  it('nextStep dan skipStep bekerja saat status paused dan menyelesaikan sesi di langkah terakhir', () => {
    let state = start(createPmrState({
      mode: PMR_MODES.BREATHING,
      durations: { inhaleMs: 4000, holdMs: 0, exhaleMs: 6000, breathingCycles: 1 },
    }));
    state = pause(state);
    state = skipStep(state); // lewati inhale saat paused
    assert.equal(state.status, PMR_STATUSES.PAUSED);
    assert.deepEqual(state.skippedStepIds, ['breath-1-inhale']);

    state = nextStep(state); // selesaikan exhale (langkah terakhir)
    assert.equal(state.status, PMR_STATUSES.COMPLETED);
    assert.deepEqual(state.completedStepIds, ['breath-1-exhale']);
  });

  it('getPmrProgress menghitung sisa waktu langkah, handledSteps, dan progressRatio dengan akurat', () => {
    let state = createPmrState({ mode: PMR_MODES.PMR });
    const idleProgress = getPmrProgress(state);
    assert.equal(idleProgress.progressRatio, 0);
    assert.equal(idleProgress.stepRemainingMs, DEFAULT_PMR_DURATIONS_MS.tenseMs);

    state = tick(start(state), 2000);
    const midProgress = getPmrProgress(state);
    assert.equal(midProgress.stepRemainingMs, 3000);
    assert.equal(midProgress.handledSteps, 0);

    state = nextStep(state);
    const afterOne = getPmrProgress(state);
    assert.equal(afterOne.handledSteps, 1);
    assert.equal(afterOne.remainingSteps, 11);
    assert.equal(afterOne.progressRatio, 1 / 12);
  });

  it('mode breathing menjalankan urutan fase inhale -> hold -> exhale pada seluruh siklus', () => {
    let state = start(createPmrState({
      mode: PMR_MODES.BREATHING,
      durations: { inhaleMs: 4000, holdMs: 1000, exhaleMs: 6000, breathingCycles: 2 },
    }));
    const phases = [];
    while (state.status !== PMR_STATUSES.COMPLETED) {
      phases.push(getActivePmrStep(state).phase);
      state = nextStep(state);
    }
    assert.deepEqual(phases, ['inhale', 'hold', 'exhale', 'inhale', 'hold', 'exhale']);
  });
});
