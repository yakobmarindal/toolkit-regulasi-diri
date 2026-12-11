import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import {
  STOP_SWAP_CARDS,
  STOP_SWAP_CATEGORIES,
  STOP_SWAP_DECK_METADATA,
  STOP_SWAP_STAGES,
  VALID_CARD_CATEGORIES,
} from '../data/stopSwapCards.js';
import {
  createStopSwapState,
  filterByCategory,
  getActiveCard,
  nextCard,
  nextStage,
  prevCard,
  prevStage,
  selectCardById,
  setStage,
  toggleSelectedCard,
} from './stopSwap.js';

describe('Modul 2 — Data & Mesin Logika Dek Kartu Stop & Swap', () => {
  it('dek kartu memiliki ID unik, tepat 4 kategori (>= 2 kartu/kategori), serta konten lengkap ID & EN', () => {
    assert.equal(STOP_SWAP_CARDS.length, 8);
    assert.equal(STOP_SWAP_DECK_METADATA.scientificallyValidatedCount, false);
    assert.equal(VALID_CARD_CATEGORIES.length, 4);

    const ids = STOP_SWAP_CARDS.map((c) => c.id);
    assert.equal(new Set(ids).size, STOP_SWAP_CARDS.length);

    for (const category of VALID_CARD_CATEGORIES) {
      const count = STOP_SWAP_CARDS.filter((c) => c.category === category).length;
      assert.ok(count >= 2, `Kategori ${category} harus memiliki minimal 2 kartu`);
    }

    for (const card of STOP_SWAP_CARDS) {
      assert.ok(Array.isArray(card.referenceIds) && card.referenceIds.length >= 1);
      for (const lang of ['id', 'en']) {
        const block = card.content[lang];
        assert.ok(block && typeof block.title === 'string' && block.title.length > 0);
        for (const stage of STOP_SWAP_STAGES) {
          assert.ok(typeof block[stage] === 'string' && block[stage].trim().length > 0);
        }
      }
    }
  });

  it('initial state stabil di indeks 0 pada kategori all dan tahap awal stop', () => {
    const state = createStopSwapState();

    assert.equal(state.activeCategory, STOP_SWAP_CATEGORIES.ALL);
    assert.equal(state.currentIndex, 0);
    assert.equal(state.activeCardId, STOP_SWAP_CARDS[0].id);
    assert.equal(state.activeStage, 'stop');
    assert.deepEqual(state.filteredCardIds, STOP_SWAP_CARDS.map((c) => c.id));
    assert.deepEqual(state.selectedCardIds, []);
    assert.equal(state.lastValidationError, null);
  });

  it('filterByCategory menyaring kategori valid, menolak kategori invalid, dan menangani hasil filter kosong', () => {
    let state = createStopSwapState();

    state = filterByCategory(state, STOP_SWAP_CATEGORIES.SPORTS);
    assert.equal(state.activeCategory, STOP_SWAP_CATEGORIES.SPORTS);
    assert.equal(state.filteredCardIds.length, 2);
    assert.equal(state.currentIndex, 0);

    const invalidCat = filterByCategory(state, 'kategori-ngasal');
    assert.equal(invalidCat.activeCategory, STOP_SWAP_CATEGORIES.SPORTS);
    assert.equal(invalidCat.lastValidationError, 'invalid_category');

    // Simulasikan sumber kartu yang tidak memiliki kartu kategori exam-task
    const subsetWithoutExam = STOP_SWAP_CARDS.filter(
      (c) => c.category !== STOP_SWAP_CATEGORIES.EXAM_TASK,
    );
    const emptyFilter = filterByCategory(state, STOP_SWAP_CATEGORIES.EXAM_TASK, subsetWithoutExam);
    assert.equal(emptyFilter.activeCategory, STOP_SWAP_CATEGORIES.EXAM_TASK);
    assert.deepEqual(emptyFilter.filteredCardIds, []);
    assert.equal(emptyFilter.currentIndex, -1);
    assert.equal(emptyFilter.activeCardId, null);
    assert.equal(getActiveCard(emptyFilter, 'id', subsetWithoutExam), null);
  });

  it('nextCard dan prevCard menghormati batas awal dan akhir dek tanpa melampaui indeks', () => {
    let state = createStopSwapState({ category: STOP_SWAP_CATEGORIES.PUBLIC_SPEAKING });
    assert.equal(state.currentIndex, 0);

    // Mundur pada indeks pertama tetap di 0
    state = prevCard(state);
    assert.equal(state.currentIndex, 0);

    state = nextCard(state);
    assert.equal(state.currentIndex, 1);

    // Maju pada indeks terakhir tetap di 1
    state = nextCard(state);
    assert.equal(state.currentIndex, 1);
    assert.equal(state.lastValidationError, null);
  });

  it('perpindahan tahap siklus Stop -> Identify -> Swap -> Apply dan setStage bekerja deterministik', () => {
    let state = createStopSwapState();
    assert.equal(state.activeStage, 'stop');

    state = nextStage(state);
    assert.equal(state.activeStage, 'identify');

    state = nextStage(state);
    assert.equal(state.activeStage, 'swap');

    state = nextStage(state);
    assert.equal(state.activeStage, 'apply');

    // Mentok di apply
    state = nextStage(state);
    assert.equal(state.activeStage, 'apply');

    state = prevStage(state);
    assert.equal(state.activeStage, 'swap');

    const invalidStage = setStage(state, 'diagnose');
    assert.equal(invalidStage.activeStage, 'swap');
    assert.equal(invalidStage.lastValidationError, 'invalid_stage');
  });

  it('selectCardById, toggleSelectedCard, dan penanganan ID tidak ditemukan konsisten', () => {
    let state = createStopSwapState({ category: STOP_SWAP_CATEGORIES.SPORTS });

    // Pilih kartu kategori lain -> otomatis reset filter ke all agar kartu ditemukan
    state = selectCardById(state, 'exam-time-pressure');
    assert.equal(state.activeCategory, STOP_SWAP_CATEGORIES.ALL);
    assert.equal(state.activeCardId, 'exam-time-pressure');

    const missingSelect = selectCardById(state, 'id-tidak-ada');
    assert.equal(missingSelect.activeCardId, 'exam-time-pressure');
    assert.equal(missingSelect.lastValidationError, 'card_not_found');

    state = toggleSelectedCard(state, 'exam-time-pressure');
    assert.deepEqual(state.selectedCardIds, ['exam-time-pressure']);

    // Pilihan tetap bertahan setelah pindah filter
    state = filterByCategory(state, STOP_SWAP_CATEGORIES.SPORTS);
    assert.deepEqual(state.selectedCardIds, ['exam-time-pressure']);

    const missingToggle = toggleSelectedCard(state, 'id-palsu');
    assert.equal(missingToggle.lastValidationError, 'card_not_found');
    assert.deepEqual(missingToggle.selectedCardIds, ['exam-time-pressure']);
  });

  it('getActiveCard mengganti teks tampilan ID <-> EN tanpa mengubah ID kartu atau data sumber', () => {
    const cardsSnapshot = structuredClone(STOP_SWAP_CARDS);
    let state = createStopSwapState();
    state = selectCardById(state, 'general-perfection-trap');
    state = setStage(state, 'swap');
    state = toggleSelectedCard(state, 'general-perfection-trap');

    const viewId = getActiveCard(state, 'id');
    const viewEn = getActiveCard(state, 'en');

    assert.equal(viewId.id, 'general-perfection-trap');
    assert.equal(viewEn.id, 'general-perfection-trap');
    assert.equal(viewId.isSelected, true);
    assert.equal(viewEn.isSelected, true);
    assert.notEqual(viewId.stageText, viewEn.stageText);
    assert.deepEqual(STOP_SWAP_CARDS, cardsSnapshot);
    assert.equal(Object.isFrozen(STOP_SWAP_CARDS), true);
  });

  it('createStopSwapState menangani kategori atau tahap awal tidak valid dengan fallback aman', () => {
    const badCatState = createStopSwapState({ category: 'klinis' });
    assert.equal(badCatState.activeCategory, STOP_SWAP_CATEGORIES.ALL);
    assert.equal(badCatState.lastValidationError, 'invalid_category');

    const badStageState = createStopSwapState({ stage: 'hilangkan-cemas' });
    assert.equal(badStageState.activeStage, 'stop');
    assert.equal(badStageState.lastValidationError, 'invalid_stage');
  });

  it('navigasi dek kosong mengembalikan empty_deck dan toggleSelectedCard kedua membatalkan pilihan', () => {
    const emptyState = createStopSwapState({ cards: [] });
    assert.equal(nextCard(emptyState).lastValidationError, 'empty_deck');
    assert.equal(prevCard(emptyState).lastValidationError, 'empty_deck');

    let state = createStopSwapState();
    state = toggleSelectedCard(state, 'sport-mistake-recovery');
    assert.deepEqual(state.selectedCardIds, ['sport-mistake-recovery']);
    state = toggleSelectedCard(state, 'sport-mistake-recovery');
    assert.deepEqual(state.selectedCardIds, []);
  });

  it('konten seluruh kartu bebas klaim diagnosis, penyembuhan gangguan, atau jaminan keberhasilan performa', () => {
    const forbiddenClaims = /\b(?:diagnosis|diagnose|menyembuhkan|cure|menjamin keberhasilan|guarantee success|pasti menang)\b/i;
    for (const card of STOP_SWAP_CARDS) {
      for (const lang of ['id', 'en']) {
        const text = Object.values(card.content[lang]).join(' ');
        assert.equal(
          forbiddenClaims.test(text),
          false,
          `Kartu ${card.id} (${lang}) memuat klaim terlarang`,
        );
      }
    }
  });
});
