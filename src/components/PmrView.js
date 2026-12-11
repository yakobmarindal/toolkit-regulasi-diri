/**
 * Komponen antarmuka Modul 1 — Pemandu Relaksasi Otot Progresif (PMR) & Ritme Napas.
 * Menggunakan state machine pmrEngine dan adapter lokal audioEngine dari Fase 2.
 */

import { translate } from '../i18n/i18n.js';
import {
  getActivePmrStep,
  getPmrProgress,
  PMR_STATUSES,
  SUPPORTED_PMR_MODES,
} from '../logic/pmrEngine.js';

/**
 * Memformat milidetik menjadi string mm:ss secara deterministik.
 *
 * @param {number} ms
 * @returns {string}
 */
export function formatDurationClock(ms) {
  const safeMs = typeof ms === 'number' && Number.isFinite(ms) && ms > 0 ? ms : 0;
  const totalSeconds = Math.ceil(safeMs / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

/**
 * Membangun view model murni untuk tampilan Modul 1 agar mudah diaudit di unit test.
 *
 * @param {ReturnType<import('../logic/pmrEngine.js').createPmrState>} pmrState
 * @param {ReturnType<import('../i18n/i18n.js').createI18nState>} i18nState
 * @param {{ enabled: boolean, supported: boolean }} audioStatus
 * @param {string | null} [audioErrorCode=null]
 */
export function buildPmrViewModel(pmrState, i18nState, audioStatus, audioErrorCode = null) {
  const activeStep = getActivePmrStep(pmrState);
  const progress = getPmrProgress(pmrState);
  const isCompleted = pmrState.status === PMR_STATUSES.COMPLETED;

  let stepHeading = '';
  let stepInstruction = '';
  let phaseLabel = '';

  if (isCompleted) {
    stepHeading = translate(i18nState, 'pmr.statuses.completed');
    stepInstruction = translate(i18nState, 'ui.pmr.completedMessage');
    phaseLabel = translate(i18nState, 'pmr.statuses.completed');
  } else if (activeStep) {
    phaseLabel = translate(i18nState, `pmr.phases.${activeStep.phase}`);
    if (activeStep.kind === 'pmr' && activeStep.muscleGroupKey) {
      stepHeading = translate(i18nState, `pmr.muscleGroups.${activeStep.muscleGroupKey}.name`);
      stepInstruction = translate(
        i18nState,
        activeStep.phase === 'tense'
          ? `pmr.muscleGroups.${activeStep.muscleGroupKey}.tenseInstruction`
          : `pmr.muscleGroups.${activeStep.muscleGroupKey}.releaseInstruction`,
      );
    } else {
      stepHeading = translate(i18nState, 'ui.pmr.breathingCycleLabel', {
        cycle: activeStep.cycle || 1,
      });
      stepInstruction = translate(i18nState, `pmr.breathingSteps.${activeStep.phase}.instruction`);
    }
  }

  let audioLabel = translate(i18nState, 'ui.pmr.audioStatusOff');
  if (!audioStatus.supported) {
    audioLabel = translate(i18nState, 'ui.pmr.audioUnsupported');
  } else if (audioErrorCode) {
    audioLabel = `${translate(i18nState, 'ui.pmr.audioErrorPrefix')} (${audioErrorCode})`;
  } else if (audioStatus.enabled) {
    audioLabel = translate(i18nState, 'ui.pmr.audioStatusOn');
  }

  const currentStepNumber = isCompleted
    ? progress.totalSteps
    : Math.min(progress.totalSteps, pmrState.activeStepIndex + 1);

  return Object.freeze({
    mode: pmrState.mode,
    modeLabel: translate(i18nState, `pmr.modes.${pmrState.mode}`),
    status: pmrState.status,
    statusLabel: translate(i18nState, `pmr.statuses.${pmrState.status}`),
    phase: isCompleted ? 'completed' : activeStep ? activeStep.phase : 'idle',
    phaseLabel,
    stepHeading,
    stepInstruction,
    stepCounterText: translate(i18nState, 'ui.pmr.stepCounter', {
      current: currentStepNumber,
      total: progress.totalSteps,
    }),
    progressPercent: Math.round(progress.progressRatio * 100),
    stepRemainingFormatted: formatDurationClock(progress.stepRemainingMs),
    totalElapsedFormatted: formatDurationClock(pmrState.totalElapsedMs),
    audioEnabled: Boolean(audioStatus.enabled),
    audioSupported: Boolean(audioStatus.supported),
    audioLabel,
  });
}

/**
 * Memasang panel antarmuka Modul 1 (PMR & Ritme Napas).
 *
 * @param {HTMLElement} panelEl
 * @param {ReturnType<import('../logic/appController.js').createAppController>} controller
 */
export function mountPmrView(panelEl, controller) {
  const doc = panelEl.ownerDocument;
  panelEl.replaceChildren();

  const card = doc.createElement('section');
  card.className = 'module-card';
  card.setAttribute('aria-labelledby', 'pmr-heading');

  const headerRow = doc.createElement('div');
  headerRow.className = 'module-card__header';

  const titleGroup = doc.createElement('div');
  const headingEl = doc.createElement('h2');
  headingEl.id = 'pmr-heading';
  const descEl = doc.createElement('p');
  descEl.className = 'module-card__desc';
  titleGroup.appendChild(headingEl);
  titleGroup.appendChild(descEl);

  const audioBtn = doc.createElement('button');
  audioBtn.type = 'button';
  audioBtn.id = 'pmr-audio-toggle';
  audioBtn.className = 'btn btn--secondary audio-toggle';

  headerRow.appendChild(titleGroup);
  headerRow.appendChild(audioBtn);

  const audioNoteEl = doc.createElement('p');
  audioNoteEl.className = 'helper-note';

  const modeGroup = doc.createElement('div');
  modeGroup.className = 'chip-group';
  modeGroup.setAttribute('role', 'group');

  const modeButtons = new Map();
  for (const mode of SUPPORTED_PMR_MODES) {
    const btn = doc.createElement('button');
    btn.type = 'button';
    btn.id = `pmr-mode-${mode}`;
    btn.className = 'chip-btn';
    btn.dataset.mode = mode;
    modeGroup.appendChild(btn);
    modeButtons.set(mode, btn);
  }

  const stageBox = doc.createElement('div');
  stageBox.className = 'pmr-stage';

  const stageMeta = doc.createElement('div');
  stageMeta.className = 'pmr-stage__meta';

  const statusBadge = doc.createElement('span');
  statusBadge.id = 'pmr-status-badge';
  statusBadge.className = 'status-badge';

  const counterEl = doc.createElement('span');
  counterEl.id = 'pmr-step-counter';
  counterEl.className = 'pmr-stage__counter';

  stageMeta.appendChild(statusBadge);
  stageMeta.appendChild(counterEl);

  const phaseTitleEl = doc.createElement('h3');
  phaseTitleEl.id = 'pmr-step-heading';
  phaseTitleEl.className = 'pmr-stage__heading';

  const phasePillEl = doc.createElement('p');
  phasePillEl.id = 'pmr-phase-label';
  phasePillEl.className = 'pmr-stage__phase';

  const instructionEl = doc.createElement('p');
  instructionEl.id = 'pmr-step-instruction';
  instructionEl.className = 'pmr-stage__instruction';

  const progressBar = doc.createElement('div');
  progressBar.className = 'progress-track';
  progressBar.setAttribute('role', 'progressbar');
  progressBar.setAttribute('aria-valuemin', '0');
  progressBar.setAttribute('aria-valuemax', '100');

  const progressFill = doc.createElement('div');
  progressFill.className = 'progress-track__fill';
  progressBar.appendChild(progressFill);

  const timersRow = doc.createElement('div');
  timersRow.className = 'pmr-timers';

  const remainingBox = doc.createElement('div');
  remainingBox.className = 'pmr-timer-item';
  const remainingLabel = doc.createElement('span');
  remainingLabel.className = 'pmr-timer-item__label';
  const remainingVal = doc.createElement('strong');
  remainingVal.id = 'pmr-remaining-clock';
  remainingBox.appendChild(remainingLabel);
  remainingBox.appendChild(remainingVal);

  const elapsedBox = doc.createElement('div');
  elapsedBox.className = 'pmr-timer-item';
  const elapsedLabel = doc.createElement('span');
  elapsedLabel.className = 'pmr-timer-item__label';
  const elapsedVal = doc.createElement('strong');
  elapsedVal.id = 'pmr-elapsed-clock';
  elapsedBox.appendChild(elapsedLabel);
  elapsedBox.appendChild(elapsedVal);

  timersRow.appendChild(remainingBox);
  timersRow.appendChild(elapsedBox);

  stageBox.appendChild(stageMeta);
  stageBox.appendChild(phaseTitleEl);
  stageBox.appendChild(phasePillEl);
  stageBox.appendChild(instructionEl);
  stageBox.appendChild(progressBar);
  stageBox.appendChild(timersRow);

  const liveRegion = doc.createElement('div');
  liveRegion.id = 'pmr-live-region';
  liveRegion.className = 'sr-only';
  liveRegion.setAttribute('aria-live', 'polite');
  liveRegion.setAttribute('aria-atomic', 'true');

  const controlsGroup = doc.createElement('div');
  controlsGroup.className = 'controls-row';
  controlsGroup.setAttribute('role', 'group');

  const startBtn = doc.createElement('button');
  startBtn.type = 'button';
  startBtn.id = 'pmr-start-btn';
  startBtn.className = 'btn btn--primary';

  const pauseBtn = doc.createElement('button');
  pauseBtn.type = 'button';
  pauseBtn.id = 'pmr-pause-btn';
  pauseBtn.className = 'btn btn--secondary';

  const resumeBtn = doc.createElement('button');
  resumeBtn.type = 'button';
  resumeBtn.id = 'pmr-resume-btn';
  resumeBtn.className = 'btn btn--primary';

  const nextBtn = doc.createElement('button');
  nextBtn.type = 'button';
  nextBtn.id = 'pmr-next-btn';
  nextBtn.className = 'btn btn--secondary';

  const skipBtn = doc.createElement('button');
  skipBtn.type = 'button';
  skipBtn.id = 'pmr-skip-btn';
  skipBtn.className = 'btn btn--secondary';

  const resetBtn = doc.createElement('button');
  resetBtn.type = 'button';
  resetBtn.id = 'pmr-reset-btn';
  resetBtn.className = 'btn btn--ghost';

  controlsGroup.appendChild(startBtn);
  controlsGroup.appendChild(pauseBtn);
  controlsGroup.appendChild(resumeBtn);
  controlsGroup.appendChild(nextBtn);
  controlsGroup.appendChild(skipBtn);
  controlsGroup.appendChild(resetBtn);

  const syncRow = doc.createElement('div');
  syncRow.className = 'module-actions-footer';
  const useInSessionBtn = doc.createElement('button');
  useInSessionBtn.type = 'button';
  useInSessionBtn.id = 'pmr-use-in-session';
  useInSessionBtn.className = 'btn btn--accent-outline';
  syncRow.appendChild(useInSessionBtn);

  const safetyNotice = doc.createElement('aside');
  safetyNotice.className = 'ethics-notice';
  const safetyHeading = doc.createElement('h3');
  const safetyBody = doc.createElement('p');
  const paramNote = doc.createElement('p');
  const voluntaryNote = doc.createElement('p');
  safetyNotice.appendChild(safetyHeading);
  safetyNotice.appendChild(safetyBody);
  safetyNotice.appendChild(paramNote);
  safetyNotice.appendChild(voluntaryNote);

  card.appendChild(headerRow);
  card.appendChild(audioNoteEl);
  card.appendChild(modeGroup);
  card.appendChild(stageBox);
  card.appendChild(liveRegion);
  card.appendChild(controlsGroup);
  card.appendChild(syncRow);
  card.appendChild(safetyNotice);

  panelEl.appendChild(card);

  let lastAnnouncementSeq = 0;

  function onModeClick(event) {
    const mode = event.currentTarget && event.currentTarget.dataset
      ? event.currentTarget.dataset.mode
      : null;
    if (mode) {
      controller.switchPmrMode(mode);
    }
  }

  function onAudioToggle() {
    controller.toggleAudioCue();
  }
  function onStart() {
    controller.startPmr();
  }
  function onPause() {
    controller.pausePmr();
  }
  function onResume() {
    controller.resumePmr();
  }
  function onNext() {
    controller.nextPmrStep();
  }
  function onSkip() {
    controller.skipPmrStep();
  }
  function onReset() {
    controller.resetPmr();
  }
  function onUseInSession() {
    controller.applyPmrTechniqueToSession();
  }

  for (const btn of modeButtons.values()) {
    btn.addEventListener('click', onModeClick);
  }
  audioBtn.addEventListener('click', onAudioToggle);
  startBtn.addEventListener('click', onStart);
  pauseBtn.addEventListener('click', onPause);
  resumeBtn.addEventListener('click', onResume);
  nextBtn.addEventListener('click', onNext);
  skipBtn.addEventListener('click', onSkip);
  resetBtn.addEventListener('click', onReset);
  useInSessionBtn.addEventListener('click', onUseInSession);

  function update(snapshot) {
    const vm = buildPmrViewModel(
      snapshot.pmr,
      snapshot.i18n,
      snapshot.audioStatus,
      snapshot.audioErrorCode,
    );

    headingEl.textContent = translate(snapshot.i18n, 'modules.pmr.label');
    descEl.textContent = translate(snapshot.i18n, 'modules.pmr.description');

    audioBtn.textContent = `${translate(snapshot.i18n, 'ui.pmr.audioToggleLabel')}: ${vm.audioLabel}`;
    audioBtn.setAttribute('aria-pressed', vm.audioEnabled ? 'true' : 'false');
    audioBtn.classList.toggle('is-active', vm.audioEnabled);
    audioNoteEl.textContent = translate(snapshot.i18n, 'pmr.audio.safetyNote');

    modeGroup.setAttribute('aria-label', translate(snapshot.i18n, 'ui.pmr.modeGroupLabel'));
    for (const [mode, btn] of modeButtons.entries()) {
      const isSelected = vm.mode === mode;
      btn.textContent = translate(snapshot.i18n, `pmr.modes.${mode}`);
      btn.setAttribute('aria-pressed', isSelected ? 'true' : 'false');
      btn.classList.toggle('is-active', isSelected);
    }

    stageBox.dataset.phase = vm.phase;
    statusBadge.textContent = vm.statusLabel;
    counterEl.textContent = vm.stepCounterText;
    phaseTitleEl.textContent = vm.stepHeading;
    phasePillEl.textContent = `${translate(snapshot.i18n, 'ui.pmr.phaseLabel')}: ${vm.phaseLabel}`;
    instructionEl.textContent = vm.stepInstruction;

    progressBar.setAttribute('aria-valuenow', String(vm.progressPercent));
    progressBar.setAttribute('aria-label', vm.stepCounterText);
    progressFill.style.width = `${vm.progressPercent}%`;

    remainingLabel.textContent = translate(snapshot.i18n, 'ui.pmr.stepRemainingLabel');
    remainingVal.textContent = vm.stepRemainingFormatted;
    elapsedLabel.textContent = translate(snapshot.i18n, 'ui.pmr.totalElapsedLabel');
    elapsedVal.textContent = vm.totalElapsedFormatted;

    controlsGroup.setAttribute('aria-label', translate(snapshot.i18n, 'ui.pmr.controlsLabel'));
    startBtn.textContent = translate(snapshot.i18n, 'ui.pmr.startBtn');
    pauseBtn.textContent = translate(snapshot.i18n, 'ui.pmr.pauseBtn');
    resumeBtn.textContent = translate(snapshot.i18n, 'ui.pmr.resumeBtn');
    nextBtn.textContent = translate(snapshot.i18n, 'ui.pmr.nextBtn');
    skipBtn.textContent = translate(snapshot.i18n, 'ui.pmr.skipBtn');
    resetBtn.textContent = translate(snapshot.i18n, 'ui.pmr.resetBtn');

    startBtn.disabled = vm.status !== PMR_STATUSES.IDLE;
    pauseBtn.disabled = vm.status !== PMR_STATUSES.RUNNING;
    resumeBtn.disabled = vm.status !== PMR_STATUSES.PAUSED;
    nextBtn.disabled =
      vm.status !== PMR_STATUSES.RUNNING && vm.status !== PMR_STATUSES.PAUSED;
    skipBtn.disabled =
      vm.status !== PMR_STATUSES.RUNNING && vm.status !== PMR_STATUSES.PAUSED;
    resetBtn.disabled = vm.status === PMR_STATUSES.IDLE;

    useInSessionBtn.textContent = translate(snapshot.i18n, 'ui.pmr.useInSessionBtn');

    safetyHeading.textContent = translate(snapshot.i18n, 'ui.pmr.safetyHeading');
    safetyBody.textContent = translate(snapshot.i18n, 'ethics.physicalSafety');
    paramNote.textContent = translate(snapshot.i18n, 'pmr.designParameterNote');
    voluntaryNote.textContent = `${translate(snapshot.i18n, 'ui.pmr.voluntaryNote')} ${translate(
      snapshot.i18n,
      'ethics.disclaimer',
    )}`;

    if (snapshot.lastAnnouncement && snapshot.lastAnnouncement.seq !== lastAnnouncementSeq) {
      lastAnnouncementSeq = snapshot.lastAnnouncement.seq;
      liveRegion.textContent = controller.formatAnnouncement(snapshot);
    }
  }

  update(controller.getState());

  function destroy() {
    for (const btn of modeButtons.values()) {
      btn.removeEventListener('click', onModeClick);
    }
    audioBtn.removeEventListener('click', onAudioToggle);
    startBtn.removeEventListener('click', onStart);
    pauseBtn.removeEventListener('click', onPause);
    resumeBtn.removeEventListener('click', onResume);
    nextBtn.removeEventListener('click', onNext);
    skipBtn.removeEventListener('click', onSkip);
    resetBtn.removeEventListener('click', onReset);
    useInSessionBtn.removeEventListener('click', onUseInSession);
  }

  return Object.freeze({ update, destroy });
}
