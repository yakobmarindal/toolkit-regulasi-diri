/**
 * Entry point aplikasi Toolkit Interaktif Regulasi Diri & Ketenangan Pra-Performa.
 * Menghubungkan koordinator state Fase 2 dengan lima komponen antarmuka Fase 3.
 */

import './styles/main.css';

import { getDictionary, translate } from './i18n/i18n.js';
import { APP_PANELS, createAppController } from './logic/appController.js';
import { createShareAdapter } from './logic/shareToolkit.js';
import { mountPmrView } from './components/PmrView.js';
import { mountReferencesView } from './components/ReferencesView.js';
import { mountSessionSheetView } from './components/SessionSheetView.js';
import { mountSiteFooter, mountSiteHeader } from './components/SiteChrome.js';
import { mountStopSwapView } from './components/StopSwapView.js';

/**
 * Membangun adapter berbagi browser secara pasif lewat dependency injection.
 * Tidak memanggil Clipboard API maupun Web Share API saat inisialisasi.
 *
 * @param {Document | null} [doc]
 * @param {Window | null} [win]
 */
export function createBrowserShareAdapter(doc = null, win = null) {
  const nav = win && win.navigator ? win.navigator : null;
  const clipboard =
    nav && nav.clipboard && typeof nav.clipboard.writeText === 'function' ? nav.clipboard : null;
  const shareFn = nav && typeof nav.share === 'function' ? nav.share.bind(nav) : null;

  return createShareAdapter({
    clipboard,
    shareFn,
    documentObj: doc || null,
  });
}

/**
 * Memasang seluruh aplikasi ke DOM dengan pengelolaan lifecycle listener dan timer.
 *
 * @param {Document} [doc=document]
 * @param {Window} [win=window]
 * @param {Parameters<typeof createAppController>[0] & { shareAdapter?: ReturnType<typeof createShareAdapter> }} [controllerDeps]
 */
export function mountApp(doc = document, win = window, controllerDeps = {}) {
  const controller = createAppController(controllerDeps);
  const shareAdapter =
    controllerDeps && controllerDeps.shareAdapter
      ? controllerDeps.shareAdapter
      : createBrowserShareAdapter(doc, win);

  const skipLinkEl = doc.getElementById('skip-link');
  const headerEl = doc.getElementById('site-header');
  const mainEl = doc.getElementById('main-content');
  const footerEl = doc.getElementById('site-footer');
  const printContainerEl = doc.getElementById('print-sheet-container');

  if (!headerEl || !mainEl || !footerEl) {
    return Object.freeze({
      controller,
      async destroy() {
        await controller.destroy();
      },
    });
  }

  mainEl.replaceChildren();

  const panelElements = new Map();
  for (const panelId of APP_PANELS) {
    const sec = doc.createElement('section');
    sec.id = `panel-${panelId}`;
    sec.className = 'app-panel';
    sec.setAttribute('role', 'tabpanel');
    sec.setAttribute('aria-labelledby', `tab-${panelId}`);
    mainEl.appendChild(sec);
    panelElements.set(panelId, sec);
  }

  const mountedViews = [
    mountSiteHeader(headerEl, controller, { shareAdapter }),
    mountPmrView(panelElements.get('pmr'), controller),
    mountStopSwapView(panelElements.get('stop-swap'), controller),
    mountSessionSheetView(panelElements.get('session-sheet'), printContainerEl, controller),
    mountReferencesView(panelElements.get('references'), controller),
    mountSiteFooter(footerEl, controller),
  ];

  function syncDocumentAndPanels(snapshot) {
    const dict = getDictionary(snapshot.i18n);
    doc.documentElement.lang = snapshot.i18n.language;
    doc.title = dict.product.name;

    if (skipLinkEl) {
      skipLinkEl.textContent = translate(snapshot.i18n, 'ui.skipToMain');
    }

    for (const [panelId, el] of panelElements.entries()) {
      el.hidden = snapshot.activePanel !== panelId;
    }
  }

  const unsubscribe = controller.subscribe((snapshot) => {
    syncDocumentAndPanels(snapshot);
    for (const view of mountedViews) {
      view.update(snapshot);
    }
  });

  syncDocumentAndPanels(controller.getState());

  function onVisibilityChange() {
    if (doc.visibilityState === 'hidden') {
      controller.handleVisibilityHidden();
    }
  }

  function onBeforeUnload() {
    controller.destroy();
  }

  doc.addEventListener('visibilitychange', onVisibilityChange);
  if (win && typeof win.addEventListener === 'function') {
    win.addEventListener('beforeunload', onBeforeUnload);
  }

  async function destroy() {
    unsubscribe();
    doc.removeEventListener('visibilitychange', onVisibilityChange);
    if (win && typeof win.removeEventListener === 'function') {
      win.removeEventListener('beforeunload', onBeforeUnload);
    }
    for (const view of mountedViews) {
      view.destroy();
    }
    await controller.destroy();
  }

  return Object.freeze({
    controller,
    destroy,
  });
}

if (typeof document !== 'undefined' && typeof window !== 'undefined') {
  mountApp(document, window);
}
