/**
 * Komponen antarmuka Modul 3 — Lembar Sesi Regulasi Diri Tiga Fase & Cetak PDF A4.
 *
 * Ketentuan:
 * - Seluruh isian pengguna dirender aman melalui textContent / textarea.value (tanpa innerHTML).
 * - Elemen textarea dibuat satu kali saat mount sehingga mengetik atau ganti bahasa ID | EN
 *   tidak pernah menghapus ketikan atau memutus fokus.
 * - Menggunakan buildPrintSummary() dari sessionSheet.js dan selectRelevantPrintReferences().
 */

import { formatApa7Citation } from '../data/references.js';
import { STOP_SWAP_CARDS } from '../data/stopSwapCards.js';
import { translate } from '../i18n/i18n.js';
import { selectRelevantPrintReferences } from '../logic/appController.js';
import {
  buildPrintSummary,
  MAX_SESSION_FIELD_LENGTH,
} from '../logic/sessionSheet.js';

const FORETHOUGHT_FIELDS = Object.freeze(['target', 'context', 'preparation', 'strategy']);
const PERFORMANCE_TEXT_FIELDS = Object.freeze(['selfMonitoring', 'activityResponse']);
const SELF_REFLECTION_FIELDS = Object.freeze([
  'reflectionNotes',
  'whatWentWell',
  'toImprove',
  'nextActionPlan',
]);

/**
 * Merender dokumen cetak A4 bersih ke dalam container khusus `#print-sheet-container`.
 * Menggunakan buildPrintSummary() dan referensi APA 7 relevan melalui textContent aman.
 *
 * @param {HTMLElement} containerEl
 * @param {ReturnType<import('../logic/sessionSheet.js').createSessionSheetState>} sessionState
 * @param {ReturnType<import('../i18n/i18n.js').createI18nState>} i18nState
 */
export function renderPrintSheetInto(containerEl, sessionState, i18nState) {
  if (!containerEl) {
    return;
  }
  const doc = containerEl.ownerDocument;
  const summary = buildPrintSummary(sessionState, i18nState);
  const refs = selectRelevantPrintReferences(sessionState);

  containerEl.replaceChildren();

  const header = doc.createElement('header');
  header.className = 'print-sheet__header';

  const titleEl = doc.createElement('h1');
  titleEl.className = 'print-sheet__title';
  titleEl.textContent = summary.title;

  const productEl = doc.createElement('p');
  productEl.className = 'print-sheet__product';
  productEl.textContent = summary.productName;

  const disclaimerEl = doc.createElement('p');
  disclaimerEl.className = 'print-sheet__disclaimer';
  disclaimerEl.textContent = summary.disclaimer;

  header.appendChild(titleEl);
  header.appendChild(productEl);
  header.appendChild(disclaimerEl);
  containerEl.appendChild(header);

  for (const section of summary.sections) {
    const secEl = doc.createElement('section');
    secEl.className = 'print-sheet__section';

    const secHeading = doc.createElement('h2');
    secHeading.className = 'print-sheet__section-title';
    secHeading.textContent = section.title;
    secEl.appendChild(secHeading);

    const gridEl = doc.createElement('div');
    gridEl.className = 'print-sheet__entries';

    for (const entry of section.entries) {
      const itemEl = doc.createElement('div');
      itemEl.className = 'print-sheet__entry';

      const labelEl = doc.createElement('div');
      labelEl.className = 'print-sheet__entry-label';
      labelEl.textContent = entry.label;

      const valueEl = doc.createElement('div');
      valueEl.className = entry.isEmpty
        ? 'print-sheet__entry-value is-empty'
        : 'print-sheet__entry-value';
      valueEl.textContent = entry.value;

      itemEl.appendChild(labelEl);
      itemEl.appendChild(valueEl);
      gridEl.appendChild(itemEl);
    }

    secEl.appendChild(gridEl);
    containerEl.appendChild(secEl);
  }

  const refSection = doc.createElement('section');
  refSection.className = 'print-sheet__references';

  const refHeading = doc.createElement('h2');
  refHeading.className = 'print-sheet__section-title';
  refHeading.textContent = translate(i18nState, 'ui.sessionSheet.printReferencesHeading');
  refSection.appendChild(refHeading);

  const refList = doc.createElement('ul');
  refList.className = 'print-sheet__ref-list';
  for (const ref of refs) {
    const li = doc.createElement('li');
    li.textContent = formatApa7Citation(ref);
    refList.appendChild(li);
  }
  refSection.appendChild(refList);
  containerEl.appendChild(refSection);

  const footerNoteEl = doc.createElement('p');
  footerNoteEl.className = 'print-sheet__footer';
  footerNoteEl.textContent = summary.footerNote;
  containerEl.appendChild(footerNoteEl);
}

