import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const CURRENT_DIR = path.dirname(fileURLToPath(import.meta.url));
const SRC_ROOT = path.resolve(CURRENT_DIR, '..');
const PROJECT_ROOT = path.resolve(SRC_ROOT, '..');

function collectNonTestJsFiles(dir) {
  const results = [];
  for (const entry of readdirSync(dir)) {
    const fullPath = path.join(dir, entry);
    const stat = statSync(fullPath);
    if (stat.isDirectory()) {
      results.push(...collectNonTestJsFiles(fullPath));
    } else if (entry.endsWith('.js') && !entry.endsWith('.test.js')) {
      results.push(fullPath);
    }
  }
  return results;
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
  if (/(?:fonts\.googleapis\.com|fonts\.gstatic\.com|use\.typekit\.net|cdn\.jsdelivr\.net|unpkg\.com|cdnjs\.cloudflare\.com)/i.test(html)) {
    violations.push('referensi CDN atau font eksternal terdeteksi');
  }
  if (/\b(?:gtag|google-analytics|googletagmanager|plausible|mixpanel|amplitude|hotjar|clarity|fbq|matomo)\b/i.test(html)) {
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

describe('Fase 1 — Audit Privasi Dasar & Zero-Tracking Kerangka Awal', () => {
  it('index.html bebas script, stylesheet, gambar, iframe, font eksternal, CDN, dan pelacak', () => {
    const indexHtml = readFileSync(path.join(PROJECT_ROOT, 'index.html'), 'utf8');
    const violations = inspectHtmlZeroTracking(indexHtml);
    assert.deepEqual(violations, []);

    // Pastikan tepat satu meta author dan meta viewport tersedia
    const authorMatches = indexHtml.match(/<meta\b[^>]*\bname\s*=\s*["']author["'][^>]*>/gi) || [];
    assert.equal(authorMatches.length, 1);
    assert.ok(authorMatches[0].includes('content="Yakob Yenbiser Marindal"'));

    const viewportMatches = indexHtml.match(/<meta\b[^>]*\bname\s*=\s*["']viewport["'][^>]*>/gi) || [];
    assert.equal(viewportMatches.length, 1);

    // Pastikan script lokal ES Module dimuat dari path lokal
    assert.ok(/<script\b[^>]*type\s*=\s*["']module["'][^>]*src\s*=\s*["']\/src\/main\.js["'][^>]*>/i.test(indexHtml));
  });

  it('berkas CSS kerangka awal tidak memuat @import, font, atau aset eksternal', () => {
    const mainCss = readFileSync(path.join(SRC_ROOT, 'styles/main.css'), 'utf8');
    assert.deepEqual(inspectCssZeroTracking(mainCss), []);
  });

  it('berkas JS kerangka awal tidak memuat pemanggilan jaringan otomatis, analytics, cookie, atau web storage', () => {
    const jsFiles = collectNonTestJsFiles(SRC_ROOT);
    assert.ok(jsFiles.length >= 1, 'Minimal harus terdapat satu berkas sumber JS di src/');

    for (const filePath of jsFiles) {
      const relPath = path.relative(PROJECT_ROOT, filePath);
      const code = stripJsComments(readFileSync(filePath, 'utf8'));

      assert.equal(/\bfetch\s*\(/i.test(code), false, `${relPath} memuat fetch()`);
      assert.equal(/\bXMLHttpRequest\b/i.test(code), false, `${relPath} memuat XMLHttpRequest`);
      assert.equal(/\bsendBeacon\b/i.test(code), false, `${relPath} memuat sendBeacon`);
      assert.equal(/\b(?:WebSocket|EventSource)\b/i.test(code), false, `${relPath} memuat koneksi real-time`);
      assert.equal(/\b(?:localStorage|sessionStorage|document\.cookie)\b/i.test(code), false, `${relPath} memuat penyimpanan browser persisten/cookie`);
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

  it('package.json hanya memakai Vite sebagai devDependency langsung dan nol dependencies runtime', () => {
    const pkg = JSON.parse(readFileSync(path.join(PROJECT_ROOT, 'package.json'), 'utf8'));
    assert.equal(pkg.name, 'toolkit-regulasi-diri');
    assert.equal(pkg.private, true);
    assert.equal(pkg.type, 'module');
    assert.equal(pkg.license, 'MIT');
    assert.equal(pkg.dependencies, undefined);
    assert.deepEqual(Object.keys(pkg.devDependencies || {}), ['vite']);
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
