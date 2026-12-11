/**
 * Mesin state murni dan deterministik untuk Modul 1 (PMR & Ritme Napas).
 *
 * KONTRAK STATE MACHINE:
 * 1. Initial state (`createPmrState`):
 *    - `mode`: 'pmr' | 'breathing' | 'combined' (default: 'pmr')
 *    - `status`: 'idle' | 'running' | 'paused' | 'completed' (default: 'idle')
 *    - `steps`: daftar langkah beku hasil komposisi mode dan parameter durasi
 *    - `activeStepIndex`: 0 saat idle/running/paused; `steps.length` saat completed
 *    - `elapsedInStepMs`: milidetik berjalan pada langkah aktif (`>= 0`)
 *    - `totalElapsedMs`: total milidetik yang benar-benar terpakai selama tick valid
 *    - `completedStepIds`: array ID langkah yang diselesaikan secara normal
 *    - `skippedStepIds`: array ID langkah yang dilewati melalui `skipStep`
 *    - `stepOutcomes`: peta `stepId -> 'completed' | 'skipped'`
 *    - `durations`: parameter desain awal (bukan dosis klinis)
 *    - `durationMetadata`: `{ isClinicalDose: false, status: 'initial-design-parameter' }`
 *    - `lastValidationError`: kode error validasi atau `null`
 * 2. Kondisi transisi aksi:
 *    - `start`: hanya valid saat `status === 'idle'` -> `running`
 *    - `pause`: hanya valid saat `status === 'running'` -> `paused`
 *    - `resume`: hanya valid saat `status === 'paused'` -> `running`
 *    - `nextStep`: valid saat `status === 'running' | 'paused'`; menandai langkah aktif `'completed'`
 *    - `skipStep`: valid saat `status === 'running' | 'paused'`; menandai langkah aktif `'skipped'`
 *    - `reset`: valid pada status apa pun -> kembali ke `idle`, mempertahankan `mode` & `durations`
 *    - `tick(state, deltaMs)`: hanya valid saat `status === 'running'` dengan `deltaMs` finite `>= 0`;
 *      sisa waktu yang melewati batas durasi langkah diteruskan deterministik ke langkah berikutnya
 *      dan berhenti tepat ketika langkah terakhir selesai (`status = 'completed'`).
 *    - `switchMode(state, nextMode)`: hanya menerima mode valid; me-reset progres ke `idle` agar
 *      progres mode sebelumnya tidak bocor ke mode baru.
 * 3. Aksi tidak valid pada suatu status tidak mengubah progres dan mengembalikan state baru
 *    dengan `lastValidationError` yang menjelaskan alasannya.
 *
 * Ketentuan isolasi:
 * - Tidak mengakses DOM, window, document, AudioContext, Date.now(), Math.random(),
 *   timer internal, network API, maupun storage persisten.
 */

export const PMR_MODES = Object.freeze({
  PMR: 'pmr',
  BREATHING: 'breathing',
  COMBINED: 'combined',
});

export const SUPPORTED_PMR_MODES = Object.freeze([
  PMR_MODES.PMR,
  PMR_MODES.BREATHING,
  PMR_MODES.COMBINED,
]);

export const PMR_STATUSES = Object.freeze({
  IDLE: 'idle',
  RUNNING: 'running',
  PAUSED: 'paused',
  COMPLETED: 'completed',
});

export const PMR_MUSCLE_GROUPS = Object.freeze([
  'handsForearms',
  'shouldersNeck',
  'faceJaw',
  'upperBackChest',
  'abdomenLowerBack',
  'legsFeet',
]);

export const DEFAULT_PMR_DURATIONS_MS = Object.freeze({
  tenseMs: 5000,
  releaseMs: 10000,
  inhaleMs: 4000,
  holdMs: 1000,
  exhaleMs: 6000,
  breathingCycles: 4,
});

export const DURATION_METADATA = Object.freeze({
  isClinicalDose: false,
  status: 'initial-design-parameter',
});

function isPositiveFiniteInt(value) {
  return typeof value === 'number' && Number.isFinite(value) && value > 0;
}

function isNonNegativeFiniteNumber(value) {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0;
}

/**
 * Menormalkan parameter durasi desain awal secara aman.
 *
 * @param {Partial<typeof DEFAULT_PMR_DURATIONS_MS>} [customDurations]
 * @returns {Readonly<typeof DEFAULT_PMR_DURATIONS_MS>}
 */
