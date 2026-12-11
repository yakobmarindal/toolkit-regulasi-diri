/**
 * Komponen antarmuka Modul 2 — Dek Kartu Stop & Swap.
 * Menggunakan fungsi deterministik stopSwap.js dan data stopSwapCards.js dari Fase 2.
 */

import { translate } from '../i18n/i18n.js';
import {
  STOP_SWAP_CATEGORIES,
  STOP_SWAP_STAGES,
  VALID_CARD_CATEGORIES,
} from '../data/stopSwapCards.js';
import { getActiveCard } from '../logic/stopSwap.js';

const FILTER_CATEGORIES = Object.freeze([
  STOP_SWAP_CATEGORIES.ALL,
  ...VALID_CARD_CATEGORIES,
]);

/**
 * Membangun view model murni untuk tampilan dek Stop & Swap.
 *
 * @param {ReturnType<import('../logic/stopSwap.js').createStopSwapState>} stopSwapState
 * @param {ReturnType<import('../i18n/i18n.js').createI18nState>} i18nState
 */
export function buildStopSwapViewModel(stopSwapState, i18nState) {
  const activeCard = getActiveCard(stopSwapState, i18nState.language);
  const total = stopSwapState.filteredCardIds.length;
  const currentPos = total > 0 && stopSwapState.currentIndex >= 0 ? stopSwapState.currentIndex + 1 : 0;

  return Object.freeze({
    activeCategory: stopSwapState.activeCategory,
    activeStage: stopSwapState.activeStage,
    totalCards: total,
    currentPosition: currentPos,
    counterText: translate(i18nState, 'ui.stopSwap.cardCounter', {
      current: currentPos,
      total,
    }),
    activeCard,
    selectedCount: stopSwapState.selectedCardIds.length,
    selectedSummaryText: translate(i18nState, 'ui.stopSwap.selectedSummary', {
      count: stopSwapState.selectedCardIds.length,
    }),
  });
}

/**
 * Memasang panel antarmuka Modul 2 — Dek Kartu Stop & Swap.
 *
 * @param {HTMLElement} panelEl
 * @param {ReturnType<import('../logic/appController.js').createAppController>} controller
 */
