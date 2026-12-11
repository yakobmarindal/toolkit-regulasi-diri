import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

import {
  APP_PANELS,
  createAppController,
  selectRelevantPrintReferences,
} from './appController.js';
import { createAudioEngine } from './audioEngine.js';
import { buildPrintSummary } from './sessionSheet.js';
import {
  CREATOR_GITHUB_URL,
  renderCreatorSignatureMarkup,
} from '../components/CreatorSignature.js';
import { isSafeHttpUrl } from '../components/SiteChrome.js';
import { buildPmrViewModel, formatDurationClock } from '../components/PmrView.js';
import { buildStopSwapViewModel } from '../components/StopSwapView.js';

const CURRENT_DIR = path.dirname(fileURLToPath(import.meta.url));
const SRC_ROOT = path.resolve(CURRENT_DIR, '..');

function createMockAudioFactory() {
  const created = [];
  return {
    created,
    factory() {
      const ctx = {
        state: 'running',
        currentTime: 0,
        destination: {},
        async resume() {
          ctx.state = 'running';
        },
        async suspend() {
          ctx.state = 'suspended';
        },
        async close() {
          ctx.state = 'closed';
        },
        createOscillator() {
          return {
            type: 'sine',
            frequency: { setValueAtTime() {} },
            connect() {},
            disconnect() {},
            start() {},
            stop() {},
            onended: null,
          };
        },
        createGain() {
          return {
            gain: {
              setValueAtTime() {},
              linearRampToValueAtTime() {},
              exponentialRampToValueAtTime() {},
            },
            connect() {},
            disconnect() {},
          };
        },
      };
      created.push(ctx);
      return ctx;
    },
  };
}

function createFakeTimerHarness() {
  let nextId = 1;
  const activeTimers = new Map();
  return {
    activeTimers,
    setIntervalFn(cb, ms) {
      const id = nextId++;
      activeTimers.set(id, { cb, ms });
      return id;
    },
    clearIntervalFn(id) {
      activeTimers.delete(id);
    },
    triggerAll() {
      for (const entry of [...activeTimers.values()]) {
        entry.cb();
      }
    },
  };
}

function hexToRelativeLuminance(hex) {
  const clean = hex.replace('#', '');
  const parts = [
    parseInt(clean.slice(0, 2), 16) / 255,
    parseInt(clean.slice(2, 4), 16) / 255,
    parseInt(clean.slice(4, 6), 16) / 255,
  ].map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * parts[0] + 0.7152 * parts[1] + 0.0722 * parts[2];
}

