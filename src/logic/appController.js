/**
 * Koordinator state aplikasi in-memory untuk mengintegrasikan seluruh modul Fase 2:
 * i18n, pmrEngine, audioEngine, stopSwap, sessionSheet, dan references.
 *
 * Ketentuan:
 * - Satu sumber kebenaran (single source of truth) di memori sesi.
 * - Tidak menggunakan localStorage, sessionStorage, cookie, maupun network API.
 * - Timer PMR tunggal dan berhenti otomatis saat pause, reset, selesai, pindah panel,
 *   tab tersembunyi, atau destroy().
 * - Audio Cue mati secara default dan hanya diaktifkan lewat tindakan eksplisit pengguna.
 */

import { createI18nState, setLanguage, translate } from '../i18n/i18n.js';
import { getReferenceById } from '../data/references.js';
import { STOP_SWAP_CARDS } from '../data/stopSwapCards.js';
import { createAudioEngine } from './audioEngine.js';
import {
  createPmrState,
  getActivePmrStep,
  nextStep,
  pause,
  PMR_STATUSES,
  reset,
  resume,
  skipStep,
  start,
  switchMode,
  tick,
} from './pmrEngine.js';
import {
  createSessionSheetState,
  resetSessionSheet,
  setActivePhase as setSessionActivePhase,
  setSelectedCards,
  setSelectedTechnique,
  updateForethought,
  updatePerformance,
  updateSelfReflection,
} from './sessionSheet.js';
import {
  createStopSwapState,
  filterByCategory,
  nextCard,
  nextStage,
  prevCard,
  prevStage,
  selectCardById,
  setStage,
  toggleSelectedCard,
} from './stopSwap.js';

export const APP_PANELS = Object.freeze([
  'pmr',
  'stop-swap',
  'session-sheet',
  'references',
]);

/**
 * Memilih daftar referensi APA 7 yang relevan secara langsung dengan isi sesi untuk cetak A4.
 *
 * @param {ReturnType<typeof createSessionSheetState>} sessionState
 */
export function selectRelevantPrintReferences(sessionState) {
  const orderedIds = [
    'zimmerman-2000-self-regulation',
    'zimmerman-2002-srl-overview',
  ];

  const tech = sessionState && sessionState.performance
    ? sessionState.performance.selectedTechnique
    : null;

  if (tech === 'pmr') {
    orderedIds.push('jacobson-1938-pmr', 'muhammad-khir-2024-pmr');
  } else if (tech === 'breathing') {
    orderedIds.push('zaccaro-2018-breathing', 'fincham-2023-breathwork');
  } else if (tech === 'combined') {
    orderedIds.push('jacobson-1938-pmr', 'zaccaro-2018-breathing');
  }

  const cardIds =
    sessionState &&
    sessionState.performance &&
    Array.isArray(sessionState.performance.selectedCardIds)
      ? sessionState.performance.selectedCardIds
      : [];

  for (const cardId of cardIds) {
    const card = STOP_SWAP_CARDS.find((item) => item.id === cardId);
    if (card && Array.isArray(card.referenceIds)) {
      for (const refId of card.referenceIds) {
        orderedIds.push(refId);
      }
    }
  }

  const uniqueIds = [...new Set(orderedIds)];
  const resolved = [];
  for (const id of uniqueIds) {
    const ref = getReferenceById(id);
    if (ref) {
      resolved.push(ref);
    }
  }
  return Object.freeze(resolved);
}

/**
 * Membuat koordinator state aplikasi yang terisolasi dan dapat diuji dengan dependency injection.
 *
 * @param {{
 *   audioEngine?: ReturnType<typeof createAudioEngine>,
 *   setIntervalFn?: (cb: () => void, ms: number) => unknown,
 *   clearIntervalFn?: (id: unknown) => void,
 *   tickIntervalMs?: number,
 *   initialLanguage?: 'id' | 'en',
 *   initialPanel?: string
 * }} [deps]
 */
