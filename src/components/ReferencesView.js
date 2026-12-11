/**
 * Komponen panel Referensi Ilmiah (11 sumber APA 7) & Batas Etika Non-Klinis.
 */

import {
  formatApa7Citation,
  getReferencesByModule,
  REFERENCE_MODULES,
  SCIENTIFIC_REFERENCES,
} from '../data/references.js';
import { translate } from '../i18n/i18n.js';
import { isSafeHttpUrl } from './SiteChrome.js';

const MODULE_FILTERS = Object.freeze([
  'all',
  REFERENCE_MODULES.PMR,
  REFERENCE_MODULES.STOP_SWAP,
  REFERENCE_MODULES.SESSION_SHEET,
]);

const MODULE_LABEL_KEYS = Object.freeze({
  [REFERENCE_MODULES.PMR]: 'modules.pmr.shortLabel',
  [REFERENCE_MODULES.STOP_SWAP]: 'modules.stopSwap.shortLabel',
  [REFERENCE_MODULES.SESSION_SHEET]: 'modules.sessionSheet.shortLabel',
});

/**
 * Memasang panel Referensi Ilmiah APA 7 & Batas Etika.
 *
 * @param {HTMLElement} panelEl
 * @param {ReturnType<import('../logic/appController.js').createAppController>} controller
 */
export function mountReferencesView(panelEl, controller) {
  const doc = panelEl.ownerDocument;
  panelEl.replaceChildren();

  const card = doc.createElement('section');
  card.className = 'module-card';
  card.setAttribute('aria-labelledby', 'references-heading');

  const headingEl = doc.createElement('h2');
  headingEl.id = 'references-heading';

  const introEl = doc.createElement('p');
  introEl.className = 'module-card__desc';

  const ethicsBox = doc.createElement('aside');
  ethicsBox.className = 'ethics-notice';
  const ethicsHeading = doc.createElement('h3');
  const ethicsList = doc.createElement('ul');
  ethicsList.className = 'ethics-list';
  const ethicsItems = [
    doc.createElement('li'),
    doc.createElement('li'),
    doc.createElement('li'),
    doc.createElement('li'),
  ];
  for (const li of ethicsItems) {
    ethicsList.appendChild(li);
  }
  ethicsBox.appendChild(ethicsHeading);
  ethicsBox.appendChild(ethicsList);

  const bibHeading = doc.createElement('h3');
  bibHeading.className = 'references-subheading';

  const filterGroup = doc.createElement('div');
  filterGroup.className = 'chip-group';
  filterGroup.setAttribute('role', 'group');

  const filterButtons = new Map();
  for (const modId of MODULE_FILTERS) {
    const btn = doc.createElement('button');
    btn.type = 'button';
    btn.id = `ref-filter-${modId}`;
    btn.className = 'chip-btn';
    btn.dataset.module = modId;
    filterGroup.appendChild(btn);
    filterButtons.set(modId, btn);
  }

  const refListEl = doc.createElement('ol');
  refListEl.id = 'references-list';
  refListEl.className = 'references-list';

  card.appendChild(headingEl);
  card.appendChild(introEl);
  card.appendChild(ethicsBox);
  card.appendChild(bibHeading);
  card.appendChild(filterGroup);
  card.appendChild(refListEl);
  panelEl.appendChild(card);

  function onFilterClick(event) {
    const mod = event.currentTarget && event.currentTarget.dataset
      ? event.currentTarget.dataset.module
      : null;
    if (mod) {
      controller.setReferencesModuleFilter(mod);
    }
  }

  for (const btn of filterButtons.values()) {
    btn.addEventListener('click', onFilterClick);
  }

  function update(snapshot) {
    const { i18n, referencesModuleFilter } = snapshot;

    headingEl.textContent = translate(i18n, 'ui.references.heading');
    introEl.textContent = translate(i18n, 'ui.references.intro');

    ethicsHeading.textContent = translate(i18n, 'ui.references.ethicsHeading');
    ethicsItems[0].textContent = translate(i18n, 'ui.references.voluntaryPoint');
    ethicsItems[1].textContent = translate(i18n, 'ui.references.stopAnytimePoint');
    ethicsItems[2].textContent = translate(i18n, 'ui.references.notDiagnosisPoint');
    ethicsItems[3].textContent = translate(i18n, 'ui.references.notTherapyPoint');

    bibHeading.textContent = translate(i18n, 'ui.references.bibliographyHeading');
    filterGroup.setAttribute(
      'aria-label',
      translate(i18n, 'ui.references.moduleFilterLabel'),
    );

    for (const [modId, btn] of filterButtons.entries()) {
      const isSelected = referencesModuleFilter === modId;
      btn.textContent =
        modId === 'all'
          ? translate(i18n, 'ui.references.allModulesLabel')
          : translate(i18n, MODULE_LABEL_KEYS[modId]);
      btn.setAttribute('aria-pressed', isSelected ? 'true' : 'false');
      btn.classList.toggle('is-active', isSelected);
    }

    const visibleRefs =
      referencesModuleFilter === 'all'
        ? SCIENTIFIC_REFERENCES
        : getReferencesByModule(referencesModuleFilter);

    refListEl.replaceChildren();
    for (const ref of visibleRefs) {
      const li = doc.createElement('li');
      li.className = 'reference-item';

      const citationEl = doc.createElement('p');
      citationEl.className = 'reference-item__citation';
      citationEl.textContent = formatApa7Citation(ref);

      const metaRow = doc.createElement('div');
      metaRow.className = 'reference-item__meta';

      const moduleNames = ref.modules
        .map((m) => translate(i18n, MODULE_LABEL_KEYS[m] || m))
        .join(', ');
      const mappedBadge = doc.createElement('span');
      mappedBadge.className = 'status-badge';
      mappedBadge.textContent = `${translate(i18n, 'ui.references.mappedModulesLabel')}: ${moduleNames}`;
      metaRow.appendChild(mappedBadge);

      if (ref.doi && isSafeHttpUrl(ref.doi)) {
        const doiLink = doc.createElement('a');
        doiLink.className = 'reference-item__doi-link';
        doiLink.setAttribute('href', ref.doi);
        doiLink.setAttribute('target', '_blank');
        doiLink.setAttribute('rel', 'noopener noreferrer');

        const linkText = doc.createElement('span');
        linkText.textContent = translate(i18n, 'ui.references.doiLinkLabel');
        const srText = doc.createElement('span');
        srText.className = 'sr-only';
        srText.textContent = ` ${translate(i18n, 'ui.externalLinkSrOnly')}`;

        doiLink.appendChild(linkText);
        doiLink.appendChild(srText);
        metaRow.appendChild(doiLink);
      } else {
        const noDoi = doc.createElement('span');
        noDoi.className = 'helper-note';
        noDoi.textContent = translate(i18n, 'ui.references.noDoiLabel');
        metaRow.appendChild(noDoi);
      }

      li.appendChild(citationEl);
      li.appendChild(metaRow);
      refListEl.appendChild(li);
    }
  }

  update(controller.getState());

  function destroy() {
    for (const btn of filterButtons.values()) {
      btn.removeEventListener('click', onFilterClick);
    }
  }

  return Object.freeze({ update, destroy });
}
