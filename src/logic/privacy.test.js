import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const CURRENT_DIR = path.dirname(fileURLToPath(import.meta.url));
const SRC_ROOT = path.resolve(CURRENT_DIR, '..');
const PROJECT_ROOT = path.resolve(SRC_ROOT, '..');

function collectFilesRecursive(dir, predicate) {
  const results = [];
  if (!existsSync(dir)) {
    return results;
  }
  for (const entry of readdirSync(dir)) {
    const fullPath = path.join(dir, entry);
    const stat = statSync(fullPath);
    if (stat.isDirectory()) {
      results.push(...collectFilesRecursive(fullPath, predicate));
    } else if (predicate(fullPath, entry)) {
      results.push(fullPath);
    }
  }
  return results;
}

function collectProductionJsFiles(dir) {
  return collectFilesRecursive(
    dir,
    (_fullPath, entry) => entry.endsWith('.js') && !entry.endsWith('.test.js'),
  );
}

function stripJsComments(source) {
  return source
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/^\s*\/\/.*$/gm, '');
}

/**
 * Mengaudit markup HTML terhadap kebijakan zero-tracking dan nol resource eksternal otomatis.
 * Tautan pasif <a href="https://..."> sengaja dikecualikan agar tautan profil yang hanya
 * terbuka lewat klik pengguna (mis. CreatorSignature pada fase berikutnya) tetap diizinkan.
 *
 * @param {string} html
 * @returns {string[]} daftar pelanggaran yang terdeteksi
 */
