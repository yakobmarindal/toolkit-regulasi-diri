# Toolkit Interaktif Regulasi Diri & Ketenangan Pra-Performa (`toolkit-regulasi-diri`)

> **Interactive Self-Regulation & Pre-Performance Calm Toolkit** — A 100% client-side, zero-tracking, bilingual (Indonesian/English) educational web toolkit designed to support pre-performance preparation and structured post-activity reflection without backend services, user accounts, or persistent browser storage. It integrates three core modules: (1) a Progressive Muscle Relaxation (PMR) and slow breathing guide with optional local Web Audio API cues (off by default), (2) a realistic, action-oriented *Stop & Swap* self-talk card deck, and (3) a three-phase self-regulation session sheet (*Forethought*, *Performance*, *Self-Reflection*) formatted for A4 print output. This application is strictly educational and non-clinical; it is not a diagnostic tool, clinical screening instrument, psychotherapy, or substitute for professional care.

---

## Ringkasan Eksekutif & Posisi Portofolio

| Atribut | Keterangan |
| :--- | :--- |
| **Nama proyek** | `toolkit-regulasi-diri` |
| **Nama produk** | Toolkit Interaktif Regulasi Diri & Ketenangan Pra-Performa |
| **Pencipta** | Yakob Yenbiser Marindal |
| **Identitas portofolio** | **YM** (Portofolio kedua dalam ekosistem YM, setelah `platform-psikoedukasi`) |
| **Sifat aplikasi** | Edukatif non-klinis, 100% *client-side*, tanpa pelacakan (*zero-tracking*) |
| **Bahasa antarmuka** | Dwibahasa Indonesia (`ID`) dan Inggris (`EN`) secara *in-memory* |
| **Lisensi** | MIT License (`Copyright (c) 2026 Yakob Yenbiser Marindal`) |
| **Repositori GitHub** | [https://github.com/yakobmarindal/toolkit-regulasi-diri](https://github.com/yakobmarindal/toolkit-regulasi-diri) |
| **URL publik Netlify** | [https://toolkit-regulasi-diri.netlify.app](https://toolkit-regulasi-diri.netlify.app) *(Live / Telah dipublikasikan)* |

### Tujuan Praktis & Konteks Penggunaan

Toolkit ini dirancang untuk membantu individu mempersiapkan ketenangan fisik, menata dialog internal (*self-talk*), serta mencatat refleksi regulasi diri dalam berbagai konteks performa sehari-hari, antara lain:

- Persiapan sebelum pertandingan atau aktivitas olahraga.
- Persiapan sebelum presentasi atau berbicara di depan umum.
- Persiapan menghadapi ujian atau tugas yang membutuhkan perhatian terfokus.
- Refleksi terstruktur setelah menyelesaikan aktivitas performa.

*Catatan keterbatasan:* Aplikasi ini merupakan sarana latihan edukatif mandiri dan belum menjalani studi evaluasi empiris untuk mengukur efektivitas terhadap peningkatan performa pengguna.

---

## Batas Etika Penggunaan Non-Klinis

> [!IMPORTANT]
> **Pernyataan Non-Klinis:** Aplikasi ini **bukan** alat diagnosis, **bukan** instrumen pemeriksaan klinis atau psikometri tervalidasi, **bukan** layanan terapi maupun psikoterapi, dan **bukan** pengganti konsultasi tenaga profesional kesehatan mental atau medis.

1. **Partisipasi sukarela:** Seluruh modul bersifat edukatif mandiri dan sukarela.
2. **Kendali berhenti atau melewati langkah:** Pengguna dapat menjeda, melewati tahapan yang terasa kurang nyaman, atau menghentikan latihan kapan saja.
3. **Tanpa klaim penyembuhan atau jaminan hasil:** Toolkit ini tidak mengklaim mampu menghilangkan kecemasan sepenuhnya, menyembuhkan gangguan psikologis, atau menjamin keberhasilan performa.

---

## Tiga Modul Inti & Komponen Aplikasi

### 1. Modul 1 — Pemandu Relaksasi Otot Progresif (PMR) & Ritme Napas

Diimplementasikan melalui `src/components/PmrView.js`, `src/logic/pmrEngine.js`, dan `src/logic/audioEngine.js`:

- **Tiga mode latihan:** Relaksasi Otot Progresif (`pmr`) yang memandu **6 kelompok otot** (*tangan & lengan bawah*, *bahu & leher bagian atas*, *wajah & rahang*, *punggung atas & dada*, *perut & punggung bawah*, *tungkai atas & telapak kaki*), mode *Ritme Napas Pelan* (`breathing`), dan mode *Kombinasi* (`combined`).
- **Kontrol sesi & progres:** Mendukung tombol *Mulai*, *Jeda*, *Lanjut*, *Langkah Berikutnya*, *Lewati*, dan *Reset*, dilengkapi bilah progres non-animasi (`role="progressbar"`), penghitung waktu mundur langkah/total, serta pengumuman fase melalui wilayah `aria-live="polite"`.
- **Parameter durasi awal:** Interval default (`5 detik` tegang / `10 detik` lepas pada PMR; `4 detik` tarik / `1 detik` jeda opsional / `6 detik` hembus untuk 4 siklus napas) ditetapkan sebagai **parameter desain awal** untuk kenyamanan latihan, bukan dosis klinis maupun klaim durasi paling efektif.
- **Audio Cue lokal via Web Audio API:** Isyarat bunyi lembut disintesis secara lokal menggunakan `OscillatorNode` dan `GainNode`. Audio **mati secara default** (`enabled: false`), tidak melakukan *autoplay*, dan `AudioContext` baru dibuat setelah pengguna menekan tombol aktivasi secara eksplisit.
- **Klarifikasi istilah offline pada audio:** Audio cue dihasilkan langsung oleh Web Audio API peramban tanpa mengunduh file audio eksternal (`.mp3`/`.wav`), tanpa layanan streaming, dan tanpa API audio pihak ketiga. Namun, **aplikasi ini bukan Progressive Web App (PWA)** dan tidak menggunakan *Service Worker* maupun mekanisme cache offline untuk memuat halaman dari awal tanpa koneksi jaringan.

### 2. Modul 2 — Dek Kartu Stop & Swap

Diimplementasikan melalui `src/components/StopSwapView.js`, `src/logic/stopSwap.js`, dan `src/data/stopSwapCards.js`:

- **Empat kategori situasi pra-performa:** Olahraga & Pertandingan (`sports`), Presentasi & Bicara di Depan Umum (`public-speaking`), Ujian & Tugas Terfokus (`exam-task`), dan Performa Umum (`general-performance`), ditambah filter *Semua Situasi* (`all`). Dek awal berisi 8 kartu (2 kartu per kategori).
- **Siklus empat tahap (`Stop → Identify → Swap → Apply`):**
  - *Stop:* Menyadari pola *self-talk* yang muncul tanpa menghakimi diri.
  - *Identify:* Mengenali konteks atau pemicu situasi performa yang memunculkan pikiran tersebut.
  - *Swap:* Meninjau alternatif *self-talk* yang realistis, seimbang, dan bebas *toxic positivity*.
  - *Apply:* Memilih langkah tindakan jangka pendek yang dapat langsung diterapkan.
- **Navigasi & sinkronisasi:** Urutan dek bersifat deterministik (tidak diacak), dan kartu yang dipilih pengguna tersinkronisasi langsung dengan fase *Performance* pada Lembar Sesi.

### 3. Modul 3 — Lembar Sesi Regulasi Diri Tiga Fase

Diimplementasikan melalui `src/components/SessionSheetView.js` dan `src/logic/sessionSheet.js` berdasarkan model siklikal regulasi diri tiga fase (Zimmerman, 2000, 2002):

- **Fase 1 — Forethought:** Kolom opsional untuk target proses yang dapat dikendalikan, konteks situasi, persiapan awal, dan strategi yang direncanakan.
- **Fase 2 — Performance:** Menampilkan teknik PMR/napas terpilih dari Modul 1, daftar kartu Stop & Swap terpilih dari Modul 2, serta catatan pemantauan diri dan respons selama aktivitas.
- **Fase 3 — Self-Reflection:** Kolom evaluasi pengalaman, hal yang berjalan baik, hal yang perlu disesuaikan, dan rencana tindak lanjut sesi berikutnya.
- **Ringkasan & cetak PDF A4:** Menggunakan fungsi murni `buildPrintSummary()` untuk menyusun pratinjau terstruktur dan dokumen siap cetak melalui dialog cetak peramban (`window.print()`). Lembar ini tidak menghitung skor psikometrik dan tidak menghasilkan label klinis.

### 4. Referensi & Chrome Global (`ReferencesView`, `SiteChrome`, `CreatorSignature`)

- **Panel Referensi & Etika (`src/components/ReferencesView.js`):** Menyajikan batas penggunaan non-klinis serta 11 sumber pustaka APA 7th Edition dengan penyaringan per modul dan tautan DOI pasif.
- **Header & Pengalih Bahasa (`src/components/SiteChrome.js`):** Navigasi 4 tab ARIA (`PMR & Ritme Napas`, `Stop & Swap`, `Lembar Sesi`, `Referensi & Etika`) dan pengalih bahasa `ID | EN` yang menyinkronkan `document.documentElement.lang` tanpa menghapus ketikan atau progres sesi pengguna.
- **Berbagi Undangan Dwibahasa (`src/components/SiteChrome.js` & `src/logic/shareToolkit.js`):** Tombol `Bagikan`/`Share` (`aria-expanded`, `aria-controls`) di samping pengalih `ID | EN` membuka panel pratinjau `readonly` berisi pesan undangan statis ID/EN beserta URL kanonis (`https://toolkit-regulasi-diri.netlify.app`). Mendukung penyalinan melalui Clipboard API dengan fallback `<textarea>` sementara yang aman, Web Share API opsional (*Bagikan via Aplikasi* / *Share via Device*) dengan penanganan `AbortError` secara senyap, isolasi penuh dari data `sessionSheet` (catatan sesi pribadi tidak pernah ikut dibagikan), nol widget/skrip eksternal, serta tersembunyi sepenuhnya pada `@media print`.
- **`CreatorSignature` (`src/components/CreatorSignature.js`):** Ditempatkan di footer global (tersembunyi saat cetak A4), memuat monogram inline SVG `YM` (`24×24 px`), atribusi dwibahasa (*Dikembangkan oleh Yakob Yenbiser Marindal* / *Developed by Yakob Yenbiser Marindal*), keterangan `© 2026 · MIT License`, dan tautan pasif `https://github.com/yakobmarindal`.

---

## Landasan Referensi Ilmiah (APA 7th Edition)

Daftar pustaka di bawah bersumber langsung dari `src/data/references.js` (total **11 referensi**: 9 artikel/bab jurnal dengan DOI dan 2 buku primer tanpa DOI). Metadata bibliografi dan DOI dicatat berdasarkan penelusuran indeks ilmiah daring pada fase perencanaan; penelaahan naskah penuh (*full-text*) dan verifikasi ulang bibliografi tidak dilakukan ulang pada Fase 4.

1. Bernstein, D. A., Borkovec, T. D., & Hazlett-Stevens, H. (2000). *New directions in progressive relaxation training: A guidebook for helping professionals*. Praeger. *(Buku tanpa DOI)*
2. Fincham, G. W., Strauss, C., Montero-Marin, J., & Cavanagh, K. (2023). Effect of breathwork on stress and mental health: A meta-analysis of randomised-controlled trials. *Scientific Reports*, *13*, Article 432. https://doi.org/10.1038/s41598-022-27247-y
3. Gross, J. J. (2015). Emotion regulation: Current status and future prospects. *Psychological Inquiry*, *26*(1), 1–26. https://doi.org/10.1080/1047840X.2014.940781
4. Hatzigeorgiadis, A., Zourbanos, N., Galanis, E., & Theodorakis, Y. (2011). Self-talk and sports performance: A meta-analysis. *Perspectives on Psychological Science*, *6*(4), 348–356. https://doi.org/10.1177/1745691611413136
5. Jacobson, E. (1938). *Progressive relaxation: A physiological and clinical investigation of muscular states and their significance in psychology and medical practice* (2nd ed.). University of Chicago Press. *(Buku tanpa DOI)*
6. Latinjak, A. T., Hatzigeorgiadis, A., Comoutos, N., & Hardy, J. (2019). Speaking clearly … 10 years on: The case for an integrative perspective of self-talk in sport. *Sport, Exercise, and Performance Psychology*, *8*(4), 353–367. https://doi.org/10.1037/spy0000160
7. Muhammad Khir, S., Wan Mohd Yunus, W. M. A., Mahmud, N., Wang, R., Panatik, S. A., Mohd Sukor, M. S., & Nordin, N. A. (2024). Efficacy of progressive muscle relaxation in adults for stress, anxiety, and depression: A systematic review. *Psychology Research and Behavior Management*, *17*, 345–365. https://doi.org/10.2147/PRBM.S437277
8. Panadero, E. (2017). A review of self-regulated learning: Six models and four directions for research. *Frontiers in Psychology*, *8*, Article 422. https://doi.org/10.3389/fpsyg.2017.00422
9. Zaccaro, A., Piarulli, A., Laurino, M., Garbella, E., Menicucci, D., Neri, B., & Gemignani, A. (2018). How breath-control can change your life: A systematic review on psycho-physiological correlates of slow breathing. *Frontiers in Human Neuroscience*, *12*, Article 353. https://doi.org/10.3389/fnhum.2018.00353
10. Zimmerman, B. J. (2000). Attaining self-regulation: A social cognitive perspective. In M. Boekaerts, P. R. Pintrich, & M. Zeidner (Eds.), *Handbook of self-regulation* (pp. 13–39). Academic Press. https://doi.org/10.1016/B978-012109890-2/50031-7
11. Zimmerman, B. J. (2002). Becoming a self-regulated learner: An overview. *Theory Into Practice*, *41*(2), 64–70. https://doi.org/10.1207/s15430421tip4102_2

### Pemetaan Referensi ke Modul

| Modul | ID Referensi pada `src/data/references.js` | Jumlah |
| :--- | :--- | :---: |
| **Modul 1 — PMR & Ritme Napas** | `bernstein-2000-pmr`, `fincham-2023-breathwork`, `jacobson-1938-pmr`, `muhammad-khir-2024-pmr`, `zaccaro-2018-breathing` | 5 |
| **Modul 2 — Stop & Swap** | `gross-2015-emotion-regulation`, `hatzigeorgiadis-2011-selftalk`, `latinjak-2019-selftalk` | 3 |
| **Modul 3 — Lembar Sesi Tiga Fase** | `panadero-2017-srl`, `zimmerman-2000-self-regulation`, `zimmerman-2002-srl-overview` | 3 |

---

## Arsitektur Sistem & Teknologi

- **Teknologi inti:** HTML5, CSS3, Vanilla JavaScript ES Modules, Vite `8.4.2` (satu-satunya `devDependency` langsung pada `package.json`, nol `dependencies` runtime), Node.js Built-in Test Runner (`node:test`, `node:assert`), dan Web Audio API bawaan peramban.
- **Arsitektur 100% *client-side*:** Seluruh state sesi (`appController.js`, `i18n.js`, `pmrEngine.js`, `stopSwap.js`, `sessionSheet.js`) dikelola di memori browser tanpa backend, tanpa autentikasi, dan tanpa panggilan API eksternal.

```text
toolkit-regulasi-diri/
├── index.html                        # Shell HTML5 & metadata publikasi
├── LICENSE                           # MIT License (2026)
├── package.json                      # Konfigurasi ES Module & skrip Vite / node --test
├── package-lock.json
├── README.md                         # Dokumentasi studi kasus proyek
├── RENCANA.md                        # Dokumen perencanaan & spesifikasi arsitektur
├── STATUS.md                         # Catatan operasional ringkas per fase
└── src/
    ├── components/                   # Komponen UI DOM aman (tanpa innerHTML)
    │   ├── CreatorSignature.js
    │   ├── PmrView.js
    │   ├── ReferencesView.js
    │   ├── SessionSheetView.js
    │   ├── SiteChrome.js
    │   └── StopSwapView.js
    ├── data/                         # Data statis terbekukan
    │   ├── references.js
    │   └── stopSwapCards.js
    ├── i18n/                         # Kamus dwibahasa ID/EN & state in-memory
    │   ├── en.js
    │   ├── i18n.js
    │   └── id.js
    ├── logic/                        # Mesin state murni, controller, audio, share, & unit test
    │   ├── appController.js
    │   ├── audioEngine.js
    │   ├── pmrEngine.js
    │   ├── sessionSheet.js
    │   ├── shareToolkit.js
    │   ├── stopSwap.js
    │   └── *.test.js
    ├── styles/
    │   └── main.css                  # Tema, tata letak responsif, & @media print A4
    └── main.js                       # Entry point & orkestrasi DOM aplikasi
```

---

## Privasi, Zero-Tracking, & Aksesibilitas

### Kebijakan Privasi & Zero-Tracking

- **Tanpa penyimpanan persisten browser:** Tidak menggunakan `localStorage`, `sessionStorage`, `document.cookie`, `IndexedDB`, maupun Cache API untuk menyimpan data pengguna.
- **Tanpa pelacakan & jaringan runtime:** Tidak menggunakan `fetch`, `XMLHttpRequest`, `WebSocket`, `EventSource`, `navigator.sendBeacon`, skrip analitik, maupun *tracking pixel*.
- **Tanpa aset eksternal otomatis:** Tidak memuat font eksternal, gambar eksternal, berkas audio eksternal, stylesheet eksternal, iframe, atau *hint* koneksi (`preconnect`/`prefetch`/`preload`).
- **Tautan eksternal pasif:** Tautan ke profil GitHub pada `CreatorSignature` dan tautan DOI pada panel Referensi hanyalah elemen `<a>` pasif (`target="_blank" rel="noopener noreferrer"`) yang baru dibuka apabila diklik pengguna secara sadar, bukan resource yang dimuat otomatis saat halaman dibuka.

### Rancangan Aksesibilitas

- **Acuan desain:** Antarmuka dirancang dengan mengacu pada prinsip aksesibilitas **WCAG 2.1 Level AA**. *(Belum dilakukan audit formal kepatuhan WCAG 2.1 AA secara penuh maupun pengujian pelafalan langsung menggunakan perangkat lunak pembaca layar seperti NVDA/JAWS/VoiceOver).*
- **Fitur yang diimplementasikan pada kode:**
  - Struktur semantik HTML5 (`<header>`, `<nav>`, `<main>`, `<footer>`, tautan *skip-link* ke `#main-content`).
  - Navigasi 4 tab ARIA (`role="tablist"`, `role="tab"`, `role="tabpanel"`, tombol panah `ArrowLeft`/`ArrowRight`, `Home`/`End`) serta `:focus-visible` pada seluruh kontrol.
  - Label eksplisit `<label for="...">` pada seluruh bidang formulir, status terpilih berbasis teks/ikon non-warna, dan wilayah `aria-live="polite"` pada pergantian langkah PMR.
  - Kepatuhan `@media (prefers-reduced-motion: reduce)` yang mematikan animasi/transisi dekoratif tanpa menghilangkan informasi latihan.
  - Pengujian rasio kontras matematis pada `src/logic/ui.test.js` untuk pasangan warna teks utama/sekunder/aksen (`≥ 4.5:1`) dan border komponen (`≥ 3.0:1`) di `src/styles/main.css`.

---

## Fitur Cetak PDF A4

- **Konfigurasi halaman:** `@page { size: A4 portrait; margin: 12mm 14mm; }` pada `src/styles/main.css`.
- **Konten cetak:** Merender `#print-sheet-container` dari `buildPrintSummary()` dan `selectRelevantPrintReferences()` dalam Bahasa Indonesia maupun Bahasa Inggris, mencakup disclaimer etis non-klinis, seluruh bidang tiga fase (*Forethought*, *Performance*, *Self-Reflection*), teknik dan kartu terpilih, serta daftar referensi APA 7 terkait.
- **Elemen layar yang disembunyikan:** `.skip-link`, `.site-header`, `.share-toggle-btn`, `.share-panel`, `.main-content`, `.site-footer`, `.creator-signature`, serta seluruh kontrol layar tidak ikut dicetak.
- **Batas hasil uji:** Pada verifikasi Chrome Headless di Fase 3 terhadap 4 skenario (`ID kosong`, `EN kosong`, `ID terisi` dengan contoh isian lengkap pada 10 kolom + teknik kombinasi + 2 kartu, dan `EN terisi`), seluruh skenario tercetak **1 halaman A4 portrait** tanpa potongan teks; isian ekstrem mendekati batas `1000` karakter per kolom di banyak kolom sekaligus ditargetkan tetap muat pada **1–2 halaman A4**.

---

## Bukti Pengujian & Verifikasi

### 1. Pengujian Kode & Build Lokal (Aktual)

| Pemeriksaan | Perintah | Hasil Aktual | Exit Code |
| :--- | :--- | :--- | :---: |
| **Unit Test & Audit Privasi** | `node --test` | **97/97 lulus** (`9` suites, `0` gagal, `0` skipped, `0` todo) | `0` |
| **Production Build Vite** | `npm run build` | Berhasil (`vite v8.4.2`, **22 modules transformed**, `0` warning, `0` error) | `0` |

Ringkasan 9 suite pengujian pada `node --test`:
- `audioEngine.test.js` (`10/10`): default mati, lazy `AudioContext`, sintesis lokal, cleanup, fallback Node.js, error handling.
- `i18n.test.js` (`10/10`): paritas leaf key `id.js`/`en.js`, fallback ke `id`, `CreatorSignature`, preservasi state lintas bahasa.
- `pmrEngine.test.js` (`15/15`): 6 kelompok otot, ritme napas, batas `tick`, `nextStep` vs `skipStep`, `switchMode`, determinisme.
- `privacy.test.js` (`11/11`): audit seluruh berkas produksi bebas storage persisten, network API, analytics, widget share eksternal, aset eksternal otomatis, dan sink `innerHTML`, serta isolasi fitur Share.
- `references.test.js` (`7/7`): keutuhan 11 referensi APA 7, DOI dari indeks, pemetaan 3 modul, dan format sitasi.
- `sessionSheet.test.js` (`10/10`): state 3 fase non-diagnostik, validasi input, preservasi bahasa, `buildPrintSummary()`.
- `shareToolkit.test.js` (`9/9`): payload ID/EN terbekukan (`Object.freeze`), fallback bahasa, isolasi data sesi, Clipboard API + fallback `<textarea>`, Web Share API opsional, dan penanganan `AbortError`.
- `stopSwap.test.js` (`10/10`): 8 kartu, 4 kategori, siklus 4 tahap, navigasi batas dek, guard etika non-toksik.
- `ui.test.js` (`15/15`): `appController`, sinkronisasi antarmodul, timer/listener cleanup, `CreatorSignature`, kontras WCAG AA CSS, serta integrasi panel Share, aksesibilitas (`aria-expanded`/`aria-controls`/`Escape`/`aria-live`), dan `@media print`.

### 2. Verifikasi Browser Chrome Headless (Fase 3 & Fase 6 terhadap `dist/`)

Diverifikasi menggunakan `Chrome/158.0.8127.108` (headless CDP) terhadap hasil build `dist/` yang disajikan secara lokal di `http://127.0.0.1`:
- **Error runtime:** `0` console error, `0` uncaught exception, `0` failed network request.
- **Zero-tracking jaringan:** `3` total request lokal (`127.0.0.1` untuk HTML, CSS, JS) dan **0 request eksternal** (tautan pasif tidak diklik; `0` panggilan clipboard/share otomatis saat halaman maupun panel dibuka).
- **Audio default:** `0` `AudioContext` dibuat saat halaman dibuka; `1` `AudioContext` baru dibuat setelah klik eksplisit tombol Audio Cue.
- **Preservasi state bahasa (`ID → EN → ID`):** Seluruh 10 kolom formulir, pilihan teknik kombinasi, 2 kartu terpilih, pratinjau panel Share, dan fokus keyboard tetap utuh dengan `<html lang>` sinkron tanpa kebocoran catatan sesi ke pesan undangan.
- **Responsivitas (`320px`, `375px`, `768px`, `1280px`):** Seluruh kombinasi viewport × panel (termasuk panel Share tertutup & terbuka) menghasilkan **0 horizontal overflow** (`scrollWidth === clientWidth`) dan **0 overlap header** antara pengalih bahasa dan tombol Share.
- **Interaksi Share & cetak PDF A4:** Salin clipboard, fallback manual saat penyalinan gagal, dan penutupan panel via `Escape` dengan pemulihan fokus terverifikasi; cetak PDF A4 menghasilkan **1 halaman A4 portrait** (`594.96 × 841.92 pt`) untuk skenario ID & EN (kosong, terisi, maupun saat panel Share terbuka) tanpa halaman kosong maupun elemen Share yang ikut tercetak.

*Keterbatasan pengujian:* Audio belum diuji lewat pengeras suara fisik, dialog OS Share Sheet fisik ke aplikasi pihak ketiga belum diuji manual (diverifikasi melalui deteksi fitur dan unit test mock), serta aksesibilitas belum diuji langsung dengan perangkat lunak *screen reader* (NVDA/JAWS/VoiceOver).

---

## Panduan Menjalankan Proyek Secara Lokal

### Prasyarat Lingkungan

- **Node.js** kompatibel dengan Vite `8.4.2` (`^20.19.0 || >=22.12.0`; proyek ini diuji pada Node.js `v26.15.0` dan npm `11.21.3`).
- **Git** untuk menyalin repositori.

### Langkah Setup & Perintah (`package.json`)

```bash
git clone https://github.com/yakobmarindal/toolkit-regulasi-diri.git
cd toolkit-regulasi-diri
npm install
```

| Perintah | Fungsi |
| :--- | :--- |
| `npm run dev` | Menjalankan server pengembangan lokal Vite |
| `npm test` | Menjalankan seluruh unit test dan audit privasi via `node --test` |
| `npm run build` | Membangun bundel produksi ke direktori `dist/` |
| `npm run preview` | Meninjau hasil build produksi `dist/` secara lokal |

> **Catatan Koneksi Pengembangan vs Runtime:** Perintah `npm install` memerlukan akses internet pada fase persiapan pengembang untuk mengunduh Vite dan dependensi pengembangannya. Kebijakan *zero-tracking* berlaku pada **runtime aplikasi di peramban**—setelah dibangun, aplikasi tidak mengirim data pengguna atau melakukan koneksi eksternal secara otomatis.

---

## Repositori & Status Deployment

- **Repositori GitHub:** [https://github.com/yakobmarindal/toolkit-regulasi-diri](https://github.com/yakobmarindal/toolkit-regulasi-diri)
- **Status deployment:** Live / Telah dipublikasikan.
- **URL aplikasi:** [https://toolkit-regulasi-diri.netlify.app](https://toolkit-regulasi-diri.netlify.app)

---

## Lisensi

Proyek ini dilisensikan di bawah **MIT License** — lihat berkas [LICENSE](LICENSE).

`Copyright (c) 2026 Yakob Yenbiser Marindal`
