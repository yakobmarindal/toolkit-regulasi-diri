import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

import {
  buildSharePayload,
  CANONICAL_APP_URL,
  createShareAdapter,
} from './shareToolkit.js';

const CURRENT_DIR = path.dirname(fileURLToPath(import.meta.url));

const EXPECTED_ID_CLIPBOARD = [
  'Sedang mempersiapkan diri sebelum presentasi, ujian, atau pertandingan?',
  '',
  'Coba *Toolkit Interaktif Regulasi Diri & Ketenangan Pra-Performa* — panduan digital edukatif gratis berbasis literatur psikologi (APA 7):',
  '• Panduan Relaksasi Otot Progresif (PMR) & ritme napas',
  '• Dek kartu *Stop & Swap* untuk menata ulang self-talk',
  '• Lembar refleksi sesi 3 fase siap cetak PDF A4',
  '',
  '100% gratis, tanpa login, dan tanpa pelacakan data pribadi (privasi terjaga di perangkat Anda).',
  '',
  'Coba langsung di sini:',
  'https://toolkit-regulasi-diri.netlify.app',
].join('\n');

const EXPECTED_EN_CLIPBOARD = [
  'Preparing for a presentation, exam, or athletic competition?',
  '',
  'Try the *Interactive Self-Regulation & Pre-Performance Calm Toolkit* — a free, evidence-based educational web tool grounded in psychology literature (APA 7):',
  '• Progressive Muscle Relaxation (PMR) & slow breathing guide',
  '• Action-oriented *Stop & Swap* self-talk reframing cards',
  '• Structured 3-phase self-regulation sheet with A4 PDF export',
  '',
  '100% free, no sign-up required, and zero-tracking (runs entirely on your device).',
  '',
  'Try it here:',
  'https://toolkit-regulasi-diri.netlify.app',
].join('\n');

function createMockFallbackDocument({ execResult = true, execThrows = false } = {}) {
  const appendedNodes = [];
  const execCalls = [];
  let previousFocused = 0;
  const previousActive = {
    focus() {
      previousFocused += 1;
    },
  };

  const doc = {
    activeElement: previousActive,
    body: {
      children: appendedNodes,
      appendChild(node) {
        node.parentNode = doc.body;
        appendedNodes.push(node);
        return node;
      },
      removeChild(node) {
        const idx = appendedNodes.indexOf(node);
        if (idx >= 0) {
          appendedNodes.splice(idx, 1);
          node.parentNode = null;
        }
        return node;
      },
    },
    createElement(tag) {
      let innerHtmlUsed = false;
      const attrs = new Map();
      const el = {
        tagName: String(tag).toUpperCase(),
        value: '',
        tabIndex: 0,
        style: {},
        parentNode: null,
        selected: false,
        focused: false,
        selectionRange: null,
        setAttribute(k, v) {
          attrs.set(k, String(v));
        },
        getAttribute(k) {
          return attrs.get(k) ?? null;
        },
        focus() {
          el.focused = true;
        },
        select() {
          el.selected = true;
        },
        setSelectionRange(start, end) {
          el.selectionRange = [start, end];
        },
        remove() {
          if (el.parentNode) {
            el.parentNode.removeChild(el);
          }
        },
        get innerHTML() {
          return '';
        },
        set innerHTML(_val) {
          innerHtmlUsed = true;
          throw new Error('innerHTML dilarang pada fallback clipboard');
        },
        wasInnerHtmlUsed() {
          return innerHtmlUsed;
        },
      };
      return el;
    },
    execCommand(command) {
      execCalls.push({
        command,
        activeTextareaValue: appendedNodes[0] ? appendedNodes[0].value : null,
      });
      if (execThrows) {
        throw new Error('execCommand blocked');
      }
      return execResult;
    },
  };

  return {
    doc,
    appendedNodes,
    execCalls,
    getPreviousFocusCount: () => previousFocused,
  };
}

