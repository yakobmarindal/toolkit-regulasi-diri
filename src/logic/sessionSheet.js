/**
 * Pengelola state murni dan pembangun ringkasan siap cetak untuk Modul 3 —
 * Lembar Sesi Regulasi Diri Tiga Fase (Zimmerman: Forethought, Performance, Self-Reflection).
 *
 * Ketentuan:
 * - State murni di memori, terpisah dari preferensi bahasa (ID/EN).
 * - Pergantian bahasa tidak boleh mengubah atau menghapus isi sesi pengguna.
 * - Bersifat edukatif non-diagnostik: tidak menghitung skor, tidak memberi label klinis,
 *   dan tidak melakukan interpretasi psikologis atas jawaban pengguna.
 * - Tidak mengakses DOM, localStorage, sessionStorage, cookie, maupun network API.
 */

import { STOP_SWAP_CARDS } from '../data/stopSwapCards.js';
import { getDictionary, normalizeLanguage } from '../i18n/i18n.js';

export const SESSION_PHASES = Object.freeze([
  'forethought',
  'performance',
  'selfReflection',
]);

export const ALLOWED_SESSION_TECHNIQUES = Object.freeze([
  'pmr',
  'breathing',
  'combined',
]);

export const MAX_SESSION_FIELD_LENGTH = 1000;

const FORETHOUGHT_TEXT_FIELDS = Object.freeze([
  'target',
  'context',
  'preparation',
  'strategy',
]);

const PERFORMANCE_TEXT_FIELDS = Object.freeze([
  'selfMonitoring',
  'activityResponse',
]);

const SELF_REFLECTION_TEXT_FIELDS = Object.freeze([
  'reflectionNotes',
  'whatWentWell',
  'toImprove',
  'nextActionPlan',
]);

function freezeSessionState(raw) {
  return Object.freeze({
    activePhase: raw.activePhase,
    forethought: Object.freeze({ ...raw.forethought }),
    performance: Object.freeze({
      ...raw.performance,
      selectedCardIds: Object.freeze([...raw.performance.selectedCardIds]),
    }),
    selfReflection: Object.freeze({ ...raw.selfReflection }),
    lastValidationError: raw.lastValidationError,
  });
}

function withError(state, errorCode) {
  return freezeSessionState({
    ...state,
    lastValidationError: errorCode,
  });
}

function applyTextPatch(currentSection, patch, allowedFields) {
  if (!patch || typeof patch !== 'object' || Array.isArray(patch)) {
    return { ok: false, errorCode: 'invalid_field', nextSection: currentSection };
  }

  const nextSection = { ...currentSection };
  for (const [key, value] of Object.entries(patch)) {
    if (!allowedFields.includes(key)) {
      return { ok: false, errorCode: 'invalid_field', nextSection: currentSection };
    }
    if (typeof value !== 'string') {
      return { ok: false, errorCode: 'invalid_field', nextSection: currentSection };
    }
    if (value.length > MAX_SESSION_FIELD_LENGTH) {
      return { ok: false, errorCode: 'max_length_exceeded', nextSection: currentSection };
    }
    // Pertahankan isi asli catatan pengguna secara utuh tanpa mutasi/pemangkasan paksa
    nextSection[key] = value;
  }

  return { ok: true, errorCode: null, nextSection };
}

/**
 * Membuat initial state Lembar Sesi Regulasi Diri Tiga Fase.
 *
 * @param {{ activePhase?: 'forethought' | 'performance' | 'selfReflection' }} [options]
 */
export function createSessionSheetState(options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  const requestedPhase = opts.activePhase === undefined ? 'forethought' : opts.activePhase;
  const isValidPhase = SESSION_PHASES.includes(requestedPhase);

  return freezeSessionState({
    activePhase: isValidPhase ? requestedPhase : 'forethought',
    forethought: {
      target: '',
      context: '',
      preparation: '',
      strategy: '',
    },
    performance: {
      selectedTechnique: null,
      selectedCardIds: [],
      selfMonitoring: '',
      activityResponse: '',
    },
    selfReflection: {
      reflectionNotes: '',
      whatWentWell: '',
      toImprove: '',
      nextActionPlan: '',
    },
    lastValidationError: isValidPhase ? null : 'invalid_phase',
  });
}