export function normalizePmrDurations(customDurations = {}) {
  const src = customDurations && typeof customDurations === 'object' ? customDurations : {};
  return Object.freeze({
    tenseMs: isPositiveFiniteInt(src.tenseMs)
      ? Math.round(src.tenseMs)
      : DEFAULT_PMR_DURATIONS_MS.tenseMs,
    releaseMs: isPositiveFiniteInt(src.releaseMs)
      ? Math.round(src.releaseMs)
      : DEFAULT_PMR_DURATIONS_MS.releaseMs,
    inhaleMs: isPositiveFiniteInt(src.inhaleMs)
      ? Math.round(src.inhaleMs)
      : DEFAULT_PMR_DURATIONS_MS.inhaleMs,
    holdMs: isNonNegativeFiniteNumber(src.holdMs)
      ? Math.round(src.holdMs)
      : DEFAULT_PMR_DURATIONS_MS.holdMs,
    exhaleMs: isPositiveFiniteInt(src.exhaleMs)
      ? Math.round(src.exhaleMs)
      : DEFAULT_PMR_DURATIONS_MS.exhaleMs,
    breathingCycles:
      isPositiveFiniteInt(src.breathingCycles) && Math.floor(src.breathingCycles) >= 1
        ? Math.floor(src.breathingCycles)
        : DEFAULT_PMR_DURATIONS_MS.breathingCycles,
  });
}

function buildPmrMuscleSteps(durations) {
  const steps = [];
  PMR_MUSCLE_GROUPS.forEach((groupKey, idx) => {
    const number = idx + 1;
    steps.push(
      Object.freeze({
        id: `pmr-${number}-tense`,
        kind: 'pmr',
        phase: 'tense',
        muscleGroupKey: groupKey,
        groupIndex: idx,
        cycle: null,
        durationMs: durations.tenseMs,
      }),
    );
    steps.push(
      Object.freeze({
        id: `pmr-${number}-release`,
        kind: 'pmr',
        phase: 'release',
        muscleGroupKey: groupKey,
        groupIndex: idx,
        cycle: null,
        durationMs: durations.releaseMs,
      }),
    );
  });
  return steps;
}

function buildBreathingSteps(durations) {
  const steps = [];
  for (let cycle = 1; cycle <= durations.breathingCycles; cycle += 1) {
    steps.push(
      Object.freeze({
        id: `breath-${cycle}-inhale`,
        kind: 'breathing',
        phase: 'inhale',
        muscleGroupKey: null,
        groupIndex: null,
        cycle,
        durationMs: durations.inhaleMs,
      }),
    );
    if (durations.holdMs > 0) {
      steps.push(
        Object.freeze({
          id: `breath-${cycle}-hold`,
          kind: 'breathing',
          phase: 'hold',
          muscleGroupKey: null,
          groupIndex: null,
          cycle,
          durationMs: durations.holdMs,
        }),
      );
    }
    steps.push(
      Object.freeze({
        id: `breath-${cycle}-exhale`,
        kind: 'breathing',
        phase: 'exhale',
        muscleGroupKey: null,
        groupIndex: null,
        cycle,
        durationMs: durations.exhaleMs,
      }),
    );
  }
  return steps;
}

/**
 * Membangun daftar langkah statis beku berdasarkan mode dan parameter durasi.
 *
 * @param {'pmr' | 'breathing' | 'combined'} mode
 * @param {ReturnType<typeof normalizePmrDurations>} durations
 */
export function buildPmrSteps(mode, durations) {
  if (mode === PMR_MODES.BREATHING) {
    return Object.freeze(buildBreathingSteps(durations));
  }
  if (mode === PMR_MODES.COMBINED) {
    return Object.freeze([...buildPmrMuscleSteps(durations), ...buildBreathingSteps(durations)]);
  }
  return Object.freeze(buildPmrMuscleSteps(durations));
}

function freezeState(raw) {
  return Object.freeze({
    ...raw,
    steps: Object.freeze([...raw.steps]),
    completedStepIds: Object.freeze([...raw.completedStepIds]),
    skippedStepIds: Object.freeze([...raw.skippedStepIds]),
    stepOutcomes: Object.freeze({ ...raw.stepOutcomes }),
    durations: Object.freeze({ ...raw.durations }),
    durationMetadata: DURATION_METADATA,
  });
}

function withValidationError(state, errorCode) {
  return freezeState({
    ...state,
    lastValidationError: errorCode,
  });
}