export function mountStopSwapView(panelEl, controller) {
  const doc = panelEl.ownerDocument;
  panelEl.replaceChildren();

  const card = doc.createElement('section');
  card.className = 'module-card';
  card.setAttribute('aria-labelledby', 'stop-swap-heading');

  const headingEl = doc.createElement('h2');
  headingEl.id = 'stop-swap-heading';

  const descEl = doc.createElement('p');
  descEl.className = 'module-card__desc';

  const categoryGroup = doc.createElement('div');
  categoryGroup.className = 'chip-group';
  categoryGroup.setAttribute('role', 'group');

  const categoryButtons = new Map();
  for (const cat of FILTER_CATEGORIES) {
    const btn = doc.createElement('button');
    btn.type = 'button';
    btn.id = `stop-swap-cat-${cat}`;
    btn.className = 'chip-btn';
    btn.dataset.category = cat;
    categoryGroup.appendChild(btn);
    categoryButtons.set(cat, btn);
  }

  const deckHeader = doc.createElement('div');
  deckHeader.className = 'deck-header';

  const counterEl = doc.createElement('span');
  counterEl.id = 'stop-swap-counter';
  counterEl.className = 'pmr-stage__counter';

  const deckNav = doc.createElement('div');
  deckNav.className = 'deck-nav-buttons';
  deckNav.setAttribute('role', 'group');

  const prevCardBtn = doc.createElement('button');
  prevCardBtn.type = 'button';
  prevCardBtn.id = 'stop-swap-prev-card';
  prevCardBtn.className = 'btn btn--secondary';

  const nextCardBtn = doc.createElement('button');
  nextCardBtn.type = 'button';
  nextCardBtn.id = 'stop-swap-next-card';
  nextCardBtn.className = 'btn btn--secondary';

  deckNav.appendChild(prevCardBtn);
  deckNav.appendChild(nextCardBtn);
  deckHeader.appendChild(counterEl);
  deckHeader.appendChild(deckNav);

  const cardPanel = doc.createElement('article');
  cardPanel.className = 'stop-swap-card';

  const cardMeta = doc.createElement('div');
  cardMeta.className = 'stop-swap-card__meta';

  const cardCatBadge = doc.createElement('span');
  cardCatBadge.id = 'stop-swap-card-category';
  cardCatBadge.className = 'status-badge';

  const selectedBadge = doc.createElement('span');
  selectedBadge.id = 'stop-swap-selected-badge';
  selectedBadge.className = 'selected-badge';

  cardMeta.appendChild(cardCatBadge);
  cardMeta.appendChild(selectedBadge);

  const cardTitleEl = doc.createElement('h3');
  cardTitleEl.id = 'stop-swap-card-title';
  cardTitleEl.className = 'stop-swap-card__title';

  const stageNav = doc.createElement('div');
  stageNav.className = 'stage-tabs';
  stageNav.setAttribute('role', 'group');

  const stageButtons = new Map();
  for (const stage of STOP_SWAP_STAGES) {
    const btn = doc.createElement('button');
    btn.type = 'button';
    btn.id = `stop-swap-stage-${stage}`;
    btn.className = 'stage-tab-btn';
    btn.dataset.stage = stage;
    stageNav.appendChild(btn);
    stageButtons.set(stage, btn);
  }

  const stageGrid = doc.createElement('div');
  stageGrid.className = 'stage-grid';

  const stageBoxes = new Map();
  for (const stage of STOP_SWAP_STAGES) {
    const box = doc.createElement('div');
    box.className = 'stage-step-box';
    box.dataset.stage = stage;

    const labelEl = doc.createElement('div');
    labelEl.className = 'stage-step-box__label';

    const helperEl = doc.createElement('p');
    helperEl.className = 'stage-step-box__helper';

    const contentEl = doc.createElement('p');
    contentEl.id = `stop-swap-content-${stage}`;
    contentEl.className = 'stage-step-box__text';

    box.appendChild(labelEl);
    box.appendChild(helperEl);
    box.appendChild(contentEl);
    stageGrid.appendChild(box);
    stageBoxes.set(stage, { box, labelEl, helperEl, contentEl });
  }

  const stageStepControls = doc.createElement('div');
  stageStepControls.className = 'controls-row';

  const prevStageBtn = doc.createElement('button');
  prevStageBtn.type = 'button';
  prevStageBtn.id = 'stop-swap-prev-stage';
  prevStageBtn.className = 'btn btn--secondary';

  const nextStageBtn = doc.createElement('button');
  nextStageBtn.type = 'button';
  nextStageBtn.id = 'stop-swap-next-stage';
  nextStageBtn.className = 'btn btn--secondary';

  const selectCardBtn = doc.createElement('button');
  selectCardBtn.type = 'button';
  selectCardBtn.id = 'stop-swap-toggle-select';
  selectCardBtn.className = 'btn btn--primary';

  stageStepControls.appendChild(prevStageBtn);
  stageStepControls.appendChild(nextStageBtn);
  stageStepControls.appendChild(selectCardBtn);

  const emptyStateEl = doc.createElement('p');
  emptyStateEl.className = 'helper-note';
  emptyStateEl.hidden = true;

  cardPanel.appendChild(cardMeta);
  cardPanel.appendChild(cardTitleEl);
  cardPanel.appendChild(stageNav);
  cardPanel.appendChild(stageGrid);
  cardPanel.appendChild(stageStepControls);
  cardPanel.appendChild(emptyStateEl);

  const sessionFooter = doc.createElement('div');
  sessionFooter.className = 'module-actions-footer';

  const selectedSummaryEl = doc.createElement('p');
  selectedSummaryEl.id = 'stop-swap-selected-summary';
  selectedSummaryEl.className = 'helper-note';

  const openSessionBtn = doc.createElement('button');
  openSessionBtn.type = 'button';
  openSessionBtn.id = 'stop-swap-open-session';
  openSessionBtn.className = 'btn btn--accent-outline';

  sessionFooter.appendChild(selectedSummaryEl);
  sessionFooter.appendChild(openSessionBtn);

  const ethicsNote = doc.createElement('aside');
  ethicsNote.className = 'ethics-notice';
  const ethicsHeading = doc.createElement('h3');
  const ethicsBody = doc.createElement('p');
  ethicsNote.appendChild(ethicsHeading);
  ethicsNote.appendChild(ethicsBody);

  card.appendChild(headingEl);
  card.appendChild(descEl);
  card.appendChild(categoryGroup);
  card.appendChild(deckHeader);
  card.appendChild(cardPanel);
  card.appendChild(sessionFooter);
  card.appendChild(ethicsNote);
  panelEl.appendChild(card);

  function onCategoryClick(event) {
    const cat = event.currentTarget && event.currentTarget.dataset
      ? event.currentTarget.dataset.category
      : null;
    if (cat) {
      controller.filterStopSwapCategory(cat);
    }
  }

  function onStageClick(event) {
    const stage = event.currentTarget && event.currentTarget.dataset
      ? event.currentTarget.dataset.stage
      : null;
    if (stage) {
      controller.setStopSwapStage(stage);
    }
  }

  function onPrevCard() {
    controller.prevStopSwapCard();
  }
  function onNextCard() {
    controller.nextStopSwapCard();
  }
  function onPrevStage() {
    controller.prevStopSwapStage();
  }
  function onNextStage() {
    controller.nextStopSwapStage();
  }
  function onToggleSelect() {
    const activeId = controller.getState().stopSwap.activeCardId;
    if (activeId) {
      controller.toggleStopSwapCard(activeId);
    }
  }
  function onOpenSession() {
    controller.setActivePanel('session-sheet');
  }

  for (const btn of categoryButtons.values()) {
    btn.addEventListener('click', onCategoryClick);
  }
  for (const btn of stageButtons.values()) {
    btn.addEventListener('click', onStageClick);
  }
  prevCardBtn.addEventListener('click', onPrevCard);
  nextCardBtn.addEventListener('click', onNextCard);
  prevStageBtn.addEventListener('click', onPrevStage);
  nextStageBtn.addEventListener('click', onNextStage);
  selectCardBtn.addEventListener('click', onToggleSelect);
  openSessionBtn.addEventListener('click', onOpenSession);

  function update(snapshot) {
    const vm = buildStopSwapViewModel(snapshot.stopSwap, snapshot.i18n);

    headingEl.textContent = translate(snapshot.i18n, 'modules.stopSwap.label');
    descEl.textContent = translate(snapshot.i18n, 'modules.stopSwap.description');

    categoryGroup.setAttribute(
      'aria-label',
      translate(snapshot.i18n, 'ui.stopSwap.categoryGroupLabel'),
    );
    for (const [cat, btn] of categoryButtons.entries()) {
      const isSelected = vm.activeCategory === cat;
      btn.textContent = translate(snapshot.i18n, `stopSwap.categories.${cat}`);
      btn.setAttribute('aria-pressed', isSelected ? 'true' : 'false');
      btn.classList.toggle('is-active', isSelected);
    }

    deckNav.setAttribute('aria-label', translate(snapshot.i18n, 'ui.stopSwap.deckNavLabel'));
    counterEl.textContent = vm.counterText;
    prevCardBtn.textContent = translate(snapshot.i18n, 'ui.stopSwap.prevCardBtn');
    nextCardBtn.textContent = translate(snapshot.i18n, 'ui.stopSwap.nextCardBtn');
    prevCardBtn.disabled = vm.currentPosition <= 1;
    nextCardBtn.disabled = vm.currentPosition === 0 || vm.currentPosition >= vm.totalCards;

    stageNav.setAttribute('aria-label', translate(snapshot.i18n, 'ui.stopSwap.stageGroupLabel'));
    prevStageBtn.textContent = translate(snapshot.i18n, 'ui.stopSwap.prevStageBtn');
    nextStageBtn.textContent = translate(snapshot.i18n, 'ui.stopSwap.nextStageBtn');
    prevStageBtn.disabled = vm.activeStage === STOP_SWAP_STAGES[0];
    nextStageBtn.disabled = vm.activeStage === STOP_SWAP_STAGES[STOP_SWAP_STAGES.length - 1];

    if (!vm.activeCard) {
      emptyStateEl.hidden = false;
      emptyStateEl.textContent = translate(snapshot.i18n, 'stopSwap.emptyFilterMessage');
      cardTitleEl.textContent = '';
      cardCatBadge.textContent = '';
      selectedBadge.hidden = true;
      selectCardBtn.disabled = true;
      stageGrid.hidden = true;
    } else {
      emptyStateEl.hidden = true;
      stageGrid.hidden = false;
      cardCatBadge.textContent = translate(
        snapshot.i18n,
        `stopSwap.categories.${vm.activeCard.category}`,
      );
      cardTitleEl.textContent = vm.activeCard.localized.title;

      selectedBadge.hidden = !vm.activeCard.isSelected;
      selectedBadge.textContent = vm.activeCard.isSelected
        ? `✓ ${translate(snapshot.i18n, 'ui.stopSwap.selectedBadge')}`
        : '';

      selectCardBtn.disabled = false;
      selectCardBtn.setAttribute('aria-pressed', vm.activeCard.isSelected ? 'true' : 'false');
      selectCardBtn.textContent = translate(
        snapshot.i18n,
        vm.activeCard.isSelected ? 'ui.stopSwap.deselectCardBtn' : 'ui.stopSwap.selectCardBtn',
      );
      selectCardBtn.classList.toggle('is-selected', vm.activeCard.isSelected);

      for (const [stage, btn] of stageButtons.entries()) {
        const active = vm.activeStage === stage;
        btn.textContent = translate(snapshot.i18n, `stopSwap.stages.${stage}.label`);
        btn.setAttribute('aria-pressed', active ? 'true' : 'false');
        btn.classList.toggle('is-active', active);
      }

      for (const [stage, boxRef] of stageBoxes.entries()) {
        const active = vm.activeStage === stage;
        boxRef.box.classList.toggle('is-active', active);
        boxRef.labelEl.textContent = translate(snapshot.i18n, `stopSwap.stages.${stage}.label`);
        boxRef.helperEl.textContent = translate(
          snapshot.i18n,
          `stopSwap.stages.${stage}.description`,
        );
        boxRef.contentEl.textContent = vm.activeCard.localized[stage] || '';
      }
    }

    selectedSummaryEl.textContent = vm.selectedSummaryText;
    openSessionBtn.textContent = translate(snapshot.i18n, 'ui.stopSwap.openSessionBtn');

    ethicsHeading.textContent = translate(snapshot.i18n, 'ethics.heading');
    ethicsBody.textContent = translate(snapshot.i18n, 'stopSwap.nonToxicNote');
  }

  update(controller.getState());

  function destroy() {
    for (const btn of categoryButtons.values()) {
      btn.removeEventListener('click', onCategoryClick);
    }
    for (const btn of stageButtons.values()) {
      btn.removeEventListener('click', onStageClick);
    }
    prevCardBtn.removeEventListener('click', onPrevCard);
    nextCardBtn.removeEventListener('click', onNextCard);
    prevStageBtn.removeEventListener('click', onPrevStage);
    nextStageBtn.removeEventListener('click', onNextStage);
    selectCardBtn.removeEventListener('click', onToggleSelect);
    openSessionBtn.removeEventListener('click', onOpenSession);
  }

  return Object.freeze({ update, destroy });
}
