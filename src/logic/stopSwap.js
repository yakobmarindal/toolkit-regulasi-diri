/**
 * Mesin logika murni dan deterministik untuk Modul 2 — Dek Kartu Stop & Swap.
 *
 * KONTRAK STATE:
 * - `activeCategory`: 'all' | 'sports' | 'public-speaking' | 'exam-task' | 'general-performance'
 * - `filteredCardIds`: daftar ID kartu terurut stabil sesuai `activeCategory`
 * - `currentIndex`: indeks kartu aktif dalam `filteredCardIds` (`-1` bila hasil filter kosong)
 * - `activeCardId`: ID kartu aktif saat ini (`null` bila hasil filter kosong)
 * - `activeStage`: 'stop' | 'identify' | 'swap' | 'apply'
 * - `selectedCardIds`: daftar ID kartu pegangan yang dipilih pengguna (tetap terjaga saat ganti filter/bahasa)
 * - `lastValidationError`: kode error validasi atau `null`
 *
 * Ketentuan:
 * - Tidak mengakses DOM, localStorage, sessionStorage, atau Math.random().
 * - Urutan kartu stabil mengikuti urutan sumber `cards`.
 * - Tidak pernah memutasi data sumber maupun state masukan.
 */

import {
  STOP_SWAP_CARDS,
  STOP_SWAP_CATEGORIES,
  STOP_SWAP_STAGES,
  VALID_CARD_CATEGORIES,
} from '../data/stopSwapCards.js';

const ALLOWED_FILTER_CATEGORIES = Object.freeze([
  STOP_SWAP_CATEGORIES.ALL,
  ...VALID_CARD_CATEGORIES,
]);

function normalizeCardsSource(cards) {
  return Array.isArray(cards) ? cards : STOP_SWAP_CARDS;
}

function resolveFilteredIds(cards, category) {
  const source = normalizeCardsSource(cards);
  const matched =
    category === STOP_SWAP_CATEGORIES.ALL
      ? source
      : source.filter((card) => card && card.category === category);
  return matched.map((card) => card.id);
}

function freezeStopSwapState(raw) {
  return Object.freeze({
    activeCategory: raw.activeCategory,
    filteredCardIds: Object.freeze([...raw.filteredCardIds]),
    currentIndex: raw.currentIndex,
    activeCardId: raw.activeCardId,
    activeStage: raw.activeStage,
    selectedCardIds: Object.freeze([...raw.selectedCardIds]),
    lastValidationError: raw.lastValidationError,
  });
}

function withError(state, errorCode) {
  return freezeStopSwapState({
    ...state,
    lastValidationError: errorCode,
  });
}

/**
 * Membuat initial state Dek Kartu Stop & Swap secara deterministik.
 *
 * @param {{ category?: string, stage?: string, cards?: ReadonlyArray<object> }} [options]
 */
export function createStopSwapState(options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  const cards = normalizeCardsSource(opts.cards);
  const requestedCategory =
    opts.category === undefined ? STOP_SWAP_CATEGORIES.ALL : opts.category;
  const isValidCategory = ALLOWED_FILTER_CATEGORIES.includes(requestedCategory);
  const activeCategory = isValidCategory ? requestedCategory : STOP_SWAP_CATEGORIES.ALL;

  const requestedStage = opts.stage === undefined ? STOP_SWAP_STAGES[0] : opts.stage;
  const isValidStage = STOP_SWAP_STAGES.includes(requestedStage);
  const activeStage = isValidStage ? requestedStage : STOP_SWAP_STAGES[0];

  const filteredCardIds = resolveFilteredIds(cards, activeCategory);
  const currentIndex = filteredCardIds.length > 0 ? 0 : -1;
  const activeCardId = currentIndex >= 0 ? filteredCardIds[currentIndex] : null;

  let lastValidationError = null;
  if (!isValidCategory) {
    lastValidationError = 'invalid_category';
  } else if (!isValidStage) {
    lastValidationError = 'invalid_stage';
  }

  return freezeStopSwapState({
    activeCategory,
    filteredCardIds,
    currentIndex,
    activeCardId,
    activeStage,
    selectedCardIds: [],
    lastValidationError,
  });
}