/**
 * Membuat initial state mesin PMR & ritme napas.
 *
 * @param {{ mode?: 'pmr' | 'breathing' | 'combined', durations?: Partial<typeof DEFAULT_PMR_DURATIONS_MS> }} [options]
 */
export function createPmrState(options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  const requestedMode = opts.mode === undefined ? PMR_MODES.PMR : opts.mode;
  const isValidMode = SUPPORTED_PMR_MODES.includes(requestedMode);
  const mode = isValidMode ? requestedMode : PMR_MODES.PMR;
  const durations = normalizePmrDurations(opts.durations);
  const steps = buildPmrSteps(mode, durations);

  return freezeState({
    mode,
    status: PMR_STATUSES.IDLE,
    steps,
    activeStepIndex: 0,
    elapsedInStepMs: 0,
    totalElapsedMs: 0,
    completedStepIds: [],
    skippedStepIds: [],
    stepOutcomes: {},
    durations,
    lastValidationError: isValidMode ? null : 'invalid_mode',
  });
}

/**
 * Memulai sesi dari status 'idle' ke 'running'.
 *
 * @param {ReturnType<typeof createPmrState>} state
 */
export function start(state) {
  if (!state || state.status !== PMR_STATUSES.IDLE) {
    return withValidationError(state || createPmrState(), 'invalid_action_for_status');
  }
  if (state.steps.length === 0) {
    return freezeState({
      ...state,
      status: PMR_STATUSES.COMPLETED,
      lastValidationError: null,
    });
  }
  return freezeState({
    ...state,
    status: PMR_STATUSES.RUNNING,
    lastValidationError: null,
  });
}

/**
 * Menjeda sesi yang sedang berjalan ('running' -> 'paused').
 *
 * @param {ReturnType<typeof createPmrState>} state
 */
export function pause(state) {
  if (!state || state.status !== PMR_STATUSES.RUNNING) {
    return withValidationError(state || createPmrState(), 'invalid_action_for_status');
  }
  return freezeState({
    ...state,
    status: PMR_STATUSES.PAUSED,
    lastValidationError: null,
  });
}

/**
 * Melanjutkan sesi yang dijeda ('paused' -> 'running').
 *
 * @param {ReturnType<typeof createPmrState>} state
 */
export function resume(state) {
  if (!state || state.status !== PMR_STATUSES.PAUSED) {
    return withValidationError(state || createPmrState(), 'invalid_action_for_status');
  }
  return freezeState({
    ...state,
    status: PMR_STATUSES.RUNNING,
    lastValidationError: null,
  });
}

function advanceActiveStep(state, outcome) {
  if (
    !state ||
    (state.status !== PMR_STATUSES.RUNNING && state.status !== PMR_STATUSES.PAUSED) ||
    state.activeStepIndex >= state.steps.length
  ) {
    return withValidationError(state || createPmrState(), 'invalid_action_for_status');
  }

  const activeStep = state.steps[state.activeStepIndex];
  const nextIndex = state.activeStepIndex + 1;
  const isFinished = nextIndex >= state.steps.length;

  const completedStepIds =
    outcome === 'completed'
      ? [...state.completedStepIds, activeStep.id]
      : [...state.completedStepIds];
  const skippedStepIds =
    outcome === 'skipped'
      ? [...state.skippedStepIds, activeStep.id]
      : [...state.skippedStepIds];

  return freezeState({
    ...state,
    status: isFinished ? PMR_STATUSES.COMPLETED : state.status,
    activeStepIndex: nextIndex,
    elapsedInStepMs: 0,
    completedStepIds,
    skippedStepIds,
    stepOutcomes: {
      ...state.stepOutcomes,
      [activeStep.id]: outcome,
    },
    lastValidationError: null,
  });
}

/**
 * Menyelesaikan langkah aktif secara normal dan berpindah ke langkah berikutnya.
 *
 * @param {ReturnType<typeof createPmrState>} state
 */
export function nextStep(state) {
  return advanceActiveStep(state, 'completed');
}

/**
 * Melewati langkah aktif dan menandainya sebagai 'skipped'.
 *
 * @param {ReturnType<typeof createPmrState>} state
 */
export function skipStep(state) {
  return advanceActiveStep(state, 'skipped');
}

/**
 * Mengatur ulang sesi ke status 'idle' sambil mempertahankan mode dan durasi.
 *
 * @param {ReturnType<typeof createPmrState>} state
 */
