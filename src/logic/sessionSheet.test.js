import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { createI18nState, setLanguage } from '../i18n/i18n.js';
import {
  ALLOWED_SESSION_TECHNIQUES,
  buildPrintSummary,
  createSessionSheetState,
  MAX_SESSION_FIELD_LENGTH,
  resetSessionSheet,
  SESSION_PHASES,
  setActivePhase,
  setSelectedCards,
  setSelectedTechnique,
  toggleSessionCard,
  updateForethought,
  updatePerformance,
  updateSelfReflection,
  validateSessionSheetState,
} from './sessionSheet.js';

describe('Modul 3 — Lembar Sesi Regulasi Diri Tiga Fase & Ringkasan Siap Cetak', () => {
  it('initial state memiliki tiga fase Zimmerman non-diagnostik tanpa skor atau label klinis', () => {
    const state = createSessionSheetState();

    assert.deepEqual(SESSION_PHASES, ['forethought', 'performance', 'selfReflection']);
    assert.deepEqual(ALLOWED_SESSION_TECHNIQUES, ['pmr', 'breathing', 'combined']);
    assert.equal(state.activePhase, 'forethought');
    assert.equal(state.performance.selectedTechnique, null);
    assert.deepEqual(state.performance.selectedCardIds, []);
    assert.equal('score' in state, false);
    assert.equal('diagnosis' in state, false);
    assert.equal(validateSessionSheetState(state).valid, true);
  });

  it('updateForethought, updatePerformance, dan updateSelfReflection memperbarui isi secara immutable', () => {
    const s0 = createSessionSheetState();
    const s1 = updateForethought(s0, {
      target: 'Menyampaikan 3 poin pembuka dengan tempo tenang',
      context: 'Presentasi seminar kelas',
      preparation: 'Cek catatan dan air minum',
      strategy: 'Napas pelan sebelum mulai',
    });
    const s2 = setActivePhase(s1, 'performance');
    const s3 = updatePerformance(setSelectedTechnique(s2, 'combined'), {
      selfMonitoring: 'Bahu sempat naik sebelum giliran bicara',
      activityResponse: 'Turunkan bahu saat jeda antar-slide',
    });
    const s4 = toggleSessionCard(s3, 'speaking-opening-nerves');
    const s5 = updateSelfReflection(setActivePhase(s4, 'selfReflection'), {
      reflectionNotes: 'Alur paparan tetap terjaga meski sempat gugup',
      whatWentWell: 'Kalimat pembuka jelas dan stabil',
      toImprove: 'Sisihkan jeda lebih rapi di slide ketiga',
      nextActionPlan: 'Latihan pembukaan dua kali sebelum sesi berikutnya',
    });

    assert.equal(s0.forethought.target, '');
    assert.equal(s5.activePhase, 'selfReflection');
    assert.equal(s5.performance.selectedTechnique, 'combined');
    assert.deepEqual(s5.performance.selectedCardIds, ['speaking-opening-nerves']);
    assert.equal(validateSessionSheetState(s5).valid, true);
  });

  it('menolak fase, teknik, field tidak dikenal, dan teks melebihi batas panjang maksimum', () => {
    const base = createSessionSheetState();

    const badPhase = setActivePhase(base, 'diagnosis');
    assert.equal(badPhase.activePhase, 'forethought');
    assert.equal(badPhase.lastValidationError, 'invalid_phase');

    const badTech = setSelectedTechnique(base, 'obat');
    assert.equal(badTech.performance.selectedTechnique, null);
    assert.equal(badTech.lastValidationError, 'invalid_technique');

    const badField = updateForethought(base, { unknownField: 'abc' });
    assert.equal(badField.lastValidationError, 'invalid_field');

    const nonStringField = updateSelfReflection(base, { whatWentWell: 123 });
    assert.equal(nonStringField.lastValidationError, 'invalid_field');

    const tooLong = updateForethought(base, { target: 'a'.repeat(MAX_SESSION_FIELD_LENGTH + 1) });
    assert.equal(tooLong.lastValidationError, 'max_length_exceeded');
    assert.equal(tooLong.forethought.target, '');
  });

  it('setSelectedCards memvalidasi array dan mencegah duplikasi ID kartu', () => {
    let state = createSessionSheetState();
    state = setSelectedCards(state, ['sport-mistake-recovery', 'sport-mistake-recovery', 'exam-time-pressure']);
    assert.deepEqual(state.performance.selectedCardIds, [
      'sport-mistake-recovery',
      'exam-time-pressure',
    ]);

    const invalidCards = setSelectedCards(state, ['']);
    assert.equal(invalidCards.lastValidationError, 'invalid_field');
    assert.deepEqual(invalidCards.performance.selectedCardIds, [
      'sport-mistake-recovery',
      'exam-time-pressure',
    ]);
  });

  it('pergantian bahasa i18n ID <-> EN menjaga 100% seluruh state lembar sesi tetap utuh', () => {
    let i18n = createI18nState('id');
    let session = createSessionSheetState();
    session = setActivePhase(session, 'performance');
    session = updateForethought(session, { target: 'Fokus per satu soal' });
    session = setSelectedTechnique(session, 'breathing');
    session = toggleSessionCard(session, 'exam-hard-first-item');
    session = updatePerformance(session, { selfMonitoring: 'Napas agak cepat di awal' });
    session = updateSelfReflection(session, { nextActionPlan: 'Baca instruksi dua kali' });

    const beforeSnapshot = structuredClone(session);
    i18n = setLanguage(i18n, 'en');
    i18n = setLanguage(i18n, 'id');

    assert.equal(i18n.language, 'id');
    assert.deepEqual(session, beforeSnapshot);
  });

  it('buildPrintSummary menghasilkan urutan Forethought -> Performance -> Self-Reflection dalam ID dan EN', () => {
    let session = createSessionSheetState();
    session = updateForethought(session, { target: 'Tempo bicara stabil' });
    session = setSelectedTechnique(session, 'pmr');
    session = toggleSessionCard(session, 'speaking-opening-nerves');
    session = updateSelfReflection(session, { whatWentWell: 'Pembukaan lancar' });

    const summaryId = buildPrintSummary(session, createI18nState('id'));
    const summaryEn = buildPrintSummary(session, createI18nState('en'));

    assert.deepEqual(
      summaryId.sections.map((s) => s.phase),
      ['forethought', 'performance', 'selfReflection'],
    );
    assert.deepEqual(
      summaryEn.sections.map((s) => s.phase),
      ['forethought', 'performance', 'selfReflection'],
    );

    assert.equal(summaryId.language, 'id');
    assert.equal(summaryEn.language, 'en');
    assert.ok(summaryId.title.includes('Ringkasan'));
    assert.ok(summaryEn.title.includes('Summary'));
    assert.ok(summaryId.plainText.includes('Suara Bergetar di Menit Pertama'));
    assert.ok(summaryEn.plainText.includes('Shaky Voice in the Opening Minute'));
    assert.ok(summaryId.plainText.includes('Tempo bicara stabil'));
    assert.ok(summaryEn.plainText.includes('Tempo bicara stabil'));
  });

  it('buildPrintSummary menangani field kosong tanpa undefined/null dan mempertahankan karakter khusus verbatim', () => {
    const rawUserInput = 'Target < 5 mnt & fokus "100%" — catat \'jeda\' & evaluasi!';
    let session = createSessionSheetState();
    session = updateForethought(session, { target: rawUserInput });

    const summaryId = buildPrintSummary(session, 'id');
    const summaryEn = buildPrintSummary(session, 'en');

    assert.equal(summaryId.sections[0].entries[0].value, rawUserInput);
    assert.equal(summaryId.sections[0].entries[1].value, '(Belum diisi)');
    assert.equal(summaryEn.sections[0].entries[1].value, '(Not filled)');
    assert.equal(summaryId.plainText.includes('undefined'), false);
    assert.equal(summaryId.plainText.includes('null'), false);
    assert.equal(summaryEn.plainText.includes('undefined'), false);
    assert.equal(summaryEn.plainText.includes('null'), false);

    const resetState = resetSessionSheet();
    assert.equal(resetState.forethought.target, '');
    assert.equal(resetState.performance.selectedTechnique, null);
  });

  it('createSessionSheetState dengan activePhase tidak valid fallback ke forethought', () => {
    const state = createSessionSheetState({ activePhase: 'evaluasi-klinis' });
    assert.equal(state.activePhase, 'forethought');
    assert.equal(state.lastValidationError, 'invalid_phase');
  });

  it('validateSessionSheetState mendeteksi struktur state rusak atau nilai di luar batas', () => {
    assert.equal(validateSessionSheetState(null).valid, false);

    const corrupted = {
      activePhase: 'salah',
      forethought: { target: 99, context: '', preparation: '', strategy: '' },
      performance: {
        selectedTechnique: 'lainnya',
        selectedCardIds: [''],
        selfMonitoring: '',
        activityResponse: '',
      },
      selfReflection: {
        reflectionNotes: '',
        whatWentWell: '',
        toImprove: '',
        nextActionPlan: 'x'.repeat(MAX_SESSION_FIELD_LENGTH + 5),
      },
    };
    const check = validateSessionSheetState(corrupted);
    assert.equal(check.valid, false);
    assert.ok(check.errors.includes('invalid_phase'));
    assert.ok(check.errors.includes('forethought.target'));
    assert.ok(check.errors.includes('performance.selectedTechnique'));
    assert.ok(check.errors.includes('performance.selectedCardIds'));
    assert.ok(check.errors.includes('selfReflection.nextActionPlan'));
  });

  it('setSelectedTechnique(null) mengosongkan teknik tanpa menghapus kartu serta buildPrintSummary aman atas input null', () => {
    let state = toggleSessionCard(setSelectedTechnique(createSessionSheetState(), 'pmr'), 'sport-mistake-recovery');
    state = setSelectedTechnique(state, null);

    assert.equal(state.performance.selectedTechnique, null);
    assert.deepEqual(state.performance.selectedCardIds, ['sport-mistake-recovery']);

    const fallbackSummary = buildPrintSummary(null, 'id');
    assert.equal(fallbackSummary.language, 'id');
    assert.equal(fallbackSummary.sections.length, 3);
    assert.equal(fallbackSummary.plainText.includes('undefined'), false);
  });
});