export function inspectHtmlZeroTracking(html) {
  const violations = [];

  if (/<script\b[^>]*\bsrc\s*=\s*["']\s*(?:https?:|\/\/)/i.test(html)) {
    violations.push('script eksternal terdeteksi');
  }
  if (
    /<link\b[^>]*\brel\s*=\s*["'][^"']*\bstylesheet\b[^"']*["'][^>]*\bhref\s*=\s*["']\s*(?:https?:|\/\/)/i.test(
      html,
    ) ||
    /<link\b[^>]*\bhref\s*=\s*["']\s*(?:https?:|\/\/)[^"']*["'][^>]*\brel\s*=\s*["'][^"']*\bstylesheet\b/i.test(
      html,
    )
  ) {
    violations.push('stylesheet eksternal terdeteksi');
  }
  if (/<img\b[^>]*\bsrc\s*=\s*["']\s*(?:https?:|\/\/)/i.test(html)) {
    violations.push('gambar eksternal terdeteksi');
  }
  if (/<(?:iframe|object|embed)\b/i.test(html)) {
    violations.push('elemen iframe/object/embed terdeteksi');
  }
  if (/<(?:audio|video|source)\b[^>]*\bsrc\s*=\s*["']\s*(?:https?:|\/\/)/i.test(html)) {
    violations.push('media audio/video eksternal terdeteksi');
  }
  if (
    /<link\b[^>]*\brel\s*=\s*["'][^"']*\b(?:preconnect|dns-prefetch|preload|prefetch|modulepreload)\b[^"']*["'][^>]*\bhref\s*=\s*["']\s*(?:https?:|\/\/)/i.test(
      html,
    ) ||
    /<link\b[^>]*\bhref\s*=\s*["']\s*(?:https?:|\/\/)[^"']*["'][^>]*\brel\s*=\s*["'][^"']*\b(?:preconnect|dns-prefetch|preload|prefetch|modulepreload)\b/i.test(
      html,
    )
  ) {
    violations.push('hint koneksi otomatis eksternal terdeteksi');
  }
  if (
    /(?:fonts\.googleapis\.com|fonts\.gstatic\.com|use\.typekit\.net|cdn\.jsdelivr\.net|unpkg\.com|cdnjs\.cloudflare\.com)/i.test(
      html,
    )
  ) {
    violations.push('referensi CDN atau font eksternal terdeteksi');
  }
  if (
    /\b(?:gtag|google-analytics|googletagmanager|plausible|mixpanel|amplitude|hotjar|clarity|fbq|matomo)\b/i.test(
      html,
    )
  ) {
    violations.push('skrip atau penanda analytics terdeteksi');
  }

  return violations;
}

/**
 * Mengaudit CSS terhadap pemuatan resource eksternal (@import atau url eksternal).
 *
 * @param {string} css
 * @returns {string[]} daftar pelanggaran yang terdeteksi
 */
export function inspectCssZeroTracking(css) {
  const violations = [];
  if (/@import\b[^;]*(?:https?:|\/\/)/i.test(css)) {
    violations.push('@import eksternal di CSS terdeteksi');
  }
  if (/url\(\s*['"]?\s*(?:https?:|\/\/)/i.test(css)) {
    violations.push('url() eksternal di CSS terdeteksi');
  }
  if (/@font-face\b[\s\S]*?url\(\s*['"]?\s*(?:https?:|\/\/)/i.test(css)) {
    violations.push('@font-face eksternal di CSS terdeteksi');
  }
  return violations;
}

describe('Fase 1 & Fase 2 — Audit Privasi, Penyimpanan, Jaringan, & Zero-Tracking', () => {
  it('index.html bebas script, stylesheet, gambar, iframe, font eksternal, CDN, dan pelacak', () => {
    const indexHtml = readFileSync(path.join(PROJECT_ROOT, 'index.html'), 'utf8');
    assert.deepEqual(inspectHtmlZeroTracking(indexHtml), []);

    const authorMatches = indexHtml.match(/<meta\b[^>]*\bname\s*=\s*["']author["'][^>]*>/gi) || [];
    assert.equal(authorMatches.length, 1);
    assert.ok(authorMatches[0].includes('content="Yakob Yenbiser Marindal"'));

    const viewportMatches = indexHtml.match(/<meta\b[^>]*\bname\s*=\s*["']viewport["'][^>]*>/gi) || [];
    assert.equal(viewportMatches.length, 1);

    assert.ok(
      /<script\b[^>]*type\s*=\s*["']module["'][^>]*src\s*=\s*["']\/src\/main\.js["'][^>]*>/i.test(
        indexHtml,
      ),
    );
  });

  it('berkas CSS tidak memuat @import, font, atau aset eksternal', () => {
    const mainCss = readFileSync(path.join(SRC_ROOT, 'styles/main.css'), 'utf8');
    assert.deepEqual(inspectCssZeroTracking(mainCss), []);
  });

  it('seluruh berkas produksi pada src/i18n/, src/data/, src/logic/, dan src/main.js diaudit lengkap', () => {
    const productionFiles = collectProductionJsFiles(SRC_ROOT).map((filePath) =>
      path.relative(PROJECT_ROOT, filePath).replace(/\\/g, '/'),
    );

    const expectedModules = [
      'src/i18n/en.js',
      'src/i18n/i18n.js',
      'src/i18n/id.js',
      'src/data/references.js',
      'src/data/stopSwapCards.js',
      'src/logic/audioEngine.js',
      'src/logic/pmrEngine.js',
      'src/logic/sessionSheet.js',
      'src/logic/stopSwap.js',
      'src/main.js',
    ];

    for (const expected of expectedModules) {
      assert.ok(productionFiles.includes(expected), `Berkas produksi ${expected} harus ada dan diaudit`);
    }
  });

  it('seluruh modul produksi bebas penyimpanan persisten (localStorage, sessionStorage, cookie, IndexedDB, Cache API)', () => {
    const jsFiles = collectProductionJsFiles(SRC_ROOT);

    for (const filePath of jsFiles) {
      const relPath = path.relative(PROJECT_ROOT, filePath);
      const code = stripJsComments(readFileSync(filePath, 'utf8'));

      assert.equal(/\blocalStorage\b/i.test(code), false, `${relPath} memuat localStorage`);
      assert.equal(/\bsessionStorage\b/i.test(code), false, `${relPath} memuat sessionStorage`);
      assert.equal(/\bdocument\.cookie\b/i.test(code), false, `${relPath} memuat document.cookie`);
      assert.equal(/\bindexedDB\b/i.test(code), false, `${relPath} memuat indexedDB`);
      assert.equal(/\bcaches\.(?:open|match|put|add|addAll)\b/i.test(code), false, `${relPath} memuat Cache API`);
    }
  });

  it('seluruh modul produksi bebas pemanggilan jaringan, import URL eksternal, dan analytics', () => {
    const jsFiles = collectProductionJsFiles(SRC_ROOT);

    for (const filePath of jsFiles) {
      const relPath = path.relative(PROJECT_ROOT, filePath);
      const code = stripJsComments(readFileSync(filePath, 'utf8'));

      assert.equal(/\bfetch\s*\(/i.test(code), false, `${relPath} memuat fetch()`);
      assert.equal(/\bXMLHttpRequest\b/i.test(code), false, `${relPath} memuat XMLHttpRequest`);
      assert.equal(/\bsendBeacon\b/i.test(code), false, `${relPath} memuat sendBeacon`);
      assert.equal(/\b(?:WebSocket|EventSource)\b/i.test(code), false, `${relPath} memuat WebSocket/EventSource`);
      assert.equal(
        /\bimport\s+[\s\S]*?from\s*["']https?:\/\//i.test(code) || /\bimport\s*\(\s*["']https?:\/\//i.test(code),
        false,
        `${relPath} mengimpor modul eksternal via URL`,
      );
      assert.equal(
        /\b(?:gtag|google-analytics|googletagmanager|plausible|mixpanel|amplitude|hotjar|clarity|fbq|matomo)\b/i.test(
          code,
        ),
        false,
        `${relPath} memuat penanda analytics`,
      );
      assert.deepEqual(inspectHtmlZeroTracking(code), [], `${relPath} memuat markup resource eksternal`);
    }
  });

  it('Web Audio API hanya berada pada audioEngine.js, tanpa file audio eksternal dan tanpa autoplay saat import', async () => {
    const jsFiles = collectProductionJsFiles(SRC_ROOT);

    for (const filePath of jsFiles) {
      const relPath = path.relative(PROJECT_ROOT, filePath).replace(/\\/g, '/');
      const code = stripJsComments(readFileSync(filePath, 'utf8'));

      assert.equal(/\.(?:mp3|wav|ogg|m4a|aac)\b/i.test(code), false, `${relPath} mereferensikan berkas audio`);
      assert.equal(/\bnew\s+Audio\s*\(/i.test(code), false, `${relPath} memakai HTMLAudioElement`);
      if (relPath !== 'src/logic/audioEngine.js') {
        assert.equal(
          /\b(?:AudioContext|webkitAudioContext)\b/.test(code),
          false,
          `${relPath} tidak boleh mengakses AudioContext langsung`,
        );
      }
    }

    const { createAudioEngine } = await import('./audioEngine.js');
    const engine = createAudioEngine();
    assert.equal(engine.getStatus().enabled, false);
    assert.equal(engine.getStatus().contextCreated, false);
  });

  it('URL teks (DOI pada references.js & GitHub pada i18n) tidak menimbulkan false positive koneksi jaringan', () => {
    const refsCode = readFileSync(path.join(SRC_ROOT, 'data/references.js'), 'utf8');
    const idCode = readFileSync(path.join(SRC_ROOT, 'i18n/id.js'), 'utf8');

    assert.ok(refsCode.includes('https://doi.org/10.1038/s41598-022-27247-y'));
    assert.ok(idCode.includes('https://github.com/yakobmarindal'));
    assert.deepEqual(inspectHtmlZeroTracking(refsCode), []);
    assert.deepEqual(inspectHtmlZeroTracking(idCode), []);
  });

  it('package.json mempertahankan Vite sebagai satu-satunya devDependency langsung dan src/main.js tetap ringan', () => {
    const pkg = JSON.parse(readFileSync(path.join(PROJECT_ROOT, 'package.json'), 'utf8'));
    assert.equal(pkg.name, 'toolkit-regulasi-diri');
    assert.equal(pkg.private, true);
    assert.equal(pkg.type, 'module');
    assert.equal(pkg.license, 'MIT');
    assert.equal(pkg.dependencies, undefined);
    assert.deepEqual(Object.keys(pkg.devDependencies || {}), ['vite']);

    const mainJs = readFileSync(path.join(SRC_ROOT, 'main.js'), 'utf8');
    assert.equal(mainJs.includes('pmrEngine'), false);
    assert.equal(mainJs.includes('audioEngine'), false);
    assert.equal(mainJs.includes('stopSwap'), false);
    assert.equal(mainJs.includes('sessionSheet'), false);
  });

  it('kebijakan audit membedakan tautan eksternal pasif <a> dari resource eksternal otomatis', () => {
    const passiveAnchor =
      '<a id="creator-github-link" href="https://github.com/yakobmarindal" target="_blank" rel="noopener noreferrer">GitHub</a>';
    assert.deepEqual(inspectHtmlZeroTracking(passiveAnchor), []);

    assert.ok(inspectHtmlZeroTracking('<script src="https://example.com/tracker.js"></script>').length > 0);
    assert.ok(inspectHtmlZeroTracking('<img src="https://example.com/pixel.gif" alt="" />').length > 0);
    assert.ok(inspectHtmlZeroTracking('<iframe src="https://example.com/embed"></iframe>').length > 0);
    assert.ok(
      inspectHtmlZeroTracking('<link rel="stylesheet" href="https://example.com/style.css" />').length > 0,
    );
    assert.ok(
      inspectHtmlZeroTracking('<link rel="preconnect" href="https://fonts.googleapis.com" />').length > 0,
    );

    assert.ok(inspectCssZeroTracking('@import url("https://example.com/font.css");').length > 0);
    assert.ok(inspectCssZeroTracking('.hero { background: url("https://example.com/bg.png"); }').length > 0);
  });
});
