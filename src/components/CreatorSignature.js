/**
 * Komponen CreatorSignature untuk footer global.
 *
 * Spesifikasi wajib:
 * - Monogram inline SVG "YM" ukuran 24 x 24 px, aria-hidden="true", focusable="false",
 *   warna mengikuti variabel CSS tema proyek.
 * - Atribusi ID: "Dikembangkan oleh Yakob Yenbiser Marindal"
 * - Atribusi EN: "Developed by Yakob Yenbiser Marindal"
 * - Keterangan: "© 2026 · MIT License"
 * - Tautan pasif <a href="https://github.com/yakobmarindal" target="_blank" rel="noopener noreferrer">GitHub</a>
 */

import { getDictionary, translate } from '../i18n/i18n.js';

export const CREATOR_GITHUB_URL = 'https://github.com/yakobmarindal';

const SVG_NS = 'http://www.w3.org/2000/svg';

function escapeAttrAndText(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Menghasilkan representasi markup string CreatorSignature untuk audit unit test Node.js.
 * Seluruh data diambil dari kamus i18n terbekukan dan di-escape aman.
 *
 * @param {unknown} [i18nStateOrLang='id']
 * @returns {string}
 */
export function renderCreatorSignatureMarkup(i18nStateOrLang = 'id') {
  const dict = getDictionary(i18nStateOrLang);
  const creator = dict.creator;
  const externalSr = translate(i18nStateOrLang, 'ui.externalLinkSrOnly');

  return `<div id="creator-signature" class="creator-signature">` +
    `<div class="creator-signature__identity">` +
    `<svg id="creator-monogram-svg" class="creator-signature__monogram" width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">` +
    `<rect class="creator-signature__monogram-frame" x="0.75" y="0.75" width="22.5" height="22.5" rx="6" stroke-width="1.25" />` +
    `<text class="creator-signature__monogram-text" x="12" y="15.7" text-anchor="middle" font-size="10.2" font-weight="700" letter-spacing="-0.3">${escapeAttrAndText(creator.monogram)}</text>` +
    `</svg>` +
    `<span class="creator-signature__attribution">${escapeAttrAndText(creator.attribution)}</span>` +
    `</div>` +
    `<div class="creator-signature__meta">` +
    `<span class="creator-signature__license">${escapeAttrAndText(creator.copyrightLicense)}</span>` +
    `<span class="creator-signature__sep" aria-hidden="true">·</span>` +
    `<a id="creator-github-link" class="creator-signature__link" href="${CREATOR_GITHUB_URL}" target="_blank" rel="noopener noreferrer">` +
    `<span>${escapeAttrAndText(creator.githubLabel)}</span>` +
    `<span class="sr-only"> ${escapeAttrAndText(externalSr)}</span>` +
    `</a>` +
    `</div>` +
    `</div>`;
}

/**
 * Membangun node DOM CreatorSignature secara aman (tanpa innerHTML) beserta fungsi update i18n.
 *
 * @param {Document} doc
 * @param {unknown} initialI18nState
 */
export function createCreatorSignatureElement(doc, initialI18nState) {
  const root = doc.createElement('div');
  root.id = 'creator-signature';
  root.className = 'creator-signature';

  const identity = doc.createElement('div');
  identity.className = 'creator-signature__identity';

  const svg = doc.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('id', 'creator-monogram-svg');
  svg.setAttribute('class', 'creator-signature__monogram');
  svg.setAttribute('width', '24');
  svg.setAttribute('height', '24');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');

  const rect = doc.createElementNS(SVG_NS, 'rect');
  rect.setAttribute('class', 'creator-signature__monogram-frame');
  rect.setAttribute('x', '0.75');
  rect.setAttribute('y', '0.75');
  rect.setAttribute('width', '22.5');
  rect.setAttribute('height', '22.5');
  rect.setAttribute('rx', '6');
  rect.setAttribute('stroke-width', '1.25');

  const text = doc.createElementNS(SVG_NS, 'text');
  text.setAttribute('class', 'creator-signature__monogram-text');
  text.setAttribute('x', '12');
  text.setAttribute('y', '15.7');
  text.setAttribute('text-anchor', 'middle');
  text.setAttribute('font-size', '10.2');
  text.setAttribute('font-weight', '700');
  text.setAttribute('letter-spacing', '-0.3');

  svg.appendChild(rect);
  svg.appendChild(text);

  const attributionEl = doc.createElement('span');
  attributionEl.className = 'creator-signature__attribution';

  identity.appendChild(svg);
  identity.appendChild(attributionEl);

  const meta = doc.createElement('div');
  meta.className = 'creator-signature__meta';

  const licenseEl = doc.createElement('span');
  licenseEl.className = 'creator-signature__license';

  const sepEl = doc.createElement('span');
  sepEl.className = 'creator-signature__sep';
  sepEl.setAttribute('aria-hidden', 'true');
  sepEl.textContent = '·';

  const linkEl = doc.createElement('a');
  linkEl.id = 'creator-github-link';
  linkEl.className = 'creator-signature__link';
  linkEl.setAttribute('href', CREATOR_GITHUB_URL);
  linkEl.setAttribute('target', '_blank');
  linkEl.setAttribute('rel', 'noopener noreferrer');

  const linkLabelEl = doc.createElement('span');
  const linkSrEl = doc.createElement('span');
  linkSrEl.className = 'sr-only';

  linkEl.appendChild(linkLabelEl);
  linkEl.appendChild(linkSrEl);

  meta.appendChild(licenseEl);
  meta.appendChild(sepEl);
  meta.appendChild(linkEl);

  root.appendChild(identity);
  root.appendChild(meta);

  function update(i18nState) {
    const dict = getDictionary(i18nState);
    text.textContent = dict.creator.monogram;
    attributionEl.textContent = dict.creator.attribution;
    licenseEl.textContent = dict.creator.copyrightLicense;
    linkLabelEl.textContent = dict.creator.githubLabel;
    linkSrEl.textContent = ` ${translate(i18nState, 'ui.externalLinkSrOnly')}`;
  }

  update(initialI18nState);

  return Object.freeze({
    element: root,
    update,
  });
}