/**
 * Mengubah fase aktif pada lembar sesi secara terkontrol.
 *
 * @param {ReturnType<typeof createSessionSheetState>} state
 * @param {'forethought' | 'performance' | 'selfReflection'} phase
 */
export function setActivePhase(state, phase) {
  const base = state && typeof state === 'object' ? state : createSessionSheetState();
  if (!SESSION_PHASES.includes(phase)) {
    return withError(base, 'invalid_phase');
  }
  return freezeSessionState({
    ...base,
    activePhase: phase,
    lastValidationError: null,
  });
}

/**
 * Memperbarui field fase Forethought tanpa memutasi state sebelumnya.
 *
 * @param {ReturnType<typeof createSessionSheetState>} state
 * @param {Partial<Record<'target' | 'context' | 'preparation' | 'strategy', string>>} patch
 */
export function updateForethought(state, patch) {
  const base = state && typeof state === 'object' ? state : createSessionSheetState();
  const res = applyTextPatch(base.forethought, patch, FORETHOUGHT_TEXT_FIELDS);
  if (!res.ok) {
    return withError(base, res.errorCode);
  }
  return freezeSessionState({
    ...base,
    forethought: res.nextSection,
    lastValidationError: null,
  });
}

/**
 * Memperbarui catatan teks fase Performance (`selfMonitoring`, `activityResponse`).
 *
 * @param {ReturnType<typeof createSessionSheetState>} state
 * @param {Partial<Record<'selfMonitoring' | 'activityResponse', string>>} patch
 */
export function updatePerformance(state, patch) {
  const base = state && typeof state === 'object' ? state : createSessionSheetState();
  const res = applyTextPatch(base.performance, patch, PERFORMANCE_TEXT_FIELDS);
  if (!res.ok) {
    return withError(base, res.errorCode);
  }
  return freezeSessionState({
    ...base,
    performance: res.nextSection,
    lastValidationError: null,
  });
}

/**
 * Memilih teknik PMR atau ritme napas pada fase Performance (atau null untuk mengosongkan).
 *
 * @param {ReturnType<typeof createSessionSheetState>} state
 * @param {'pmr' | 'breathing' | 'combined' | null} technique
 */
export function setSelectedTechnique(state, technique) {
  const base = state && typeof state === 'object' ? state : createSessionSheetState();
  if (technique !== null && !ALLOWED_SESSION_TECHNIQUES.includes(technique)) {
    return withError(base, 'invalid_technique');
  }
  return freezeSessionState({
    ...base,
    performance: {
      ...base.performance,
      selectedTechnique: technique,
    },
    lastValidationError: null,
  });
}

/**
 * Mengatur daftar ID kartu Stop & Swap yang dipilih pada fase Performance.
 *
 * @param {ReturnType<typeof createSessionSheetState>} state
 * @param {string[]} cardIds
 */
export function setSelectedCards(state, cardIds) {
  const base = state && typeof state === 'object' ? state : createSessionSheetState();
  if (!Array.isArray(cardIds)) {
    return withError(base, 'invalid_field');
  }

  const normalized = [];
  for (const id of cardIds) {
    if (typeof id !== 'string' || id.trim() === '') {
      return withError(base, 'invalid_field');
    }
    if (!normalized.includes(id)) {
      normalized.push(id);
    }
  }

  return freezeSessionState({
    ...base,
    performance: {
      ...base.performance,
      selectedCardIds: normalized,
    },
    lastValidationError: null,
  });
}

/**
 * Menambah atau melepas satu ID kartu Stop & Swap dalam fase Performance.
 *
 * @param {ReturnType<typeof createSessionSheetState>} state
 * @param {string} cardId
 */
export function toggleSessionCard(state, cardId) {
  const base = state && typeof state === 'object' ? state : createSessionSheetState();
  if (typeof cardId !== 'string' || cardId.trim() === '') {
    return withError(base, 'invalid_field');
  }
  const current = base.performance.selectedCardIds;
  const next = current.includes(cardId)
    ? current.filter((id) => id !== cardId)
    : [...current, cardId];
  return setSelectedCards(base, next);
}

/**
 * Memperbarui field fase Self-Reflection tanpa memutasi state sebelumnya.
 *
 * @param {ReturnType<typeof createSessionSheetState>} state
 * @param {Partial<Record<'reflectionNotes' | 'whatWentWell' | 'toImprove' | 'nextActionPlan', string>>} patch
 */