export function reset(state) {
  const base = state && typeof state === 'object' ? state : createPmrState();
  return createPmrState({
    mode: base.mode,
    durations: base.durations,
  });
}

/**
 * Memajukan waktu sesi secara deterministik berdasarkan deltaMs eksplisit dari pemanggil.
 *
 * @param {ReturnType<typeof createPmrState>} state
 * @param {number} deltaMs
 */
export function tick(state, deltaMs) {
  if (!state || typeof state !== 'object') {
    return withValidationError(createPmrState(), 'invalid_action_for_status');
  }
  if (typeof deltaMs !== 'number' || !Number.isFinite(deltaMs) || deltaMs < 0) {
    return withValidationError(state, 'invalid_tick_delta');
  }
  if (state.status !== PMR_STATUSES.RUNNING) {
    return withValidationError(state, 'invalid_action_for_status');
  }
  if (deltaMs === 0) {
    return freezeState({
      ...state,
      lastValidationError: null,
    });
  }

  let remainingDelta = deltaMs;
  let stepIndex = state.activeStepIndex;
  let elapsedInStepMs = state.elapsedInStepMs;
  let totalElapsedMs = state.totalElapsedMs;
  const completedStepIds = [...state.completedStepIds];
  const stepOutcomes = { ...state.stepOutcomes };

  while (remainingDelta > 0 && stepIndex < state.steps.length) {
    const step = state.steps[stepIndex];
    const remainingInStep = Math.max(0, step.durationMs - elapsedInStepMs);

    if (remainingDelta < remainingInStep) {
      elapsedInStepMs += remainingDelta;
      totalElapsedMs += remainingDelta;
      remainingDelta = 0;
    } else {
      remainingDelta -= remainingInStep;
      totalElapsedMs += remainingInStep;
      completedStepIds.push(step.id);
      stepOutcomes[step.id] = 'completed';
      stepIndex += 1;
      elapsedInStepMs = 0;
    }
  }

  const isCompleted = stepIndex >= state.steps.length;

  return freezeState({
    ...state,
    status: isCompleted ? PMR_STATUSES.COMPLETED : PMR_STATUSES.RUNNING,
    activeStepIndex: stepIndex,
    elapsedInStepMs: isCompleted ? 0 : elapsedInStepMs,
    totalElapsedMs,
    completedStepIds,
    stepOutcomes,
    lastValidationError: null,
  });
}

/**
 * Mengganti mode latihan dan me-reset progres agar tidak terbawa antar mode.
 *
 * @param {ReturnType<typeof createPmrState>} state
 * @param {'pmr' | 'breathing' | 'combined'} nextMode
 */
export function switchMode(state, nextMode) {
  const base = state && typeof state === 'object' ? state : createPmrState();
  if (!SUPPORTED_PMR_MODES.includes(nextMode)) {
    return withValidationError(base, 'invalid_mode');
  }

  return createPmrState({
    mode: nextMode,
    durations: base.durations,
  });
}

/**
 * Mengembalikan langkah aktif saat ini atau null apabila sesi sudah selesai.
 *
 * @param {ReturnType<typeof createPmrState>} state
 */
export function getActivePmrStep(state) {
  if (!state || state.activeStepIndex < 0 || state.activeStepIndex >= state.steps.length) {
    return null;
  }
  return state.steps[state.activeStepIndex];
}

/**
 * Menghitung ringkasan progres sesi PMR secara murni.
 *
 * @param {ReturnType<typeof createPmrState>} state
 */
export function getPmrProgress(state) {
  if (!state || state.steps.length === 0) {
    return Object.freeze({
      totalSteps: 0,
      handledSteps: 0,
      completedCount: 0,
      skippedCount: 0,
      remainingSteps: 0,
      stepRemainingMs: 0,
      progressRatio: 0,
    });
  }

  const totalSteps = state.steps.length;
  const completedCount = state.completedStepIds.length;
  const skippedCount = state.skippedStepIds.length;
  const handledSteps = Math.min(totalSteps, completedCount + skippedCount);
  const activeStep = getActivePmrStep(state);
  const stepRemainingMs = activeStep
    ? Math.max(0, activeStep.durationMs - state.elapsedInStepMs)
    : 0;

  return Object.freeze({
    totalSteps,
    handledSteps,
    completedCount,
    skippedCount,
    remainingSteps: Math.max(0, totalSteps - handledSteps),
    stepRemainingMs,
    progressRatio: handledSteps / totalSteps,
  });
}