export function createAppController(deps = {}) {
  const options = deps && typeof deps === 'object' ? deps : {};
  const audioEngine = options.audioEngine || createAudioEngine();
  const setIntervalFn =
    typeof options.setIntervalFn === 'function' ? options.setIntervalFn : globalThis.setInterval;
  const clearIntervalFn =
    typeof options.clearIntervalFn === 'function' ? options.clearIntervalFn : globalThis.clearInterval;
  const tickIntervalMs =
    typeof options.tickIntervalMs === 'number' && options.tickIntervalMs > 0
      ? options.tickIntervalMs
      : 250;

  let timerId = null;
  let announcementSeq = 0;
  let destroyed = false;
  const listeners = new Set();

  let state = {
    activePanel: APP_PANELS.includes(options.initialPanel) ? options.initialPanel : 'pmr',
    i18n: createI18nState(options.initialLanguage),
    pmr: createPmrState(),
    stopSwap: createStopSwapState(),
    sessionSheet: createSessionSheetState(),
    referencesModuleFilter: 'all',
    audioStatus: audioEngine.getStatus(),
    audioErrorCode: null,
    lastAnnouncement: null,
  };

  function buildStepAnnouncement(pmrState) {
    if (pmrState.status === PMR_STATUSES.COMPLETED) {
      return {
        seq: ++announcementSeq,
        type: 'pmr-completed',
      };
    }
    const step = getActivePmrStep(pmrState);
    if (!step) {
      return null;
    }
    return {
      seq: ++announcementSeq,
      type: 'pmr-step',
      stepId: step.id,
      phase: step.phase,
      muscleGroupKey: step.muscleGroupKey,
      cycle: step.cycle,
      stepNumber: pmrState.activeStepIndex + 1,
      totalSteps: pmrState.steps.length,
    };
  }

  function getSnapshot() {
    return Object.freeze({
      ...state,
      audioStatus: audioEngine.getStatus(),
    });
  }

  function emit() {
    if (destroyed) {
      return;
    }
    const snapshot = getSnapshot();
    for (const listener of [...listeners]) {
      listener(snapshot);
    }
  }

  function stopTimer() {
    if (timerId !== null && typeof clearIntervalFn === 'function') {
      clearIntervalFn(timerId);
    }
    timerId = null;
  }

  function startTimer() {
    if (timerId !== null || destroyed || typeof setIntervalFn !== 'function') {
      return;
    }
    timerId = setIntervalFn(() => {
      tickPmr(tickIntervalMs);
    }, tickIntervalMs);
  }

  function playCueIfEnabled(cueType) {
    const status = audioEngine.getStatus();
    if (!status.enabled) {
      return;
    }
    const res = audioEngine.playCue(cueType);
    if (!res.played && res.errorCode) {
      state = {
        ...state,
        audioErrorCode: res.errorCode,
        audioStatus: res.status,
      };
    }
  }

  function pausePmrForInterruption() {
    stopTimer();
    audioEngine.stop();
    if (state.pmr.status === PMR_STATUSES.RUNNING) {
      state = {
        ...state,
        pmr: pause(state.pmr),
        audioStatus: audioEngine.getStatus(),
      };
    } else {
      state = {
        ...state,
        audioStatus: audioEngine.getStatus(),
      };
    }
  }

  function subscribe(listener) {
    if (typeof listener !== 'function') {
      return () => {};
    }
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  }

  function setActivePanel(panelId) {
    if (!APP_PANELS.includes(panelId) || panelId === state.activePanel) {
      return getSnapshot();
    }
    if (state.activePanel === 'pmr' && panelId !== 'pmr') {
      pausePmrForInterruption();
    }
    state = {
      ...state,
      activePanel: panelId,
    };
    emit();
    return getSnapshot();
  }

  function switchLanguage(language) {
    const nextI18n = setLanguage(state.i18n, language);
    state = {
      ...state,
      i18n: nextI18n,
    };
    emit();
    return getSnapshot();
  }

  function startPmr() {
    const nextPmr = start(state.pmr);
    if (nextPmr.lastValidationError) {
      state = { ...state, pmr: nextPmr };
      emit();
      return getSnapshot();
    }
    state = {
      ...state,
      pmr: nextPmr,
      lastAnnouncement: buildStepAnnouncement(nextPmr),
    };
    const active = getActivePmrStep(nextPmr);
    if (active) {
      playCueIfEnabled(active.phase);
    }
    startTimer();
    emit();
    return getSnapshot();
  }

  function pausePmr() {
    stopTimer();
    audioEngine.stop();
    const nextPmr = pause(state.pmr);
    state = {
      ...state,
      pmr: nextPmr,
      audioStatus: audioEngine.getStatus(),
      lastAnnouncement: nextPmr.lastValidationError
        ? state.lastAnnouncement
        : { seq: ++announcementSeq, type: 'pmr-status', status: nextPmr.status },
    };
    emit();
    return getSnapshot();
  }

  function resumePmr() {
    const nextPmr = resume(state.pmr);
    if (nextPmr.lastValidationError) {
      state = { ...state, pmr: nextPmr };
      emit();
      return getSnapshot();
    }
    state = {
      ...state,
      pmr: nextPmr,
      lastAnnouncement: { seq: ++announcementSeq, type: 'pmr-status', status: nextPmr.status },
    };
    const active = getActivePmrStep(nextPmr);
    if (active) {
      playCueIfEnabled(active.phase);
    }
    startTimer();
    emit();
    return getSnapshot();
  }

  function advancePmr(actionFn) {
    const nextPmr = actionFn(state.pmr);
    if (nextPmr.lastValidationError) {
      state = { ...state, pmr: nextPmr };
      emit();
      return getSnapshot();
    }
    if (nextPmr.status === PMR_STATUSES.COMPLETED) {
      stopTimer();
      playCueIfEnabled('complete');
    } else if (nextPmr.status === PMR_STATUSES.RUNNING) {
      const active = getActivePmrStep(nextPmr);
      if (active) {
        playCueIfEnabled(active.phase);
      }
    }
    state = {
      ...state,
      pmr: nextPmr,
      audioStatus: audioEngine.getStatus(),
      lastAnnouncement: buildStepAnnouncement(nextPmr),
    };
    emit();
    return getSnapshot();
  }

  function nextPmrStep() {
    return advancePmr(nextStep);
  }

  function skipPmrStep() {
    return advancePmr(skipStep);
  }

  function resetPmr() {
    stopTimer();
    audioEngine.stop();
    const nextPmr = reset(state.pmr);
    state = {
      ...state,
      pmr: nextPmr,
      audioStatus: audioEngine.getStatus(),
      lastAnnouncement: { seq: ++announcementSeq, type: 'pmr-status', status: nextPmr.status },
    };
    emit();
    return getSnapshot();
  }

  function switchPmrMode(mode) {
    stopTimer();
    audioEngine.stop();
    const nextPmr = switchMode(state.pmr, mode);
    state = {
      ...state,
      pmr: nextPmr,
      audioStatus: audioEngine.getStatus(),
      lastAnnouncement: nextPmr.lastValidationError
        ? state.lastAnnouncement
        : { seq: ++announcementSeq, type: 'pmr-mode', mode: nextPmr.mode },
    };
    emit();
    return getSnapshot();
  }

  function tickPmr(deltaMs) {
    const prevPmr = state.pmr;
    const nextPmr = tick(prevPmr, deltaMs);
    const stepChanged = nextPmr.activeStepIndex !== prevPmr.activeStepIndex;
    const justCompleted =
      nextPmr.status === PMR_STATUSES.COMPLETED && prevPmr.status !== PMR_STATUSES.COMPLETED;

    let nextAnnouncement = state.lastAnnouncement;
    if (justCompleted) {
      stopTimer();
      playCueIfEnabled('complete');
      nextAnnouncement = buildStepAnnouncement(nextPmr);
    } else if (stepChanged) {
      const active = getActivePmrStep(nextPmr);
      if (active) {
        playCueIfEnabled(active.phase);
      }
      nextAnnouncement = buildStepAnnouncement(nextPmr);
    }

    state = {
      ...state,
      pmr: nextPmr,
      audioStatus: audioEngine.getStatus(),
      lastAnnouncement: nextAnnouncement,
    };
    emit();
    return getSnapshot();
  }

  async function toggleAudioCue() {
    const current = audioEngine.getStatus();
    if (current.enabled) {
      const res = audioEngine.disable();
      state = {
        ...state,
        audioStatus: res.status,
        audioErrorCode: res.errorCode,
      };
      emit();
      return res;
    }

    const res = await audioEngine.enable();
    state = {
      ...state,
      audioStatus: res.status,
      audioErrorCode: res.ok ? null : res.errorCode,
    };
    if (res.ok && state.pmr.status === PMR_STATUSES.RUNNING) {
      const active = getActivePmrStep(state.pmr);
      if (active) {
        playCueIfEnabled(active.phase);
      }
    }
    emit();
    return res;
  }

  function applyPmrTechniqueToSession() {
    pausePmrForInterruption();
    let nextSession = setSelectedTechnique(state.sessionSheet, state.pmr.mode);
    nextSession = setSessionActivePhase(nextSession, 'performance');
    state = {
      ...state,
      activePanel: 'session-sheet',
      sessionSheet: nextSession,
      lastAnnouncement: {
        seq: ++announcementSeq,
        type: 'technique-synced',
        mode: state.pmr.mode,
      },
    };
    emit();
    return getSnapshot();
  }

  function clearSessionTechnique() {
    state = {
      ...state,
      sessionSheet: setSelectedTechnique(state.sessionSheet, null),
    };
    emit();
    return getSnapshot();
  }

  function filterStopSwapCategory(category) {
    state = {
      ...state,
      stopSwap: filterByCategory(state.stopSwap, category),
    };
    emit();
    return getSnapshot();
  }

  function nextStopSwapCard() {
    state = { ...state, stopSwap: nextCard(state.stopSwap) };
    emit();
    return getSnapshot();
  }

  function prevStopSwapCard() {
    state = { ...state, stopSwap: prevCard(state.stopSwap) };
    emit();
    return getSnapshot();
  }

  function selectStopSwapCard(cardId) {
    state = { ...state, stopSwap: selectCardById(state.stopSwap, cardId) };
    emit();
    return getSnapshot();
  }

  function setStopSwapStage(stage) {
    state = { ...state, stopSwap: setStage(state.stopSwap, stage) };
    emit();
    return getSnapshot();
  }

  function nextStopSwapStage() {
    state = { ...state, stopSwap: nextStage(state.stopSwap) };
    emit();
    return getSnapshot();
  }

  function prevStopSwapStage() {
    state = { ...state, stopSwap: prevStage(state.stopSwap) };
    emit();
    return getSnapshot();
  }

  function toggleStopSwapCard(cardId) {
    const nextDeck = toggleSelectedCard(state.stopSwap, cardId);
    const nextSession = nextDeck.lastValidationError
      ? state.sessionSheet
      : setSelectedCards(state.sessionSheet, [...nextDeck.selectedCardIds]);
    state = {
      ...state,
      stopSwap: nextDeck,
      sessionSheet: nextSession,
    };
    emit();
    return getSnapshot();
  }

  function removeSessionCard(cardId) {
    if (state.stopSwap.selectedCardIds.includes(cardId)) {
      return toggleStopSwapCard(cardId);
    }
    const remaining = state.sessionSheet.performance.selectedCardIds.filter((id) => id !== cardId);
    state = {
      ...state,
      sessionSheet: setSelectedCards(state.sessionSheet, remaining),
    };
    emit();
    return getSnapshot();
  }

  function updateSessionForethoughtField(field, value) {
    state = {
      ...state,
      sessionSheet: updateForethought(state.sessionSheet, { [field]: value }),
    };
    emit();
    return getSnapshot();
  }

  function updateSessionPerformanceField(field, value) {
    state = {
      ...state,
      sessionSheet: updatePerformance(state.sessionSheet, { [field]: value }),
    };
    emit();
    return getSnapshot();
  }

  function updateSessionSelfReflectionField(field, value) {
    state = {
      ...state,
      sessionSheet: updateSelfReflection(state.sessionSheet, { [field]: value }),
    };
    emit();
    return getSnapshot();
  }

  function resetAllSessionSheet() {
    const clearedSession = resetSessionSheet();
    // Sinkronkan juga pilihan kartu di Stop & Swap agar tidak bertentangan
    let clearedStopSwap = state.stopSwap;
    for (const id of [...state.stopSwap.selectedCardIds]) {
      clearedStopSwap = toggleSelectedCard(clearedStopSwap, id);
    }
    state = {
      ...state,
      stopSwap: clearedStopSwap,
      sessionSheet: clearedSession,
    };
    emit();
    return getSnapshot();
  }

  function setReferencesModuleFilter(moduleId) {
    const valid = ['all', 'pmr', 'stop-swap', 'session-sheet'];
    if (!valid.includes(moduleId)) {
      return getSnapshot();
    }
    state = {
      ...state,
      referencesModuleFilter: moduleId,
    };
    emit();
    return getSnapshot();
  }

  function handleVisibilityHidden() {
    if (state.pmr.status === PMR_STATUSES.RUNNING) {
      pausePmrForInterruption();
      emit();
    } else {
      audioEngine.stop();
    }
  }

  function formatAnnouncement(snapshot) {
    const ann = snapshot.lastAnnouncement;
    if (!ann) {
      return '';
    }
    if (ann.type === 'pmr-completed') {
      return translate(snapshot.i18n, 'ui.pmr.completedMessage');
    }
    if (ann.type === 'technique-synced') {
      const modeName = translate(snapshot.i18n, `pmr.modes.${ann.mode}`);
      return translate(snapshot.i18n, 'ui.pmr.techniqueSyncedAnnouncement', { mode: modeName });
    }
    if (ann.type === 'pmr-mode') {
      return translate(snapshot.i18n, `pmr.modes.${ann.mode}`);
    }
    if (ann.type === 'pmr-status') {
      return translate(snapshot.i18n, `pmr.statuses.${ann.status}`);
    }
    if (ann.type === 'pmr-step') {
      const phaseLabel = translate(snapshot.i18n, `pmr.phases.${ann.phase}`);
      const detail = ann.muscleGroupKey
        ? translate(snapshot.i18n, `pmr.muscleGroups.${ann.muscleGroupKey}.name`)
        : translate(snapshot.i18n, 'ui.pmr.breathingCycleLabel', { cycle: ann.cycle });
      const counter = translate(snapshot.i18n, 'ui.pmr.stepCounter', {
        current: ann.stepNumber,
        total: ann.totalSteps,
      });
      return `${counter}. ${detail}: ${phaseLabel}`;
    }
    return '';
  }

  async function destroy() {
    destroyed = true;
    stopTimer();
    listeners.clear();
    await audioEngine.cleanup();
  }

  return Object.freeze({
    getState: getSnapshot,
    subscribe,
    setActivePanel,
    switchLanguage,
    startPmr,
    pausePmr,
    resumePmr,
    nextPmrStep,
    skipPmrStep,
    resetPmr,
    switchPmrMode,
    tickPmr,
    toggleAudioCue,
    applyPmrTechniqueToSession,
    clearSessionTechnique,
    filterStopSwapCategory,
    nextStopSwapCard,
    prevStopSwapCard,
    selectStopSwapCard,
    setStopSwapStage,
    nextStopSwapStage,
    prevStopSwapStage,
    toggleStopSwapCard,
    removeSessionCard,
    updateSessionForethoughtField,
    updateSessionPerformanceField,
    updateSessionSelfReflectionField,
    resetAllSessionSheet,
    setReferencesModuleFilter,
    handleVisibilityHidden,
    formatAnnouncement,
    hasActiveTimer: () => timerId !== null,
    destroy,
  });
}
