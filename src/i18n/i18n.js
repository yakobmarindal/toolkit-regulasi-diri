/**
 * Pengelola bahasa dwibahasa (ID | EN) berbasis state eksplisit di memori (in-memory).
 *
 * Ketentuan:
 * - Bahasa default adalah 'id'; bahasa tak dikenal otomatis fallback ke 'id'.
 * - Tidak menyimpan state di localStorage, sessionStorage, cookie, atau global tersembunyi.
 * - Tidak memengaruhi data sesi pengguna saat bahasa diubah.
 */

import { id } from './id.js';
import { en } from './en.js';

export const DEFAULT_LANGUAGE = 'id';
export const SUPPORTED_LANGUAGES = Object.freeze(['id', 'en']);

export const DICTIONARIES = Object.freeze({
  id,
  en,
});

/**
 * Memeriksa apakah kode bahasa didukung oleh sistem i18n.
 *
 * @param {unknown} language
 * @returns {boolean}
 */
export function isSupportedLanguage(language) {
  return typeof language === 'string' && SUPPORTED_LANGUAGES.includes(language);
}

/**
 * Menormalkan kode bahasa dan melakukan fallback aman ke 'id'.
 *
 * @param {unknown} language
 * @returns {'id' | 'en'}
 */
export function normalizeLanguage(language) {
  return isSupportedLanguage(language) ? language : DEFAULT_LANGUAGE;
}

/**
 * Membuat state awal i18n yang terisolasi di memori.
 *
 * @param {unknown} [initialLanguage=DEFAULT_LANGUAGE]
 * @returns {Readonly<{ language: 'id' | 'en', fallbackLanguage: 'id', lastValidationError: string | null }>}
 */
export function createI18nState(initialLanguage = DEFAULT_LANGUAGE) {
  const valid = initialLanguage === undefined || isSupportedLanguage(initialLanguage);
  return Object.freeze({
    language: normalizeLanguage(initialLanguage),
    fallbackLanguage: DEFAULT_LANGUAGE,
    lastValidationError: valid ? null : 'invalid_language',
  });
}

/**
 * Menghasilkan state i18n baru dengan bahasa yang diperbarui tanpa memutasi state lama.
 * Bahasa yang tidak dikenal fallback ke 'id' dengan penanda validasi non-destruktif.
 *
 * @param {ReturnType<typeof createI18nState> | null | undefined} state
 * @param {unknown} language
 * @returns {ReturnType<typeof createI18nState>}
 */
export function setLanguage(state, language) {
  const baseState = state && typeof state === 'object' ? state : createI18nState();
  const valid = isSupportedLanguage(language);
  const nextLanguage = normalizeLanguage(language);

  return Object.freeze({
    language: nextLanguage,
    fallbackLanguage: baseState.fallbackLanguage || DEFAULT_LANGUAGE,
    lastValidationError: valid ? null : 'invalid_language',
  });
}

/**
 * Mengembalikan kamus lengkap untuk state i18n atau kode bahasa tertentu.
 *
 * @param {ReturnType<typeof createI18nState> | unknown} [stateOrLanguage]
 * @returns {typeof id}
 */
export function getDictionary(stateOrLanguage) {
  const rawLang =
    stateOrLanguage && typeof stateOrLanguage === 'object'
      ? stateOrLanguage.language
      : stateOrLanguage;
  const resolved = normalizeLanguage(rawLang);
  return DICTIONARIES[resolved] || DICTIONARIES[DEFAULT_LANGUAGE];
}

function lookupPath(dictionary, keyPath) {
  if (!dictionary || typeof keyPath !== 'string' || keyPath.trim() === '') {
    return undefined;
  }

  const segments = keyPath.split('.');
  let cursor = dictionary;

  for (const segment of segments) {
    if (
      cursor === null ||
      cursor === undefined ||
      typeof cursor !== 'object' ||
      !Object.prototype.hasOwnProperty.call(cursor, segment)
    ) {
      return undefined;
    }
    cursor = cursor[segment];
  }

  return cursor;
}

function interpolate(template, params) {
  if (!params || typeof params !== 'object') {
    return template;
  }

  return template.replace(/\{([a-zA-Z0-9_]+)\}/g, (match, token) => {
    if (!Object.prototype.hasOwnProperty.call(params, token)) {
      return match;
    }
    const value = params[token];
    return value === null || value === undefined ? match : String(value);
  });
}

/**
 * Menerjemahkan kunci bertitik berdasarkan state i18n aktif.
 * Jika kunci tidak ditemukan pada bahasa aktif, fallback ke kamus 'id'.
 * Tidak pernah mengembalikan undefined.
 *
 * @param {ReturnType<typeof createI18nState> | unknown} stateOrLanguage
 * @param {string} key
 * @param {Record<string, string | number> | null} [params=null]
 * @returns {string}
 */
export function translate(stateOrLanguage, key, params = null) {
  if (typeof key !== 'string' || key.trim() === '') {
    return '';
  }

  const rawLang =
    stateOrLanguage && typeof stateOrLanguage === 'object'
      ? stateOrLanguage.language
      : stateOrLanguage;
  const activeLanguage = normalizeLanguage(rawLang);

  let value = lookupPath(DICTIONARIES[activeLanguage], key);
  if (typeof value !== 'string' || value.trim() === '') {
    value = lookupPath(DICTIONARIES[DEFAULT_LANGUAGE], key);
  }

  if (typeof value !== 'string' || value.trim() === '') {
    return key;
  }

  return interpolate(value, params);
}

/**
 * Mengumpulkan seluruh leaf key bertitik dari sebuah objek kamus untuk verifikasi paritas.
 *
 * @param {Record<string, unknown>} dictionary
 * @param {string} [prefix='']
 * @returns {string[]}
 */
export function collectLeafKeys(dictionary, prefix = '') {
  const keys = [];
  if (!dictionary || typeof dictionary !== 'object') {
    return keys;
  }

  for (const [key, value] of Object.entries(dictionary)) {
    const nextPath = prefix ? `${prefix}.${key}` : key;
    if (value !== null && typeof value === 'object' && !Array.isArray(value)) {
      keys.push(...collectLeafKeys(value, nextPath));
    } else {
      keys.push(nextPath);
    }
  }

  return keys.sort();
}
