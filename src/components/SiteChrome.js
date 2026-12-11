/**
 * Komponen chrome global (SiteHeader dan SiteFooter) berbasis DOM aman tanpa innerHTML.
 * Mengelola judul produk, pengalih bahasa ID | EN, navigasi 4 tab ARIA aksesibel,
 * serta footer global yang memuat CreatorSignature YM.
 */

import { getDictionary, translate } from '../i18n/i18n.js';
import { APP_PANELS } from '../logic/appController.js';
import { buildSharePayload, createShareAdapter } from '../logic/shareToolkit.js';
import { createCreatorSignatureElement } from './CreatorSignature.js';

const PANEL_I18N_KEYS = Object.freeze({
  pmr: 'ui.panels.pmr',
  'stop-swap': 'ui.panels.stopSwap',
  'session-sheet': 'ui.panels.sessionSheet',
  references: 'ui.panels.references',
});

/**
 * Memvalidasi apakah URL hanya memakai skema http/https yang aman untuk tautan pasif.
 *
 * @param {unknown} url
 * @returns {boolean}
 */
export function isSafeHttpUrl(url) {
  if (typeof url !== 'string' || url.trim() === '') {
    return false;
  }
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

/**
 * Memasang header global dengan pengalih bahasa ID | EN, kontrol berbagi dwibahasa,
 * dan 4 tab panel aksesibel. Elemen kontrol dipertahankan in-place agar fokus keyboard
 * tidak hilang saat bahasa berganti.
 *
 * @param {HTMLElement} headerEl
 * @param {ReturnType<import('../logic/appController.js').createAppController>} controller
 * @param {{ shareAdapter?: ReturnType<typeof createShareAdapter> }} [options]
 */
export function mountSiteHeader(headerEl, controller, options = {}) {
  const doc = headerEl.ownerDocument;
  const shareAdapter =
    options && options.shareAdapter && typeof options.shareAdapter === 'object'
      ? options.shareAdapter
      : createShareAdapter();
  const supportsNativeShare =
    typeof shareAdapter.canNativeShare === 'function' && shareAdapter.canNativeShare();

  headerEl.replaceChildren();

  let isShareOpen = false;
  let feedbackState = null;
  let destroyed = false;

  const inner = doc.createElement('div');
  inner.className = 'container site-header__inner';

  const topRow = doc.createElement('div');
  topRow.className = 'site-header__top';

  const brand = doc.createElement('div');
  brand.className = 'site-brand';

  const eyebrowEl = doc.createElement('span');
  eyebrowEl.className = 'site-brand__eyebrow';

  const titleEl = doc.createElement('h1');
  titleEl.className = 'site-brand__title';

  const taglineEl = doc.createElement('p');
  taglineEl.className = 'site-brand__tagline';

  brand.appendChild(eyebrowEl);
  brand.appendChild(titleEl);
  brand.appendChild(taglineEl);

  const headerActions = doc.createElement('div');
  headerActions.className = 'site-header__actions';
  headerActions.setAttribute('role', 'group');

  const langGroup = doc.createElement('div');
  langGroup.className = 'lang-switcher';
  langGroup.setAttribute('role', 'group');

  const idBtn = doc.createElement('button');
  idBtn.type = 'button';
  idBtn.id = 'lang-btn-id';
  idBtn.className = 'lang-switcher__btn';
  idBtn.textContent = 'ID';

  const divider = doc.createElement('span');
  divider.className = 'lang-switcher__divider';
  divider.setAttribute('aria-hidden', 'true');
  divider.textContent = '|';

  const enBtn = doc.createElement('button');
  enBtn.type = 'button';
  enBtn.id = 'lang-btn-en';
  enBtn.className = 'lang-switcher__btn';
  enBtn.textContent = 'EN';

  langGroup.appendChild(idBtn);
  langGroup.appendChild(divider);
  langGroup.appendChild(enBtn);

  const shareToggleBtn = doc.createElement('button');
  shareToggleBtn.type = 'button';
  shareToggleBtn.id = 'share-toggle-btn';
  shareToggleBtn.className = 'btn btn--secondary btn--sm share-toggle-btn';
  shareToggleBtn.setAttribute('aria-expanded', 'false');
  shareToggleBtn.setAttribute('aria-controls', 'share-panel');

  headerActions.appendChild(langGroup);
  headerActions.appendChild(shareToggleBtn);

  topRow.appendChild(brand);
  topRow.appendChild(headerActions);

  const sharePanel = doc.createElement('section');
  sharePanel.id = 'share-panel';
  sharePanel.className = 'share-panel';
  sharePanel.setAttribute('aria-labelledby', 'share-panel-title');
  sharePanel.hidden = true;

  const sharePanelHeader = doc.createElement('div');
  sharePanelHeader.className = 'share-panel__header';

  const shareTitleEl = doc.createElement('h2');
  shareTitleEl.id = 'share-panel-title';
  shareTitleEl.className = 'share-panel__title';

  const shareCloseBtn = doc.createElement('button');
  shareCloseBtn.type = 'button';
  shareCloseBtn.id = 'share-close-btn';
  shareCloseBtn.className = 'btn btn--ghost btn--sm share-panel__close';

  sharePanelHeader.appendChild(shareTitleEl);
  sharePanelHeader.appendChild(shareCloseBtn);

  const shareDescEl = doc.createElement('p');
  shareDescEl.id = 'share-panel-desc';
  shareDescEl.className = 'share-panel__desc';

  const sharePreviewGroup = doc.createElement('div');
  sharePreviewGroup.className = 'share-panel__preview-group';

  const sharePreviewLabel = doc.createElement('label');
  sharePreviewLabel.className = 'share-panel__label';
  sharePreviewLabel.setAttribute('for', 'share-preview-textarea');

  const sharePreviewTextarea = doc.createElement('textarea');
  sharePreviewTextarea.id = 'share-preview-textarea';
  sharePreviewTextarea.className = 'share-panel__preview';
  sharePreviewTextarea.readOnly = true;
  sharePreviewTextarea.setAttribute('readonly', '');
  sharePreviewTextarea.setAttribute('rows', '10');

  sharePreviewGroup.appendChild(sharePreviewLabel);
  sharePreviewGroup.appendChild(sharePreviewTextarea);

  const sharePrivacyEl = doc.createElement('p');
  sharePrivacyEl.id = 'share-privacy-note';
  sharePrivacyEl.className = 'share-panel__privacy';

  const shareActionsRow = doc.createElement('div');
  shareActionsRow.className = 'share-panel__actions';

  const shareCopyBtn = doc.createElement('button');
  shareCopyBtn.type = 'button';
  shareCopyBtn.id = 'share-copy-btn';
  shareCopyBtn.className = 'btn btn--primary';

  shareActionsRow.appendChild(shareCopyBtn);

  let shareNativeBtn = null;
  if (supportsNativeShare) {
    shareNativeBtn = doc.createElement('button');
    shareNativeBtn.type = 'button';
    shareNativeBtn.id = 'share-native-btn';
    shareNativeBtn.className = 'btn btn--accent-outline';
    shareActionsRow.appendChild(shareNativeBtn);
  }

  const shareFeedbackEl = doc.createElement('p');
  shareFeedbackEl.id = 'share-feedback';
  shareFeedbackEl.className = 'share-panel__feedback';
  shareFeedbackEl.setAttribute('role', 'status');
  shareFeedbackEl.setAttribute('aria-live', 'polite');
  shareFeedbackEl.hidden = true;

  sharePanel.appendChild(sharePanelHeader);
  sharePanel.appendChild(shareDescEl);
  sharePanel.appendChild(sharePreviewGroup);
  sharePanel.appendChild(sharePrivacyEl);
  sharePanel.appendChild(shareActionsRow);
  sharePanel.appendChild(shareFeedbackEl);

  const navEl = doc.createElement('nav');
  navEl.className = 'site-nav';

  const tablistEl = doc.createElement('div');
  tablistEl.className = 'site-tabs';
  tablistEl.setAttribute('role', 'tablist');

  const tabButtons = new Map();
  for (const panelId of APP_PANELS) {
    const tabBtn = doc.createElement('button');
    tabBtn.type = 'button';
    tabBtn.id = `tab-${panelId}`;
    tabBtn.className = 'site-tabs__btn';
    tabBtn.setAttribute('role', 'tab');
    tabBtn.setAttribute('aria-controls', `panel-${panelId}`);
    tabBtn.dataset.panel = panelId;
    tablistEl.appendChild(tabBtn);
    tabButtons.set(panelId, tabBtn);
  }

  navEl.appendChild(tablistEl);
  inner.appendChild(topRow);
  inner.appendChild(sharePanel);
  inner.appendChild(navEl);
  headerEl.appendChild(inner);

  function renderShareFeedback(i18nState) {
    shareFeedbackEl.classList.remove('is-success', 'is-warning');
    if (!feedbackState) {
      shareFeedbackEl.textContent = '';
      shareFeedbackEl.hidden = true;
      return;
    }

    if (feedbackState === 'copied') {
      shareFeedbackEl.textContent = translate(i18nState, 'ui.share.copySuccess');
      shareFeedbackEl.classList.add('is-success');
    } else if (feedbackState === 'copy-manual') {
      shareFeedbackEl.textContent = translate(i18nState, 'ui.share.copyManualFallback');
      shareFeedbackEl.classList.add('is-warning');
    } else if (feedbackState === 'shared') {
      shareFeedbackEl.textContent = translate(i18nState, 'ui.share.nativeShareSuccess');
      shareFeedbackEl.classList.add('is-success');
    } else if (feedbackState === 'share-error') {
      shareFeedbackEl.textContent = translate(i18nState, 'ui.share.nativeShareError');
      shareFeedbackEl.classList.add('is-warning');
    }
    shareFeedbackEl.hidden = false;
  }

  function syncShareDisclosure() {
    sharePanel.hidden = !isShareOpen;
    shareToggleBtn.setAttribute('aria-expanded', isShareOpen ? 'true' : 'false');
    shareToggleBtn.classList.toggle('is-active', isShareOpen);
  }

  function closeSharePanel({ restoreFocus = false } = {}) {
    isShareOpen = false;
    feedbackState = null;
    syncShareDisclosure();
    renderShareFeedback(controller.getState().i18n);
    if (restoreFocus && typeof shareToggleBtn.focus === 'function') {
      shareToggleBtn.focus();
    }
  }

  function onShareToggleClick() {
    if (isShareOpen) {
      closeSharePanel({ restoreFocus: false });
      return;
    }
    isShareOpen = true;
    feedbackState = null;
    syncShareDisclosure();
    update(controller.getState());
  }

  function onShareCloseClick() {
    closeSharePanel({ restoreFocus: true });
  }

  function onDocumentKeyDown(event) {
    if (isShareOpen && event && event.key === 'Escape') {
      if (typeof event.preventDefault === 'function') {
        event.preventDefault();
      }
      closeSharePanel({ restoreFocus: true });
    }
  }

  async function onShareCopyClick() {
    const i18nState = controller.getState().i18n;
    const result = await shareAdapter.copyInvite(i18nState.language);
    if (destroyed || !isShareOpen) {
      return;
    }
    feedbackState = result && result.status === 'copied' ? 'copied' : 'copy-manual';
    renderShareFeedback(controller.getState().i18n);
  }

  async function onShareNativeClick() {
    const i18nState = controller.getState().i18n;
    const result = await shareAdapter.nativeShare(i18nState.language);
    if (destroyed || !isShareOpen) {
      return;
    }
    if (result && result.status === 'shared') {
      feedbackState = 'shared';
    } else if (result && result.status === 'cancelled') {
      feedbackState = null;
    } else {
      feedbackState = 'share-error';
    }
    renderShareFeedback(controller.getState().i18n);
  }

  function onIdClick() {
    controller.switchLanguage('id');
  }

  function onEnClick() {
    controller.switchLanguage('en');
  }

  function onTabClick(event) {
    const btn = event.currentTarget;
    if (btn && btn.dataset && btn.dataset.panel) {
      controller.setActivePanel(btn.dataset.panel);
    }
  }

  function onTabKeyDown(event) {
    const currentPanel = event.currentTarget && event.currentTarget.dataset
      ? event.currentTarget.dataset.panel
      : null;
    const currentIndex = APP_PANELS.indexOf(currentPanel);
    if (currentIndex < 0) {
      return;
    }

    let nextIndex = null;
    if (event.key === 'ArrowRight') {
      nextIndex = (currentIndex + 1) % APP_PANELS.length;
    } else if (event.key === 'ArrowLeft') {
      nextIndex = (currentIndex - 1 + APP_PANELS.length) % APP_PANELS.length;
    } else if (event.key === 'Home') {
      nextIndex = 0;
    } else if (event.key === 'End') {
      nextIndex = APP_PANELS.length - 1;
    }

    if (nextIndex !== null) {
      event.preventDefault();
      const targetPanel = APP_PANELS[nextIndex];
      controller.setActivePanel(targetPanel);
      const targetBtn = tabButtons.get(targetPanel);
      if (targetBtn) {
        targetBtn.focus();
      }
    }
  }

  idBtn.addEventListener('click', onIdClick);
  enBtn.addEventListener('click', onEnClick);
  shareToggleBtn.addEventListener('click', onShareToggleClick);
  shareCloseBtn.addEventListener('click', onShareCloseClick);
  shareCopyBtn.addEventListener('click', onShareCopyClick);
  if (shareNativeBtn) {
    shareNativeBtn.addEventListener('click', onShareNativeClick);
  }
  if (typeof doc.addEventListener === 'function') {
    doc.addEventListener('keydown', onDocumentKeyDown);
  }
  for (const btn of tabButtons.values()) {
    btn.addEventListener('click', onTabClick);
    btn.addEventListener('keydown', onTabKeyDown);
  }

  function update(snapshot) {
    const dict = getDictionary(snapshot.i18n);
    const activeLang = snapshot.i18n.language;
    const sharePayload = buildSharePayload(activeLang);

    eyebrowEl.textContent = `${dict.creator.monogram} · ${dict.product.shortName}`;
    titleEl.textContent = dict.product.name;
    taglineEl.textContent = dict.product.tagline;

    headerActions.setAttribute('aria-label', translate(snapshot.i18n, 'ui.share.headerActionsLabel'));
    langGroup.setAttribute('aria-label', translate(snapshot.i18n, 'ui.languageSwitcher.groupLabel'));
    idBtn.setAttribute('aria-pressed', activeLang === 'id' ? 'true' : 'false');
    idBtn.setAttribute('aria-label', translate(snapshot.i18n, 'ui.languageSwitcher.idLabel'));
    idBtn.classList.toggle('is-active', activeLang === 'id');

    enBtn.setAttribute('aria-pressed', activeLang === 'en' ? 'true' : 'false');
    enBtn.setAttribute('aria-label', translate(snapshot.i18n, 'ui.languageSwitcher.enLabel'));
    enBtn.classList.toggle('is-active', activeLang === 'en');

    shareToggleBtn.textContent = translate(snapshot.i18n, 'ui.share.buttonLabel');
    shareTitleEl.textContent = translate(snapshot.i18n, 'ui.share.panelTitle');
    shareCloseBtn.textContent = translate(snapshot.i18n, 'ui.share.closeBtn');
    shareDescEl.textContent = translate(snapshot.i18n, 'ui.share.panelDescription');
    sharePreviewLabel.textContent = translate(snapshot.i18n, 'ui.share.previewLabel');
    sharePreviewTextarea.value = sharePayload.clipboardText;
    sharePrivacyEl.textContent = translate(snapshot.i18n, 'ui.share.privacyNote');
    shareCopyBtn.textContent = translate(snapshot.i18n, 'ui.share.copyBtn');
    if (shareNativeBtn) {
      shareNativeBtn.textContent = translate(snapshot.i18n, 'ui.share.nativeShareBtn');
    }
    syncShareDisclosure();
    renderShareFeedback(snapshot.i18n);

    navEl.setAttribute('aria-label', translate(snapshot.i18n, 'ui.primaryNavLabel'));
    tablistEl.setAttribute('aria-label', translate(snapshot.i18n, 'ui.primaryNavLabel'));

    for (const [panelId, btn] of tabButtons.entries()) {
      const isSelected = snapshot.activePanel === panelId;
      btn.textContent = translate(snapshot.i18n, PANEL_I18N_KEYS[panelId]);
      btn.setAttribute('aria-selected', isSelected ? 'true' : 'false');
      btn.setAttribute('tabindex', isSelected ? '0' : '-1');
      btn.classList.toggle('is-active', isSelected);
    }
  }

  update(controller.getState());

  function destroy() {
    destroyed = true;
    idBtn.removeEventListener('click', onIdClick);
    enBtn.removeEventListener('click', onEnClick);
    shareToggleBtn.removeEventListener('click', onShareToggleClick);
    shareCloseBtn.removeEventListener('click', onShareCloseClick);
    shareCopyBtn.removeEventListener('click', onShareCopyClick);
    if (shareNativeBtn) {
      shareNativeBtn.removeEventListener('click', onShareNativeClick);
    }
    if (typeof doc.removeEventListener === 'function') {
      doc.removeEventListener('keydown', onDocumentKeyDown);
    }
    for (const btn of tabButtons.values()) {
      btn.removeEventListener('click', onTabClick);
      btn.removeEventListener('keydown', onTabKeyDown);
    }
  }

  return Object.freeze({ update, destroy });
}

/**
 * Memasang footer global yang memuat catatan privasi dan komponen CreatorSignature YM.
 *
 * @param {HTMLElement} footerEl
 * @param {ReturnType<import('../logic/appController.js').createAppController>} controller
 */
export function mountSiteFooter(footerEl, controller) {
  const doc = footerEl.ownerDocument;
  footerEl.replaceChildren();

  const inner = doc.createElement('div');
  inner.className = 'container site-footer__inner';

  const noteEl = doc.createElement('p');
  noteEl.className = 'site-footer__note';

  const signature = createCreatorSignatureElement(doc, controller.getState().i18n);

  inner.appendChild(noteEl);
  inner.appendChild(signature.element);
  footerEl.appendChild(inner);

  function update(snapshot) {
    noteEl.textContent = `${translate(snapshot.i18n, 'ethics.heading')}: ${translate(
      snapshot.i18n,
      'ui.privacyFooterNote',
    )}`;
    signature.update(snapshot.i18n);
  }

  update(controller.getState());

  return Object.freeze({
    update,
    destroy() {},
  });
}