/**
 * Menyaring dek berdasarkan kategori situasi pra-performa.
 * Jika hasil filter kosong, state tetap aman (`currentIndex = -1`, `activeCardId = null`).
 * Pilihan `selectedCardIds` tetap terjaga lintas pergantian filter.
 *
 * @param {ReturnType<typeof createStopSwapState>} state
 * @param {string} category
 * @param {ReadonlyArray<object>} [cards=STOP_SWAP_CARDS]
 */
export function filterByCategory(state, category, cards = STOP_SWAP_CARDS) {
  const base = state && typeof state === 'object' ? state : createStopSwapState({ cards });
  if (!ALLOWED_FILTER_CATEGORIES.includes(category)) {
    return withError(base, 'invalid_category');
  }

  const filteredCardIds = resolveFilteredIds(cards, category);
  if (filteredCardIds.length === 0) {
    return freezeStopSwapState({
      ...base,
      activeCategory: category,
      filteredCardIds,
      currentIndex: -1,
      activeCardId: null,
      lastValidationError: null,
    });
  }

  const preservedIndex = base.activeCardId ? filteredCardIds.indexOf(base.activeCardId) : -1;
  const currentIndex = preservedIndex >= 0 ? preservedIndex : 0;

  return freezeStopSwapState({
    ...base,
    activeCategory: category,
    filteredCardIds,
    currentIndex,
    activeCardId: filteredCardIds[currentIndex],
    lastValidationError: null,
  });
}

/**
 * Berpindah ke kartu berikutnya dalam `filteredCardIds`.
 * Pada indeks terakhir, posisi berhenti dengan aman tanpa melampaui batas.
 *
 * @param {ReturnType<typeof createStopSwapState>} state
 */
export function nextCard(state) {
  if (!state || state.filteredCardIds.length === 0 || state.currentIndex < 0) {
    return withError(state || createStopSwapState(), 'empty_deck');
  }

  const nextIndex = Math.min(state.filteredCardIds.length - 1, state.currentIndex + 1);
  return freezeStopSwapState({
    ...state,
    currentIndex: nextIndex,
    activeCardId: state.filteredCardIds[nextIndex],
    lastValidationError: null,
  });
}

/**
 * Berpindah ke kartu sebelumnya dalam `filteredCardIds`.
 * Pada indeks pertama (`0`), posisi tetap pada indeks `0`.
 *
 * @param {ReturnType<typeof createStopSwapState>} state
 */
export function prevCard(state) {
  if (!state || state.filteredCardIds.length === 0 || state.currentIndex < 0) {
    return withError(state || createStopSwapState(), 'empty_deck');
  }

  const prevIndex = Math.max(0, state.currentIndex - 1);
  return freezeStopSwapState({
    ...state,
    currentIndex: prevIndex,
    activeCardId: state.filteredCardIds[prevIndex],
    lastValidationError: null,
  });
}

/**
 * Memilih kartu aktif berdasarkan ID uniknya.
 * Jika ID tidak terdapat di filter aktif tetapi ada di dek penuh, filter disesuaikan ke 'all'.
 *
 * @param {ReturnType<typeof createStopSwapState>} state
 * @param {string} cardId
 * @param {ReadonlyArray<object>} [cards=STOP_SWAP_CARDS]
 */
export function selectCardById(state, cardId, cards = STOP_SWAP_CARDS) {
  const base = state && typeof state === 'object' ? state : createStopSwapState({ cards });
  if (typeof cardId !== 'string' || cardId.trim() === '') {
    return withError(base, 'card_not_found');
  }

  const indexInFiltered = base.filteredCardIds.indexOf(cardId);
  if (indexInFiltered >= 0) {
    return freezeStopSwapState({
      ...base,
      currentIndex: indexInFiltered,
      activeCardId: cardId,
      lastValidationError: null,
    });
  }

  const allIds = resolveFilteredIds(cards, STOP_SWAP_CATEGORIES.ALL);
  const indexInAll = allIds.indexOf(cardId);
  if (indexInAll < 0) {
    return withError(base, 'card_not_found');
  }

  return freezeStopSwapState({
    ...base,
    activeCategory: STOP_SWAP_CATEGORIES.ALL,
    filteredCardIds: allIds,
    currentIndex: indexInAll,
    activeCardId: cardId,
    lastValidationError: null,
  });
}

