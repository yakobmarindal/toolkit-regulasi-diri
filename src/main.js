import './styles/main.css';

/**
 * Merender kerangka awal minimum Fase 1 untuk verifikasi lingkungan Vite.
 * Tiga modul inti, sistem dwibahasa penuh, dan komponen CreatorSignature
 * baru berada pada tahap perencanaan (lihat RENCANA.md).
 *
 * @returns {string}
 */
export function renderFoundationView() {
  return `
    <section class="foundation-card" aria-labelledby="foundation-heading">
      <span class="status-pill">Status: Kerangka Awal Fase 1</span>
      <h2 id="foundation-heading">Fondasi Proyek Telah Siap Dikembangkan</h2>
      <p>
        Proyek ini merupakan kerangka awal minimum untuk Toolkit Interaktif Regulasi Diri &amp;
        Ketenangan Pra-Performa. Fitur interaktif penuh dari ketiga modul inti dan komponen
        CreatorSignature belum diimplementasikan pada Fase 1.
      </p>
    </section>

    <section class="foundation-card" aria-labelledby="planned-modules-heading">
      <h2 id="planned-modules-heading">Arsitektur Modul yang Direncanakan</h2>
      <ul class="module-plan-list">
        <li class="module-plan-list__item">
          <div class="module-plan-list__header">
            <h3 class="module-plan-list__title">Modul 1 — Pemandu Relaksasi Otot Progresif (PMR) &amp; Ritme Napas</h3>
            <span class="module-plan-list__badge">Direncanakan</span>
          </div>
          <p>
            Panduan bertahap dengan Web Audio API lokal (mati secara default, tanpa audio eksternal)
            serta dukungan prefers-reduced-motion dan kontrol berhenti/lewati.
          </p>
        </li>
        <li class="module-plan-list__item">
          <div class="module-plan-list__header">
            <h3 class="module-plan-list__title">Modul 2 — Dek Kartu Stop &amp; Swap</h3>
            <span class="module-plan-list__badge">Direncanakan</span>
          </div>
          <p>
            Dek kartu interaktif untuk mengenali pemicu self-talk pra-performa dan menyusun ulang
            alternatif yang realistis serta berorientasi tindakan.
          </p>
        </li>
        <li class="module-plan-list__item">
          <div class="module-plan-list__header">
            <h3 class="module-plan-list__title">Modul 3 — Lembar Sesi Regulasi Diri Tiga Fase</h3>
            <span class="module-plan-list__badge">Direncanakan</span>
          </div>
          <p>
            Lembar refleksi terstruktur (Forethought, Performance, Self-Reflection) dengan rancangan
            tata letak cetak PDF A4 1–2 halaman.
          </p>
        </li>
      </ul>
    </section>

    <section class="ethics-notice" aria-labelledby="ethics-heading">
      <h2 id="ethics-heading">Batas Etika Non-Klinis &amp; Privasi Client-Side</h2>
      <p>
        Toolkit ini bersifat edukatif non-klinis. Produk ini bukan alat diagnosis, terapi,
        psikoterapi, atau pengganti bantuan tenaga profesional. Seluruh pemrosesan dirancang
        berjalan 100% di peramban tanpa backend, tanpa pelacakan, dan tanpa aset eksternal.
      </p>
    </section>
  `;
}

if (typeof document !== 'undefined') {
  const mainEl = document.getElementById('main-content');
  if (mainEl) {
    mainEl.innerHTML = renderFoundationView();
  }
}