/**
 * Memasang panel Lembar Sesi Tiga Fase dan menyinkronkan area cetak A4.
 *
 * @param {HTMLElement} panelEl
 * @param {HTMLElement | null} printContainerEl
 * @param {ReturnType<import('../logic/appController.js').createAppController>} controller
 * @param {{ printFn?: () => void }} [deps]
 */
export function mountSessionSheetView(panelEl, printContainerEl, controller, deps = {}) {
  const doc = panelEl.ownerDocument;
  const printFn =
    typeof deps.printFn === 'function'
      ? deps.printFn
      : () => {
          if (typeof globalThis.window !== 'undefined' && typeof globalThis.window.print === 'function') {
            globalThis.window.print();
          }
        };

  panelEl.replaceChildren();

  const card = doc.createElement('section');
  card.className = 'module-card';
  card.setAttribute('aria-labelledby', 'session-sheet-heading');

  const headingEl = doc.createElement('h2');
  headingEl.id = 'session-sheet-heading';

  const introEl = doc.createElement('p');
  introEl.className = 'module-card__desc';

  const actionTopBar = doc.createElement('div');
  actionTopBar.className = 'controls-row';

  const printBtn = doc.createElement('button');
  printBtn.type = 'button';
  printBtn.id = 'session-print-btn';
  printBtn.className = 'btn btn--primary';

  const resetBtn = doc.createElement('button');
  resetBtn.type = 'button';
  resetBtn.id = 'session-reset-btn';
  resetBtn.className = 'btn btn--ghost';

  const printHintEl = doc.createElement('p');
  printHintEl.className = 'helper-note';

  actionTopBar.appendChild(printBtn);
  actionTopBar.appendChild(resetBtn);

  card.appendChild(headingEl);
  card.appendChild(introEl);
  card.appendChild(actionTopBar);
  card.appendChild(printHintEl);

  const textareaMap = new Map();
  const fieldListeners = [];

  function createFieldBlock(phaseKey, fieldKey, onInputChange) {
    const wrapper = doc.createElement('div');
    wrapper.className = 'form-field';

    const label = doc.createElement('label');
    const inputId = `session-${phaseKey}-${fieldKey}`;
    label.setAttribute('for', inputId);
    label.className = 'form-field__label';

    const textarea = doc.createElement('textarea');
    textarea.id = inputId;
    textarea.className = 'form-field__textarea';
    textarea.rows = 2;
    textarea.maxLength = MAX_SESSION_FIELD_LENGTH;

    const handler = (event) => {
      onInputChange(fieldKey, event.target.value);
    };
    textarea.addEventListener('input', handler);
    fieldListeners.push({ el: textarea, handler });

    wrapper.appendChild(label);
    wrapper.appendChild(textarea);
    textareaMap.set(`${phaseKey}.${fieldKey}`, { label, textarea });
    return wrapper;
  }

  // Fase 1: Forethought
  const forethoughtSec = doc.createElement('section');
  forethoughtSec.className = 'session-phase-card';
  forethoughtSec.setAttribute('aria-labelledby', 'phase-forethought-heading');
  const forethoughtTitle = doc.createElement('h3');
  forethoughtTitle.id = 'phase-forethought-heading';
  const forethoughtSub = doc.createElement('p');
  forethoughtSub.className = 'helper-note';
  forethoughtSec.appendChild(forethoughtTitle);
  forethoughtSec.appendChild(forethoughtSub);

  const forethoughtGrid = doc.createElement('div');
  forethoughtGrid.className = 'form-grid';
  for (const field of FORETHOUGHT_FIELDS) {
    forethoughtGrid.appendChild(
      createFieldBlock('forethought', field, (f, val) =>
        controller.updateSessionForethoughtField(f, val),
      ),
    );
  }
  forethoughtSec.appendChild(forethoughtGrid);

  // Fase 2: Performance
  const performanceSec = doc.createElement('section');
  performanceSec.className = 'session-phase-card';
  performanceSec.setAttribute('aria-labelledby', 'phase-performance-heading');
  const performanceTitle = doc.createElement('h3');
  performanceTitle.id = 'phase-performance-heading';
  const performanceSub = doc.createElement('p');
  performanceSub.className = 'helper-note';
  performanceSec.appendChild(performanceTitle);
  performanceSec.appendChild(performanceSub);

  const linkedBox = doc.createElement('div');
  linkedBox.className = 'linked-selections';

  // Teknik PMR/napas terpilih
  const techRow = doc.createElement('div');
  techRow.className = 'linked-item';
  const techLabel = doc.createElement('div');
  techLabel.className = 'linked-item__label';
  const techValue = doc.createElement('p');
  techValue.id = 'session-selected-technique';
  techValue.className = 'linked-item__value';
  const techActions = doc.createElement('div');
  techActions.className = 'linked-item__actions';
  const goToPmrBtn = doc.createElement('button');
  goToPmrBtn.type = 'button';
  goToPmrBtn.id = 'session-go-pmr';
  goToPmrBtn.className = 'btn btn--secondary btn--sm';
  const clearTechBtn = doc.createElement('button');
  clearTechBtn.type = 'button';
  clearTechBtn.id = 'session-clear-technique';
  clearTechBtn.className = 'btn btn--ghost btn--sm';
  techActions.appendChild(goToPmrBtn);
  techActions.appendChild(clearTechBtn);
  techRow.appendChild(techLabel);
  techRow.appendChild(techValue);
  techRow.appendChild(techActions);

  // Kartu Stop & Swap terpilih
  const cardsRow = doc.createElement('div');
  cardsRow.className = 'linked-item';
  const cardsLabel = doc.createElement('div');
  cardsLabel.className = 'linked-item__label';
  const cardsEmptyEl = doc.createElement('p');
  cardsEmptyEl.id = 'session-selected-cards-empty';
  cardsEmptyEl.className = 'linked-item__value';
  const cardsListEl = doc.createElement('ul');
  cardsListEl.id = 'session-selected-cards-list';
  cardsListEl.className = 'selected-cards-list';
  const goToStopSwapBtn = doc.createElement('button');
  goToStopSwapBtn.type = 'button';
  goToStopSwapBtn.id = 'session-go-stop-swap';
  goToStopSwapBtn.className = 'btn btn--secondary btn--sm';
  cardsRow.appendChild(cardsLabel);
  cardsRow.appendChild(cardsEmptyEl);
  cardsRow.appendChild(cardsListEl);
  cardsRow.appendChild(goToStopSwapBtn);

  linkedBox.appendChild(techRow);
  linkedBox.appendChild(cardsRow);
  performanceSec.appendChild(linkedBox);

  const performanceGrid = doc.createElement('div');
  performanceGrid.className = 'form-grid';
  for (const field of PERFORMANCE_TEXT_FIELDS) {
    performanceGrid.appendChild(
      createFieldBlock('performance', field, (f, val) =>
        controller.updateSessionPerformanceField(f, val),
      ),
    );
  }
  performanceSec.appendChild(performanceGrid);

  // Fase 3: Self-Reflection
  const reflectionSec = doc.createElement('section');
  reflectionSec.className = 'session-phase-card';
  reflectionSec.setAttribute('aria-labelledby', 'phase-reflection-heading');
  const reflectionTitle = doc.createElement('h3');
  reflectionTitle.id = 'phase-reflection-heading';
  const reflectionSub = doc.createElement('p');
  reflectionSub.className = 'helper-note';
  reflectionSec.appendChild(reflectionTitle);
  reflectionSec.appendChild(reflectionSub);

  const reflectionGrid = doc.createElement('div');
  reflectionGrid.className = 'form-grid';
  for (const field of SELF_REFLECTION_FIELDS) {
    reflectionGrid.appendChild(
      createFieldBlock('selfReflection', field, (f, val) =>
        controller.updateSessionSelfReflectionField(f, val),
      ),
    );
  }
  reflectionSec.appendChild(reflectionGrid);

  // Pratinjau ringkasan siap cetak
  const previewSec = doc.createElement('section');
  previewSec.className = 'session-preview-card';
  previewSec.setAttribute('aria-labelledby', 'session-preview-heading');
  const previewTitle = doc.createElement('h3');
  previewTitle.id = 'session-preview-heading';
  const previewBody = doc.createElement('div');
  previewBody.id = 'session-preview-body';
  previewBody.className = 'session-preview-body';
  previewSec.appendChild(previewTitle);
  previewSec.appendChild(previewBody);

  card.appendChild(forethoughtSec);
  card.appendChild(performanceSec);
  card.appendChild(reflectionSec);
  card.appendChild(previewSec);
  panelEl.appendChild(card);

  function onPrintClick() {
    const snap = controller.getState();
    renderPrintSheetInto(printContainerEl, snap.sessionSheet, snap.i18n);
    printFn();
  }
  function onResetClick() {
    controller.resetAllSessionSheet();
  }
  function onGoPmr() {
    controller.setActivePanel('pmr');
  }
  function onClearTech() {
    controller.clearSessionTechnique();
  }
  function onGoStopSwap() {
    controller.setActivePanel('stop-swap');
  }
  function onRemoveCardClick(event) {
    const btn = event.target.closest('button[data-remove-card]');
    if (btn && btn.dataset.removeCard) {
      controller.removeSessionCard(btn.dataset.removeCard);
    }
  }

  printBtn.addEventListener('click', onPrintClick);
  resetBtn.addEventListener('click', onResetClick);
  goToPmrBtn.addEventListener('click', onGoPmr);
  clearTechBtn.addEventListener('click', onClearTech);
  goToStopSwapBtn.addEventListener('click', onGoStopSwap);
  cardsListEl.addEventListener('click', onRemoveCardClick);

  function update(snapshot) {
    const { sessionSheet, i18n } = snapshot;

    headingEl.textContent = translate(i18n, 'sessionSheet.title');
    introEl.textContent = translate(i18n, 'ui.sessionSheet.intro');
    printBtn.textContent = translate(i18n, 'ui.sessionSheet.printBtn');
    resetBtn.textContent = translate(i18n, 'ui.sessionSheet.resetBtn');
    printHintEl.textContent = translate(i18n, 'ui.sessionSheet.printHint');

    forethoughtTitle.textContent = translate(i18n, 'sessionSheet.phases.forethought.label');
    forethoughtSub.textContent = translate(i18n, 'sessionSheet.phases.forethought.subtitle');

    performanceTitle.textContent = translate(i18n, 'sessionSheet.phases.performance.label');
    performanceSub.textContent = translate(i18n, 'sessionSheet.phases.performance.subtitle');

    reflectionTitle.textContent = translate(i18n, 'sessionSheet.phases.selfReflection.label');
    reflectionSub.textContent = translate(i18n, 'sessionSheet.phases.selfReflection.subtitle');

    for (const field of FORETHOUGHT_FIELDS) {
      const ref = textareaMap.get(`forethought.${field}`);
      ref.label.textContent = translate(i18n, `sessionSheet.phases.forethought.fields.${field}`);
      if (ref.textarea.value !== sessionSheet.forethought[field]) {
        ref.textarea.value = sessionSheet.forethought[field];
      }
    }

    for (const field of PERFORMANCE_TEXT_FIELDS) {
      const ref = textareaMap.get(`performance.${field}`);
      ref.label.textContent = translate(i18n, `sessionSheet.phases.performance.fields.${field}`);
      if (ref.textarea.value !== sessionSheet.performance[field]) {
        ref.textarea.value = sessionSheet.performance[field];
      }
    }

    for (const field of SELF_REFLECTION_FIELDS) {
      const ref = textareaMap.get(`selfReflection.${field}`);
      ref.label.textContent = translate(i18n, `sessionSheet.phases.selfReflection.fields.${field}`);
      if (ref.textarea.value !== sessionSheet.selfReflection[field]) {
        ref.textarea.value = sessionSheet.selfReflection[field];
      }
    }

    techLabel.textContent = translate(i18n, 'ui.sessionSheet.selectedTechniqueLabel');
    const selectedTech = sessionSheet.performance.selectedTechnique;
    techValue.textContent = selectedTech
      ? translate(i18n, `pmr.modes.${selectedTech}`)
      : translate(i18n, 'ui.sessionSheet.printNoTechnique');
    goToPmrBtn.textContent = translate(i18n, 'ui.sessionSheet.goToPmrBtn');
    clearTechBtn.textContent = translate(i18n, 'ui.sessionSheet.clearTechniqueBtn');
    clearTechBtn.disabled = !selectedTech;

    cardsLabel.textContent = translate(i18n, 'ui.sessionSheet.selectedCardsLabel');
    goToStopSwapBtn.textContent = translate(i18n, 'ui.sessionSheet.goToStopSwapBtn');

    const selectedCardIds = sessionSheet.performance.selectedCardIds;
    cardsListEl.replaceChildren();
    if (selectedCardIds.length === 0) {
      cardsEmptyEl.hidden = false;
      cardsEmptyEl.textContent = translate(i18n, 'ui.sessionSheet.printNoCards');
      cardsListEl.hidden = true;
    } else {
      cardsEmptyEl.hidden = true;
      cardsListEl.hidden = false;
      for (const id of selectedCardIds) {
        const cardData = STOP_SWAP_CARDS.find((item) => item.id === id);
        const cardTitle = cardData
          ? (cardData.content[i18n.language] || cardData.content.id).title
          : id;

        const li = doc.createElement('li');
        li.className = 'selected-cards-list__item';

        const textSpan = doc.createElement('span');
        textSpan.textContent = cardTitle;

        const removeBtn = doc.createElement('button');
        removeBtn.type = 'button';
        removeBtn.className = 'btn btn--ghost btn--sm';
        removeBtn.dataset.removeCard = id;
        removeBtn.textContent = translate(i18n, 'ui.sessionSheet.removeCardBtn');
        removeBtn.setAttribute(
          'aria-label',
          `${translate(i18n, 'ui.sessionSheet.removeCardBtn')}: ${cardTitle}`,
        );

        li.appendChild(textSpan);
        li.appendChild(removeBtn);
        cardsListEl.appendChild(li);
      }
    }

    // Pratinjau ringkasan siap cetak aman via DOM nodes & textContent
    previewTitle.textContent = translate(i18n, 'ui.sessionSheet.previewHeading');
    const summary = buildPrintSummary(sessionSheet, i18n);
    previewBody.replaceChildren();
    for (const section of summary.sections) {
      const secDiv = doc.createElement('div');
      secDiv.className = 'preview-section';

      const secH = doc.createElement('h4');
      secH.textContent = section.title;
      secDiv.appendChild(secH);

      const dl = doc.createElement('dl');
      dl.className = 'preview-list';
      for (const entry of section.entries) {
        const dt = doc.createElement('dt');
        dt.textContent = entry.label;
        const dd = doc.createElement('dd');
        dd.className = entry.isEmpty ? 'is-empty' : '';
        dd.textContent = entry.value;
        dl.appendChild(dt);
        dl.appendChild(dd);
      }
      secDiv.appendChild(dl);
      previewBody.appendChild(secDiv);
    }

    // Selalu sinkronkan container cetak A4
    renderPrintSheetInto(printContainerEl, sessionSheet, i18n);
  }

  update(controller.getState());

  function destroy() {
    printBtn.removeEventListener('click', onPrintClick);
    resetBtn.removeEventListener('click', onResetClick);
    goToPmrBtn.removeEventListener('click', onGoPmr);
    clearTechBtn.removeEventListener('click', onClearTech);
    goToStopSwapBtn.removeEventListener('click', onGoStopSwap);
    cardsListEl.removeEventListener('click', onRemoveCardClick);
    for (const item of fieldListeners) {
      item.el.removeEventListener('input', item.handler);
    }
  }

  return Object.freeze({ update, destroy });
}