export function updateSelfReflection(state, patch) {
  const base = state && typeof state === 'object' ? state : createSessionSheetState();
  const res = applyTextPatch(base.selfReflection, patch, SELF_REFLECTION_TEXT_FIELDS);
  if (!res.ok) {
    return withError(base, res.errorCode);
  }
  return freezeSessionState({
    ...base,
    selfReflection: res.nextSection,
    lastValidationError: null,
  });
}

/**
 * Memvalidasi integritas struktur state lembar sesi secara murni.
 *
 * @param {ReturnType<typeof createSessionSheetState>} state
 */
export function validateSessionSheetState(state) {
  const errors = [];
  if (!state || typeof state !== 'object') {
    return Object.freeze({ valid: false, errors: Object.freeze(['missing_state']) });
  }
  if (!SESSION_PHASES.includes(state.activePhase)) {
    errors.push('invalid_phase');
  }

  for (const field of FORETHOUGHT_TEXT_FIELDS) {
    const val = state.forethought && state.forethought[field];
    if (typeof val !== 'string' || val.length > MAX_SESSION_FIELD_LENGTH) {
      errors.push(`forethought.${field}`);
    }
  }

  const tech = state.performance && state.performance.selectedTechnique;
  if (tech !== null && !ALLOWED_SESSION_TECHNIQUES.includes(tech)) {
    errors.push('performance.selectedTechnique');
  }
  const cardIds = state.performance && state.performance.selectedCardIds;
  if (!Array.isArray(cardIds) || cardIds.some((id) => typeof id !== 'string' || id.trim() === '')) {
    errors.push('performance.selectedCardIds');
  }
  for (const field of PERFORMANCE_TEXT_FIELDS) {
    const val = state.performance && state.performance[field];
    if (typeof val !== 'string' || val.length > MAX_SESSION_FIELD_LENGTH) {
      errors.push(`performance.${field}`);
    }
  }

  for (const field of SELF_REFLECTION_TEXT_FIELDS) {
    const val = state.selfReflection && state.selfReflection[field];
    if (typeof val !== 'string' || val.length > MAX_SESSION_FIELD_LENGTH) {
      errors.push(`selfReflection.${field}`);
    }
  }

  return Object.freeze({
    valid: errors.length === 0,
    errors: Object.freeze(errors),
  });
}

/**
 * Mengembalikan state awal baru yang kosong.
 */
export function resetSessionSheet() {
  return createSessionSheetState();
}

function formatTextValue(rawValue, emptyPlaceholder) {
  if (typeof rawValue !== 'string' || rawValue.trim() === '') {
    return { value: emptyPlaceholder, isEmpty: true };
  }
  return { value: rawValue, isEmpty: false };
}

function resolveCardDisplayList(selectedCardIds, language, cards, emptyPlaceholder) {
  if (!Array.isArray(selectedCardIds) || selectedCardIds.length === 0) {
    return { value: emptyPlaceholder, items: Object.freeze([]), isEmpty: true };
  }

  const cardLookup = Array.isArray(cards) ? cards : STOP_SWAP_CARDS;
  const items = selectedCardIds.map((id) => {
    const match = cardLookup.find((card) => card && card.id === id);
    if (!match || !match.content) {
      return id;
    }
    const localized = match.content[language] || match.content.id;
    return localized && localized.title ? `${localized.title} (${id})` : id;
  });

  return {
    value: items.join('; '),
    items: Object.freeze(items),
    isEmpty: false,
  };
}

/**
 * Membangun ringkasan sesi siap cetak dalam bahasa Indonesia atau Inggris.
 * Bersifat murni: mempertahankan isi asli catatan pengguna, menjaga urutan
 * Forethought -> Performance -> Self-Reflection, dan bebas skor/diagnosis klinis.
 *
 * @param {ReturnType<typeof createSessionSheetState>} sessionState
 * @param {unknown} [i18nStateOrLang='id']
 * @param {{ cards?: ReadonlyArray<object> }} [options]
 */