describe('Fitur Share Dwibahasa — buildSharePayload & createShareAdapter', () => {
  it('buildSharePayload menghasilkan payload ID persis, terbekukan, deterministik, dan tanpa duplikasi URL di text', () => {
    const payload = buildSharePayload('id');
    const repeat = buildSharePayload('id');

    assert.equal(CANONICAL_APP_URL, 'https://toolkit-regulasi-diri.netlify.app');
    assert.deepEqual(Object.keys(payload), ['title', 'text', 'url', 'clipboardText']);
    assert.equal(Object.isFrozen(payload), true);
    assert.deepEqual(payload, repeat);

    assert.equal(payload.title, 'Toolkit Interaktif Regulasi Diri & Ketenangan Pra-Performa');
    assert.equal(payload.url, CANONICAL_APP_URL);
    assert.equal(payload.clipboardText, EXPECTED_ID_CLIPBOARD);
    assert.equal(payload.text.includes(CANONICAL_APP_URL), false);
    assert.equal(payload.clipboardText, `${payload.text}\n${payload.url}`);

    const lines = payload.clipboardText.split('\n');
    assert.equal(lines[lines.length - 1], CANONICAL_APP_URL);
    assert.ok(payload.text.includes('*Toolkit Interaktif Regulasi Diri & Ketenangan Pra-Performa*'));
    assert.ok(payload.text.includes('*Stop & Swap*'));
    assert.equal((payload.text.match(/^• /gm) || []).length, 3);

    assert.throws(() => {
      // @ts-ignore — verifikasi pembekuan objek
      payload.url = 'https://example.com';
    }, TypeError);
  });

  it('buildSharePayload menghasilkan payload EN persis dengan format WhatsApp, bullet, dan URL di baris terakhir', () => {
    const payload = buildSharePayload('en');
    const repeat = buildSharePayload('en');

    assert.deepEqual(Object.keys(payload), ['title', 'text', 'url', 'clipboardText']);
    assert.equal(Object.isFrozen(payload), true);
    assert.deepEqual(payload, repeat);

    assert.equal(payload.title, 'Interactive Self-Regulation & Pre-Performance Calm Toolkit');
    assert.equal(payload.url, CANONICAL_APP_URL);
    assert.equal(payload.clipboardText, EXPECTED_EN_CLIPBOARD);
    assert.equal(payload.text.includes(CANONICAL_APP_URL), false);
    assert.equal(payload.clipboardText, `${payload.text}\n${payload.url}`);

    const lines = payload.clipboardText.split('\n');
    assert.equal(lines[lines.length - 1], CANONICAL_APP_URL);
    assert.ok(payload.text.includes('*Interactive Self-Regulation & Pre-Performance Calm Toolkit*'));
    assert.ok(payload.text.includes('*Stop & Swap*'));
    assert.equal((payload.text.match(/^• /gm) || []).length, 3);
  });

  it('buildSharePayload melakukan fallback aman ke ID untuk bahasa tidak dikenal, kosong, null, atau undefined', () => {
    const expected = buildSharePayload('id');

    for (const invalidLang of ['fr', 'ja', '', '   ', null, undefined, 42, {}]) {
      const result = buildSharePayload(invalidLang);
      assert.deepEqual(result, expected);
      assert.equal(Object.isFrozen(result), true);
      for (const value of Object.values(result)) {
        assert.equal(typeof value, 'string');
        assert.ok(value.length > 0);
      }
    }
  });

  it('mengisolasi mutlak payload dan aksi berbagi dari sessionSheet maupun data catatan pribadi', async () => {
    assert.equal(buildSharePayload.length, 1);

    const rawSource = readFileSync(path.join(CURRENT_DIR, 'shareToolkit.js'), 'utf8');
    const source = rawSource.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
    assert.equal(/\bsessionSheet\b/i.test(source), false);
    assert.equal(/\bforethought\b/i.test(source), false);
    assert.equal(/\bselfReflection\b/i.test(source), false);
    assert.equal(/\bselectedCardIds\b/i.test(source), false);
    assert.equal(/\bnavigator\b/.test(source), false);
    assert.equal(/\bdocument\b/.test(source), false);

    const fakePrivateSession = {
      forethought: { target: 'RAHASIA-TARGET-PRIBADI' },
      performance: { selfMonitoring: 'RAHASIA-DETAK-JANTUNG' },
      selfReflection: { reflectionNotes: 'RAHASIA-REFLEKSI-SESI' },
    };

    // @ts-ignore — uji isolasi bila argumen tambahan diberikan
    const payload = buildSharePayload('id', fakePrivateSession);
    const serialized = JSON.stringify(payload);
    assert.equal(serialized.includes('RAHASIA-'), false);

    const written = [];
    const shared = [];
    const adapter = createShareAdapter({
      clipboard: {
        async writeText(text) {
          written.push(text);
        },
      },
      shareFn: async (data) => {
        shared.push(data);
      },
    });

    // @ts-ignore — pastikan adapter juga mengabaikan argumen sesi tambahan
    await adapter.copyInvite('id', fakePrivateSession);
    // @ts-ignore
    await adapter.nativeShare('en', fakePrivateSession);

    assert.equal(written[0].includes('RAHASIA-'), false);
    assert.equal(JSON.stringify(shared[0]).includes('RAHASIA-'), false);
  });

  it('createShareAdapter bersifat pasif saat dibuat dan copyInvite menyalin clipboardText via Clipboard API', async () => {
    const writes = [];
    let shareCalled = 0;
    const mockDoc = createMockFallbackDocument();

    const adapter = createShareAdapter({
      clipboard: {
        async writeText(text) {
          writes.push(text);
        },
      },
      shareFn: async () => {
        shareCalled += 1;
      },
      documentObj: mockDoc.doc,
    });

    // Tidak ada efek samping saat adapter dibuat
    assert.equal(writes.length, 0);
    assert.equal(shareCalled, 0);
    assert.equal(mockDoc.execCalls.length, 0);

    const res = await adapter.copyInvite('en');
    assert.deepEqual(res, { status: 'copied', method: 'clipboard' });
    assert.equal(Object.isFrozen(res), true);
    assert.equal(writes.length, 1);
    assert.equal(writes[0], EXPECTED_EN_CLIPBOARD);
    assert.equal(mockDoc.execCalls.length, 0);
  });

  it('copyInvite memakai fallback textarea sementara yang bersih saat Clipboard API tidak ada atau ditolak', async () => {
    const mockDocNoClipboard = createMockFallbackDocument({ execResult: true });
    const adapterNoClipboard = createShareAdapter({
      clipboard: null,
      documentObj: mockDocNoClipboard.doc,
    });

    const res1 = await adapterNoClipboard.copyInvite('id');
    assert.deepEqual(res1, { status: 'copied', method: 'fallback' });
    assert.equal(mockDocNoClipboard.execCalls.length, 1);
    assert.equal(mockDocNoClipboard.execCalls[0].command, 'copy');
    assert.equal(mockDocNoClipboard.execCalls[0].activeTextareaValue, EXPECTED_ID_CLIPBOARD);
    assert.equal(mockDocNoClipboard.appendedNodes.length, 0);
    assert.equal(mockDocNoClipboard.getPreviousFocusCount(), 1);

    const mockDocRejectedClipboard = createMockFallbackDocument({ execResult: true });
    const adapterRejectedClipboard = createShareAdapter({
      clipboard: {
        async writeText() {
          throw new Error('Clipboard permission denied');
        },
      },
      documentObj: mockDocRejectedClipboard.doc,
    });

    const res2 = await adapterRejectedClipboard.copyInvite('en');
    assert.deepEqual(res2, { status: 'copied', method: 'fallback' });
    assert.equal(mockDocRejectedClipboard.execCalls[0].activeTextareaValue, EXPECTED_EN_CLIPBOARD);
    assert.equal(mockDocRejectedClipboard.appendedNodes.length, 0);
  });

  it('copyInvite mengembalikan status failed atau unsupported secara aman tanpa error tak tertangani', async () => {
    const mockDocFail = createMockFallbackDocument({ execResult: false });
    const adapterFallbackFalse = createShareAdapter({
      clipboard: null,
      documentObj: mockDocFail.doc,
    });
    assert.deepEqual(await adapterFallbackFalse.copyInvite('id'), { status: 'failed' });
    assert.equal(mockDocFail.appendedNodes.length, 0);

    const mockDocThrow = createMockFallbackDocument({ execThrows: true });
    const adapterFallbackThrow = createShareAdapter({
      clipboard: {
        async writeText() {
          throw new Error('Denied');
        },
      },
      documentObj: mockDocThrow.doc,
    });
    assert.deepEqual(await adapterFallbackThrow.copyInvite('id'), { status: 'failed' });
    assert.equal(mockDocThrow.appendedNodes.length, 0);

    const adapterClipboardFailOnly = createShareAdapter({
      clipboard: {
        async writeText() {
          throw new Error('Denied');
        },
      },
      documentObj: null,
    });
    assert.deepEqual(await adapterClipboardFailOnly.copyInvite('id'), { status: 'failed' });

    const adapterUnsupported = createShareAdapter({
      clipboard: null,
      documentObj: null,
    });
    assert.deepEqual(await adapterUnsupported.copyInvite('id'), { status: 'unsupported' });
  });

  it('nativeShare mengirim { title, text, url } tanpa URL ganda dan hanya berjalan saat dipanggil', async () => {
    const sharePayloads = [];
    const adapter = createShareAdapter({
      shareFn: async (data) => {
        sharePayloads.push(data);
      },
    });

    assert.equal(adapter.canNativeShare(), true);
    assert.equal(sharePayloads.length, 0);

    const res = await adapter.nativeShare('id');
    assert.deepEqual(res, { status: 'shared' });
    assert.equal(sharePayloads.length, 1);
    assert.deepEqual(Object.keys(sharePayloads[0]), ['title', 'text', 'url']);
    assert.equal(sharePayloads[0].title, 'Toolkit Interaktif Regulasi Diri & Ketenangan Pra-Performa');
    assert.equal(sharePayloads[0].url, CANONICAL_APP_URL);
    assert.equal(sharePayloads[0].text.includes(CANONICAL_APP_URL), false);
    assert.equal(`${sharePayloads[0].text}\n${sharePayloads[0].url}`, EXPECTED_ID_CLIPBOARD);
  });

  it('nativeShare menangani unsupported, AbortError sebagai cancelled senyap, dan error lain sebagai failed', async () => {
    const unsupportedAdapter = createShareAdapter({ shareFn: null });
    assert.equal(unsupportedAdapter.canNativeShare(), false);
    assert.deepEqual(await unsupportedAdapter.nativeShare('id'), { status: 'unsupported' });

    const abortErr = new Error('Share cancelled by user');
    abortErr.name = 'AbortError';
    const cancelAdapter = createShareAdapter({
      shareFn: async () => {
        throw abortErr;
      },
    });
    assert.deepEqual(await cancelAdapter.nativeShare('en'), { status: 'cancelled' });

    const failAdapter = createShareAdapter({
      shareFn: async () => {
        throw new Error('Unexpected OS share failure');
      },
    });
    assert.deepEqual(await failAdapter.nativeShare('en'), { status: 'failed' });
  });
});
