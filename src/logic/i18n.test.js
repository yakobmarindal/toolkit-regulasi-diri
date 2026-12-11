import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import {
  collectLeafKeys,
  createI18nState,
  DEFAULT_LANGUAGE,
  getDictionary,
  isSupportedLanguage,
  normalizeLanguage,
  setLanguage,
  SUPPORTED_LANGUAGES,
  translate,
} from '../i18n/i18n.js';
import { id } from '../i18n/id.js';
import { en } from '../i18n/en.js';
import { createPmrState, start, tick } from './pmrEngine.js';
import { createStopSwapState, selectCardById, setStage, toggleSelectedCard } from './stopSwap.js';
import {
  createSessionSheetState,
  setActivePhase,
  updateForethought,
} from './sessionSheet.js';

describe('Sistem Dwibahasa i18n & State In-Memory', () => {
  it('createI18nState menggunakan bahasa default id dan menormalisasi bahasa tak dikenal ke id', () => {
    const defaultState = createI18nState();
    assert.equal(DEFAULT_LANGUAGE, 'id');
    assert.deepEqual(SUPPORTED_LANGUAGES, ['id', 'en']);
    assert.equal(defaultState.language, 'id');
    assert.equal(defaultState.fallbackLanguage, 'id');
    assert.equal(defaultState.lastValidationError, null);

    const unknownState = createI18nState('fr');
    assert.equal(unknownState.language, 'id');
    assert.equal(unknownState.lastValidationError, 'invalid_language');
    assert.equal(normalizeLanguage('ja'), 'id');
    assert.equal(isSupportedLanguage('en'), true);
    assert.equal(isSupportedLanguage('de'), false);
  });

  it('setLanguage menghasilkan state baru yang immutable dan terisolasi antar-instance', () => {
    const stateA = createI18nState('id');
    const stateB = createI18nState('id');

    const updatedA = setLanguage(stateA, 'en');
    assert.equal(stateA.language, 'id');
    assert.equal(stateB.language, 'id');
    assert.equal(updatedA.language, 'en');
    assert.equal(updatedA.lastValidationError, null);

    const fallbackA = setLanguage(updatedA, 'es');
    assert.equal(fallbackA.language, 'id');
    assert.equal(fallbackA.lastValidationError, 'invalid_language');
    assert.equal(updatedA.language, 'en');
  });

  it('kamus id.js dan en.js memiliki 100% paritas leaf key tanpa nilai string kosong', () => {
    const idKeys = collectLeafKeys(id);
    const enKeys = collectLeafKeys(en);

    assert.deepEqual(idKeys, enKeys);
    assert.ok(idKeys.length >= 40);

    const stateId = createI18nState('id');
    const stateEn = createI18nState('en');
    for (const key of idKeys) {
      const idValue = translate(stateId, key);
      const enValue = translate(stateEn, key);
      assert.equal(typeof idValue, 'string');
      assert.equal(typeof enValue, 'string');
      assert.ok(idValue.trim().length > 0, `Nilai ID kosong untuk kunci ${key}`);
      assert.ok(enValue.trim().length > 0, `Nilai EN kosong untuk kunci ${key}`);
    }
  });

  it('CreatorSignature pada kamus ID dan EN memuat atribusi, monogram, hak cipta, dan tautan yang persis', () => {
    const idDict = getDictionary('id');
    const enDict = getDictionary('en');

    assert.equal(idDict.creator.name, 'Yakob Yenbiser Marindal');
    assert.equal(idDict.creator.monogram, 'YM');
    assert.equal(idDict.creator.attribution, 'Dikembangkan oleh Yakob Yenbiser Marindal');
    assert.equal(idDict.creator.copyrightLicense, '© 2026 · MIT License');
    assert.equal(idDict.creator.githubLabel, 'GitHub');
    assert.equal(idDict.creator.githubUrl, 'https://github.com/yakobmarindal');

    assert.equal(enDict.creator.name, 'Yakob Yenbiser Marindal');
    assert.equal(enDict.creator.monogram, 'YM');
    assert.equal(enDict.creator.attribution, 'Developed by Yakob Yenbiser Marindal');
    assert.equal(enDict.creator.copyrightLicense, '© 2026 · MIT License');
    assert.equal(enDict.creator.githubLabel, 'GitHub');
    assert.equal(enDict.creator.githubUrl, 'https://github.com/yakobmarindal');
  });

  it('translate menangani kunci hilang, input bukan string, dan interpolasi secara deterministik tanpa undefined', () => {
    const enState = createI18nState('en');

    assert.equal(translate(enState, 'creator.attribution'), 'Developed by Yakob Yenbiser Marindal');
    assert.equal(translate(enState, 'nonexistent.missing.key'), 'nonexistent.missing.key');
    assert.equal(translate(enState, ''), '');
    assert.equal(translate(enState, null), '');

    // Interpolasi aman tidak pernah menghasilkan undefined
    assert.equal(
      translate({ language: 'id' }, 'ethics.heading'),
      'Batas Etika Non-Klinis',
    );
    assert.notEqual(translate(enState, 'unknown.key'), undefined);
  });

  it('getDictionary fallback ke kamus Indonesia apabila menerima parameter bahasa tidak valid', () => {
    assert.equal(getDictionary('en').modules.pmr.shortLabel, 'PMR & Breathing Pace');
    assert.equal(getDictionary('invalid').modules.pmr.shortLabel, 'PMR & Ritme Napas');
    assert.equal(getDictionary(null).creator.attribution, 'Dikembangkan oleh Yakob Yenbiser Marindal');
  });

  it('pergantian bahasa ID <-> EN tidak mengubah state PMR, Stop & Swap, maupun Session Sheet', () => {
    let i18n = createI18nState('id');
    const pmrBefore = tick(start(createPmrState({ mode: 'breathing' })), 2500);
    const stopSwapBefore = toggleSelectedCard(
      setStage(selectCardById(createStopSwapState(), 'speaking-opening-nerves'), 'swap'),
      'speaking-opening-nerves',
    );
    const sheetBefore = updateForethought(
      setActivePhase(createSessionSheetState(), 'performance'),
      { target: 'Menjaga tempo bicara', strategy: 'Napas pelan 4-6' },
    );

    const pmrSnapshot = structuredClone(pmrBefore);
    const stopSwapSnapshot = structuredClone(stopSwapBefore);
    const sheetSnapshot = structuredClone(sheetBefore);

    i18n = setLanguage(i18n, 'en');
    assert.equal(i18n.language, 'en');
    i18n = setLanguage(i18n, 'id');
    assert.equal(i18n.language, 'id');

    assert.deepEqual(pmrBefore, pmrSnapshot);
    assert.deepEqual(stopSwapBefore, stopSwapSnapshot);
    assert.deepEqual(sheetBefore, sheetSnapshot);
  });

  it('translate menginterpolasi parameter {token} dan menjaga token tak dikenal tetap aman', () => {
    const state = createI18nState('id');
    assert.equal(
      translate(state, 'ethics.heading', { unused: 'nilai' }),
      'Batas Etika Non-Klinis',
    );
    assert.equal(translate(null, 'product.shortName'), 'Toolkit Regulasi Diri');
    assert.equal(translate('en', 'product.shortName'), 'Self-Regulation Toolkit');
  });

  it('collectLeafKeys mengembalikan kunci terurut dan aman terhadap input bukan objek', () => {
    assert.deepEqual(collectLeafKeys(null), []);
    assert.deepEqual(collectLeafKeys({ b: '2', nested: { a: '1' } }), ['b', 'nested.a']);
  });

  it('seluruh 8 domain utama tersedia dan dibekukan (frozen) pada kamus id dan en', () => {
    const requiredDomains = [
      'product',
      'ethics',
      'modules',
      'pmr',
      'stopSwap',
      'sessionSheet',
      'validation',
      'creator',
    ];
    for (const dict of [id, en]) {
      assert.equal(Object.isFrozen(dict), true);
      for (const domain of requiredDomains) {
        assert.ok(domain in dict, `Domain ${domain} wajib tersedia`);
        assert.equal(Object.isFrozen(dict[domain]), true);
      }
    }
  });
});
