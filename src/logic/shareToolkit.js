/**
 * Modul berbagi pesan undangan dwibahasa (ID/EN) berprinsip zero-tracking.
 *
 * Pemisahan tanggung jawab:
 * 1. buildSharePayload(language): fungsi murni & deterministik, hanya menerima kode bahasa
 *    dan menghasilkan payload statis terbekukan (Object.freeze) tanpa data sesi pengguna.
 * 2. createShareAdapter({ clipboard, shareFn, documentObj }): adapter efek samping
 *    berbasis dependency injection untuk Clipboard API (beserta fallback aman) dan Web Share API.
 *
 * Ketentuan privasi:
 * - Tidak mengimpor atau membaca sessionSheet maupun state catatan pribadi pengguna.
 * - Tidak mengakses browser global pada tingkat module load.
 * - Tidak melakukan penyalinan atau berbagi otomatis saat diimpor atau diinisialisasi.
 */

import { normalizeLanguage } from '../i18n/i18n.js';

export const CANONICAL_APP_URL = 'https://toolkit-regulasi-diri.netlify.app';

const SHARE_TEMPLATES = Object.freeze({
  id: Object.freeze({
    title: 'Toolkit Interaktif Regulasi Diri & Ketenangan Pra-Performa',
    text: [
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
    ].join('\n'),
  }),
  en: Object.freeze({
    title: 'Interactive Self-Regulation & Pre-Performance Calm Toolkit',
    text: [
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
    ].join('\n'),
  }),
});

/**
 * Membangun payload undangan berbagi statis secara murni dan deterministik.
 * Hanya menerima kode bahasa ('id' | 'en'); bahasa tak dikenal fallback ke 'id'.
 *
 * @param {unknown} language
 * @returns {Readonly<{ title: string, text: string, url: string, clipboardText: string }>}
 */
export function buildSharePayload(language) {
  const resolvedLang = normalizeLanguage(language);
  const template = SHARE_TEMPLATES[resolvedLang] || SHARE_TEMPLATES.id;
  const url = CANONICAL_APP_URL;

  return Object.freeze({
    title: template.title,
    text: template.text,
    url,
    clipboardText: `${template.text}\n${url}`,
  });
}

function canUseDocumentCopyFallback(documentObj) {
  return Boolean(
    documentObj &&
      typeof documentObj.createElement === 'function' &&
      typeof documentObj.execCommand === 'function' &&
      documentObj.body &&
      typeof documentObj.body.appendChild === 'function',
  );
}

function copyWithDocumentFallback(documentObj, textToCopy) {
  const previousActive = documentObj.activeElement || null;
  let textarea = null;

  try {
    textarea = documentObj.createElement('textarea');
    textarea.value = textToCopy;
    if (typeof textarea.setAttribute === 'function') {
      textarea.setAttribute('readonly', '');
      textarea.setAttribute('aria-hidden', 'true');
    }
    textarea.tabIndex = -1;
    if (textarea.style && typeof textarea.style === 'object') {
      textarea.style.position = 'fixed';
      textarea.style.top = '0';
      textarea.style.left = '-9999px';
      textarea.style.opacity = '0';
    }

    documentObj.body.appendChild(textarea);

    if (typeof textarea.focus === 'function') {
      textarea.focus();
    }
    if (typeof textarea.select === 'function') {
      textarea.select();
    }
    if (typeof textarea.setSelectionRange === 'function') {
      textarea.setSelectionRange(0, textToCopy.length);
    }

    const copied = documentObj.execCommand('copy') === true;
    return copied ? Object.freeze({ status: 'copied', method: 'fallback' }) : Object.freeze({ status: 'failed' });
  } catch {
    return Object.freeze({ status: 'failed' });
  } finally {
    if (textarea) {
      if (typeof textarea.remove === 'function') {
        textarea.remove();
      } else if (textarea.parentNode && typeof textarea.parentNode.removeChild === 'function') {
        textarea.parentNode.removeChild(textarea);
      } else if (documentObj.body && typeof documentObj.body.removeChild === 'function') {
        documentObj.body.removeChild(textarea);
      }
    }
    if (previousActive && typeof previousActive.focus === 'function') {
      try {
        previousActive.focus();
      } catch {
        // Abaikan bila elemen sebelumnya tidak lagi fokusabel
      }
    }
  }
}

/**
 * Membuat adapter efek samping untuk penyalinan clipboard dan Web Share API.
 * Pembuatan adapter bersifat pasif dan tidak memanggil API browser apa pun.
 *
 * @param {{
 *   clipboard?: { writeText?: (text: string) => Promise<void> | void } | null,
 *   shareFn?: ((data: { title: string, text: string, url: string }) => Promise<void> | void) | null,
 *   documentObj?: Document | null
 * }} [deps]
 */
export function createShareAdapter(deps = {}) {
  const options = deps && typeof deps === 'object' ? deps : {};
  const clipboard = options.clipboard || null;
  const shareFn = typeof options.shareFn === 'function' ? options.shareFn : null;
  const documentObj = options.documentObj || null;

  function canNativeShare() {
    return shareFn !== null;
  }

  /**
   * Menyalin pesan undangan lengkap (clipboardText) ke clipboard hanya saat dipicu pengguna.
   *
   * @param {unknown} language
   * @returns {Promise<Readonly<{ status: 'copied', method: 'clipboard' | 'fallback' } | { status: 'unsupported' | 'failed' }>>}
   */
  async function copyInvite(language) {
    const payload = buildSharePayload(language);
    const hasClipboardApi = Boolean(clipboard && typeof clipboard.writeText === 'function');

    if (hasClipboardApi) {
      try {
        await clipboard.writeText(payload.clipboardText);
        return Object.freeze({ status: 'copied', method: 'clipboard' });
      } catch {
        // Lanjut ke fallback berbasis DOM bila tersedia
      }
    }

    if (canUseDocumentCopyFallback(documentObj)) {
      return copyWithDocumentFallback(documentObj, payload.clipboardText);
    }

    return Object.freeze({ status: hasClipboardApi ? 'failed' : 'unsupported' });
  }

  /**
   * Membuka native share sheet perangkat hanya saat dipicu tindakan klik eksplisit pengguna.
   * Mengirim { title, text, url } secara terpisah agar URL tidak ganda.
   *
   * @param {unknown} language
   * @returns {Promise<Readonly<{ status: 'shared' | 'cancelled' | 'unsupported' | 'failed' }>>}
   */
  async function nativeShare(language) {
    if (!shareFn) {
      return Object.freeze({ status: 'unsupported' });
    }

    const payload = buildSharePayload(language);
    try {
      await shareFn({
        title: payload.title,
        text: payload.text,
        url: payload.url,
      });
      return Object.freeze({ status: 'shared' });
    } catch (err) {
      if (err && err.name === 'AbortError') {
        return Object.freeze({ status: 'cancelled' });
      }
      return Object.freeze({ status: 'failed' });
    }
  }

  return Object.freeze({
    canNativeShare,
    copyInvite,
    nativeShare,
  });
}