/**
 * Mengatur tahap aktif dalam siklus Stop -> Identify -> Swap -> Apply.
 *
 * @param {ReturnType<typeof createStopSwapState>} state
 * @param {'stop' | 'identify' | 'swap' | 'apply'} stage
 */
export function setStage(state, stage) {
  const base = state && typeof state === 'object' ? state : createStopSwapState();
  if (!STOP_SWAP_STAGES.includes(stage)) {
    return withError(base, 'invalid_stage');
  }
  return freezeStopSwapState({
    ...base,
    activeStage: stage,
    lastValidationError: null,
  });
}

/**
 * Memajukan tahap siklus Stop -> Identify -> Swap -> Apply hingga tahap terakhir ('apply').
 *
 * @param {ReturnType<typeof createStopSwapState>} state
 */
export function nextStage(state) {
  const base = state && typeof state === 'object' ? state : createStopSwapState();
  const idx = STOP_SWAP_STAGES.indexOf(base.activeStage);
  const nextIdx = Math.min(STOP_SWAP_STAGES.length - 1, Math.max(0, idx) + 1);
  return setStage(base, STOP_SWAP_STAGES[nextIdx]);
}

/**
 * Mengembalikan tahap siklus satu langkah ke belakang hingga tahap awal ('stop').
 *
 * @param {ReturnType<typeof createStopSwapState>} state
 */
export function prevStage(state) {
  const base = state && typeof state === 'object' ? state : createStopSwapState();
  const idx = STOP_SWAP_STAGES.indexOf(base.activeStage);
  const prevIdx = Math.max(0, (idx < 0 ? 0 : idx) - 1);
  return setStage(base, STOP_SWAP_STAGES[prevIdx]);
}

/**
 * Menambah atau menghapus ID kartu dari daftar kartu pegangan (`selectedCardIds`).
 *
 * @param {ReturnType<typeof createStopSwapState>} state
 * @param {string} cardId
 * @param {ReadonlyArray<object>} [cards=STOP_SWAP_CARDS]
 */
export function toggleSelectedCard(state, cardId, cards = STOP_SWAP_CARDS) {
  const base = state && typeof state === 'object' ? state : createStopSwapState({ cards });
  const source = normalizeCardsSource(cards);
  const exists = typeof cardId === 'string' && source.some((card) => card && card.id === cardId);

  if (!exists) {
    return withError(base, 'card_not_found');
  }

  const alreadySelected = base.selectedCardIds.includes(cardId);
  const selectedCardIds = alreadySelected
    ? base.selectedCardIds.filter((id) => id !== cardId)
    : [...base.selectedCardIds, cardId];

  return freezeStopSwapState({
    ...base,
    selectedCardIds,
    lastValidationError: null,
  });
}

/**
 * Mengembalikan kartu aktif terlokalisasi tanpa mengubah state atau ID kartu.
 * Bahasa selain 'id'/'en' otomatis fallback aman ke 'id'.
 *
 * @param {ReturnType<typeof createStopSwapState>} state
 * @param {unknown} [language='id']
 * @param {ReadonlyArray<object>} [cards=STOP_SWAP_CARDS]
 */
export function getActiveCard(state, language = 'id', cards = STOP_SWAP_CARDS) {
  if (!state || !state.activeCardId) {
    return null;
  }
  const source = normalizeCardsSource(cards);
  const card = source.find((item) => item && item.id === state.activeCardId);
  if (!card) {
    return null;
  }

  const resolvedLang = language === 'en' ? 'en' : 'id';
  const localized = card.content[resolvedLang] || card.content.id;

  return Object.freeze({
    id: card.id,
    category: card.category,
    language: resolvedLang,
    activeStage: state.activeStage,
    isSelected: state.selectedCardIds.includes(card.id),
    referenceIds: card.referenceIds,
    localized,
    stageText: localized[state.activeStage] || '',
  });
}