function contrastRatio(hexA, hexB) {
  const l1 = hexToRelativeLuminance(hexA);
  const l2 = hexToRelativeLuminance(hexB);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

describe('Fase 3 — Integrasi UI, Controller, CreatorSignature, & Aksesibilitas', () => {
  it('createAppController menginisialisasi panel awal pmr, bahasa id, dan audio MATI tanpa AudioContext', () => {
    const audioMock = createMockAudioFactory();
    const audioEngine = createAudioEngine({ audioContextFactory: audioMock.factory });
    const controller = createAppController({ audioEngine });

    const snap = controller.getState();
    assert.deepEqual(APP_PANELS, ['pmr', 'stop-swap', 'session-sheet', 'references']);
    assert.equal(snap.activePanel, 'pmr');
    assert.equal(snap.i18n.language, 'id');
    assert.equal(snap.audioStatus.enabled, false);
    assert.equal(snap.audioStatus.contextCreated, false);
    assert.equal(audioMock.created.length, 0);
  });

  it('navigasi empat panel berpindah bersih dan menolak nama panel tidak dikenal', () => {
    const controller = createAppController();
    for (const panel of APP_PANELS) {
      controller.setActivePanel(panel);
      assert.equal(controller.getState().activePanel, panel);
    }

    controller.setActivePanel('panel-fiktif');
    assert.equal(controller.getState().activePanel, 'references');
  });

  it('pergantian bahasa ID <-> EN mempertahankan seluruh state PMR, Stop & Swap, dan Session Sheet', () => {
    const controller = createAppController();

    controller.switchPmrMode('breathing');
    controller.startPmr();
    controller.tickPmr(2000);
    controller.toggleStopSwapCard('speaking-opening-nerves');
    controller.updateSessionForethoughtField('target', 'Berbicara dengan tempo stabil');
    controller.updateSessionPerformanceField('selfMonitoring', 'Napas lebih tenang');
    controller.updateSessionSelfReflectionField('whatWentWell', 'Pembukaan berjalan runtut');

    const beforePmr = controller.getState().pmr;
    const beforeDeck = controller.getState().stopSwap;
    const beforeSheet = controller.getState().sessionSheet;

    controller.switchLanguage('en');
    assert.equal(controller.getState().i18n.language, 'en');
    assert.deepEqual(controller.getState().pmr, beforePmr);
    assert.deepEqual(controller.getState().stopSwap, beforeDeck);
    assert.deepEqual(controller.getState().sessionSheet, beforeSheet);

    controller.switchLanguage('id');
    assert.equal(controller.getState().i18n.language, 'id');
    assert.deepEqual(controller.getState().sessionSheet, beforeSheet);
    controller.destroy();
  });

  it('applyPmrTechniqueToSession menyinkronkan mode PMR ke sessionSheet dan berpindah ke Lembar Sesi', () => {
    const timers = createFakeTimerHarness();
    const controller = createAppController({
      setIntervalFn: timers.setIntervalFn,
      clearIntervalFn: timers.clearIntervalFn,
    });

    controller.switchPmrMode('combined');
    controller.startPmr();
    assert.equal(controller.hasActiveTimer(), true);

    const snap = controller.applyPmrTechniqueToSession();
    assert.equal(snap.activePanel, 'session-sheet');
    assert.equal(snap.sessionSheet.performance.selectedTechnique, 'combined');
    assert.equal(snap.sessionSheet.activePhase, 'performance');
    assert.equal(snap.pmr.status, 'paused');
    assert.equal(controller.hasActiveTimer(), false);
  });

  it('toggleStopSwapCard dan removeSessionCard menjaga sinkronisasi dua arah dengan sessionSheet', () => {
    const controller = createAppController();

    controller.toggleStopSwapCard('sport-mistake-recovery');
    controller.toggleStopSwapCard('exam-hard-first-item');
    assert.deepEqual(controller.getState().stopSwap.selectedCardIds, [
      'sport-mistake-recovery',
      'exam-hard-first-item',
    ]);
    assert.deepEqual(controller.getState().sessionSheet.performance.selectedCardIds, [
      'sport-mistake-recovery',
      'exam-hard-first-item',
    ]);

    controller.removeSessionCard('sport-mistake-recovery');
    assert.deepEqual(controller.getState().stopSwap.selectedCardIds, ['exam-hard-first-item']);
    assert.deepEqual(controller.getState().sessionSheet.performance.selectedCardIds, [
      'exam-hard-first-item',
    ]);
  });

  it('CreatorSignature menghasilkan inline SVG YM 24x24 px, atribusi ID/EN persis, dan tautan pasif aman', () => {
    assert.equal(CREATOR_GITHUB_URL, 'https://github.com/yakobmarindal');
    const idMarkup = renderCreatorSignatureMarkup('id');
    const enMarkup = renderCreatorSignatureMarkup('en');

    for (const html of [idMarkup, enMarkup]) {
      assert.ok(html.includes('id="creator-signature"'));
      assert.ok(html.includes('id="creator-monogram-svg"'));
      assert.ok(html.includes('width="24"'));
      assert.ok(html.includes('height="24"'));
      assert.ok(html.includes('aria-hidden="true"'));
      assert.ok(html.includes('focusable="false"'));
      assert.ok(html.includes('>YM</text>'));
      assert.ok(html.includes('© 2026 · MIT License'));
      assert.ok(html.includes('href="https://github.com/yakobmarindal"'));
      assert.ok(html.includes('target="_blank"'));
      assert.ok(html.includes('rel="noopener noreferrer"'));
      assert.equal(/\bonclick\s*=/i.test(html), false);
    }

    assert.ok(idMarkup.includes('Dikembangkan oleh Yakob Yenbiser Marindal'));
    assert.ok(enMarkup.includes('Developed by Yakob Yenbiser Marindal'));
    assert.equal(isSafeHttpUrl('https://doi.org/10.1038/s41598-022-27247-y'), true);
    assert.equal(isSafeHttpUrl('javascript:alert(1)'), false);
  });

  it('Audio Cue hanya aktif lewat toggle eksplisit dan berhenti saat pause, pindah panel, atau tab tersembunyi', async () => {
    const audioMock = createMockAudioFactory();
    const audioEngine = createAudioEngine({ audioContextFactory: audioMock.factory });
    const timers = createFakeTimerHarness();
    const controller = createAppController({
      audioEngine,
      setIntervalFn: timers.setIntervalFn,
      clearIntervalFn: timers.clearIntervalFn,
    });

    assert.equal(audioMock.created.length, 0);
    await controller.toggleAudioCue();
    assert.equal(audioMock.created.length, 1);
    assert.equal(controller.getState().audioStatus.enabled, true);

    controller.startPmr();
    assert.equal(controller.hasActiveTimer(), true);

    controller.handleVisibilityHidden();
    assert.equal(controller.getState().pmr.status, 'paused');
    assert.equal(controller.hasActiveTimer(), false);

    await controller.toggleAudioCue();
    assert.equal(controller.getState().audioStatus.enabled, false);
    await controller.destroy();
  });

  it('timer tunggal mencegah timer ganda dan membersihkan listener saat destroy()', async () => {
    const timers = createFakeTimerHarness();
    const controller = createAppController({
      setIntervalFn: timers.setIntervalFn,
      clearIntervalFn: timers.clearIntervalFn,
      tickIntervalMs: 500,
    });

    let notifications = 0;
    const unsubscribe = controller.subscribe(() => {
      notifications += 1;
    });

    controller.startPmr();
    assert.equal(timers.activeTimers.size, 1);
    controller.startPmr(); // invalid while running -> tidak membuat timer kedua
    assert.equal(timers.activeTimers.size, 1);

    timers.triggerAll();
    assert.equal(controller.getState().pmr.elapsedInStepMs, 500);

    // Pindah panel menjeda PMR dan membersihkan timer sambil mempertahankan progres
    controller.setActivePanel('stop-swap');
    assert.equal(timers.activeTimers.size, 0);
    assert.equal(controller.getState().pmr.elapsedInStepMs, 500);

    unsubscribe();
    const countBeforeDestroy = notifications;
    await controller.destroy();
    controller.switchLanguage('en');
    assert.equal(notifications, countBeforeDestroy);
  });

  it('buildPmrViewModel dan buildStopSwapViewModel memformat status serta menangani input kosong', () => {
    const controller = createAppController();
    const snap = controller.getState();

    const pmrVm = buildPmrViewModel(snap.pmr, snap.i18n, snap.audioStatus, null);
    assert.equal(pmrVm.audioEnabled, false);
    assert.equal(pmrVm.stepRemainingFormatted, '00:05');
    assert.equal(formatDurationClock(61000), '01:01');
    assert.equal(formatDurationClock(-10), '00:00');

    const deckVm = buildStopSwapViewModel(snap.stopSwap, snap.i18n);
    assert.equal(deckVm.currentPosition, 1);
    assert.equal(deckVm.totalCards, 8);
    assert.ok(deckVm.activeCard);

    const emptyDeckVm = buildStopSwapViewModel(
      { ...snap.stopSwap, filteredCardIds: [], currentIndex: -1, activeCardId: null },
      snap.i18n,
    );
    assert.equal(emptyDeckVm.currentPosition, 0);
    assert.equal(emptyDeckVm.activeCard, null);
  });

  it('selectRelevantPrintReferences & buildPrintSummary menangani sesi kosong dan sesi terisi ID/EN', () => {
    const controller = createAppController();

    const emptyRefs = selectRelevantPrintReferences(controller.getState().sessionSheet);
    assert.equal(emptyRefs.length, 2);
    const emptySummaryId = buildPrintSummary(
      controller.getState().sessionSheet,
      controller.getState().i18n,
    );
    assert.equal(emptySummaryId.sections[0].entries[0].value, '(Belum diisi)');

    controller.switchPmrMode('combined');
    controller.applyPmrTechniqueToSession();
    controller.toggleStopSwapCard('speaking-opening-nerves');
    controller.updateSessionForethoughtField('target', 'Fokus kalimat pembuka');

    const filledRefs = selectRelevantPrintReferences(controller.getState().sessionSheet);
    assert.ok(filledRefs.some((r) => r.id === 'jacobson-1938-pmr'));
    assert.ok(filledRefs.some((r) => r.id === 'zaccaro-2018-breathing'));
    assert.ok(filledRefs.some((r) => r.id === 'latinjak-2019-selftalk'));

    controller.switchLanguage('en');
    const filledSummaryEn = buildPrintSummary(
      controller.getState().sessionSheet,
      controller.getState().i18n,
    );
    assert.ok(filledSummaryEn.plainText.includes('Combined PMR & Breathing Pace'));
    assert.ok(filledSummaryEn.plainText.includes('Shaky Voice in the Opening Minute'));
    assert.ok(filledSummaryEn.plainText.includes('Fokus kalimat pembuka'));
  });

  it('pasangan warna utama di src/styles/main.css memenuhi batas kontras WCAG 2.1 AA terukur', () => {
    const css = readFileSync(path.join(SRC_ROOT, 'styles/main.css'), 'utf8');
    const getVar = (name) => {
      const m = css.match(new RegExp(`${name}:\\s*(#[0-9a-fA-F]{6})`));
      assert.ok(m, `Variabel CSS ${name} wajib terdefinisi`);
      return m[1];
    };

    const bg = getVar('--color-bg');
    const surface = getVar('--color-surface');
    const subtle = getVar('--color-surface-subtle');
    const textPrimary = getVar('--color-text-primary');
    const textSecondary = getVar('--color-text-secondary');
    const textMuted = getVar('--color-text-muted');
    const accent = getVar('--color-accent');
    const onAccent = getVar('--color-on-accent');
    const borderStrong = getVar('--color-border-strong');
    const noticeBg = getVar('--color-notice-bg');
    const noticeHeading = getVar('--color-notice-heading');
    const selectedBg = getVar('--color-selected-bg');
    const selectedText = getVar('--color-selected-text');

    assert.ok(contrastRatio(textPrimary, bg) >= 4.5);
    assert.ok(contrastRatio(textPrimary, surface) >= 4.5);
    assert.ok(contrastRatio(textPrimary, subtle) >= 4.5);
    assert.ok(contrastRatio(textSecondary, surface) >= 4.5);
    assert.ok(contrastRatio(textMuted, surface) >= 4.5);
    assert.ok(contrastRatio(onAccent, accent) >= 4.5);
    assert.ok(contrastRatio(noticeHeading, noticeBg) >= 4.5);
    assert.ok(contrastRatio(selectedText, selectedBg) >= 4.5);
    assert.ok(contrastRatio(borderStrong, surface) >= 3.0);
  });
});