export function buildPrintSummary(sessionState, i18nStateOrLang = 'id', options = {}) {
  const rawLang =
    i18nStateOrLang && typeof i18nStateOrLang === 'object'
      ? i18nStateOrLang.language
      : i18nStateOrLang;
  const language = normalizeLanguage(rawLang);
  const dict = getDictionary(language);
  const safeState =
    sessionState && typeof sessionState === 'object' ? sessionState : createSessionSheetState();

  const opts = options && typeof options === 'object' ? options : {};
  const emptyText = dict.sessionSheet.summary.emptyFieldPlaceholder;

  const forethoughtLabels = dict.sessionSheet.phases.forethought.fields;
  const forethoughtEntries = FORETHOUGHT_TEXT_FIELDS.map((fieldKey) => {
    const formatted = formatTextValue(
      safeState.forethought ? safeState.forethought[fieldKey] : '',
      emptyText,
    );
    return Object.freeze({
      key: fieldKey,
      label: forethoughtLabels[fieldKey],
      value: formatted.value,
      isEmpty: formatted.isEmpty,
    });
  });

  const performanceLabels = dict.sessionSheet.phases.performance.fields;
  const techKey = safeState.performance ? safeState.performance.selectedTechnique : null;
  const techValue =
    techKey && dict.pmr.modes[techKey]
      ? dict.pmr.modes[techKey]
      : dict.sessionSheet.summary.selectedTechniqueNone;
  const cardDisplay = resolveCardDisplayList(
    safeState.performance ? safeState.performance.selectedCardIds : [],
    language,
    opts.cards,
    dict.sessionSheet.summary.selectedCardsNone,
  );

  const performanceEntries = [
    Object.freeze({
      key: 'selectedTechnique',
      label: performanceLabels.selectedTechnique,
      value: techValue,
      isEmpty: !techKey,
    }),
    Object.freeze({
      key: 'selectedCardIds',
      label: performanceLabels.selectedCardIds,
      value: cardDisplay.value,
      isEmpty: cardDisplay.isEmpty,
      items: cardDisplay.items,
    }),
    ...PERFORMANCE_TEXT_FIELDS.map((fieldKey) => {
      const formatted = formatTextValue(
        safeState.performance ? safeState.performance[fieldKey] : '',
        emptyText,
      );
      return Object.freeze({
        key: fieldKey,
        label: performanceLabels[fieldKey],
        value: formatted.value,
        isEmpty: formatted.isEmpty,
      });
    }),
  ];

  const reflectionLabels = dict.sessionSheet.phases.selfReflection.fields;
  const reflectionEntries = SELF_REFLECTION_TEXT_FIELDS.map((fieldKey) => {
    const formatted = formatTextValue(
      safeState.selfReflection ? safeState.selfReflection[fieldKey] : '',
      emptyText,
    );
    return Object.freeze({
      key: fieldKey,
      label: reflectionLabels[fieldKey],
      value: formatted.value,
      isEmpty: formatted.isEmpty,
    });
  });

  const sections = Object.freeze([
    Object.freeze({
      phase: 'forethought',
      title: dict.sessionSheet.phases.forethought.label,
      subtitle: dict.sessionSheet.phases.forethought.subtitle,
      entries: Object.freeze(forethoughtEntries),
    }),
    Object.freeze({
      phase: 'performance',
      title: dict.sessionSheet.phases.performance.label,
      subtitle: dict.sessionSheet.phases.performance.subtitle,
      entries: Object.freeze(performanceEntries),
    }),
    Object.freeze({
      phase: 'selfReflection',
      title: dict.sessionSheet.phases.selfReflection.label,
      subtitle: dict.sessionSheet.phases.selfReflection.subtitle,
      entries: Object.freeze(reflectionEntries),
    }),
  ]);

  const lines = [
    dict.sessionSheet.summary.heading,
    `${dict.product.name}`,
    `${dict.sessionSheet.summary.languageLabel}: ${language.toUpperCase()}`,
    '',
  ];

  for (const section of sections) {
    lines.push(section.title);
    for (const entry of section.entries) {
      lines.push(`- ${entry.label}: ${entry.value}`);
    }
    lines.push('');
  }

  lines.push(dict.ethics.printFooterNote);

  return Object.freeze({
    language,
    title: dict.sessionSheet.summary.heading,
    productName: dict.product.name,
    disclaimer: dict.ethics.disclaimer,
    footerNote: dict.ethics.printFooterNote,
    sections,
    plainText: lines.join('\n'),
  });
}
