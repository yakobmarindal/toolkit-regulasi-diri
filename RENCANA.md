# RENCANA PENGEMBANGAN PRODUK & ARSITEKTUR — `toolkit-regulasi-diri`

> **Status dokumen:** v1.0 — **DOKUMEN PERENCANAAN & ARSITEKTUR FASE 1**
> **Tanggal disusun:** 11 Desember 2026
> **Pasangan dokumen:** `STATUS.md` (catatan posisi operasional proyek)

Dokumen ini menjadi pedoman teknis, produk, etika, dan pengujian untuk mengembangkan **Toolkit Interaktif Regulasi Diri & Ketenangan Pra-Performa** pada fase-fase berikutnya. Setiap pengembangan lanjutan wajib merujuk dokumen ini serta memeriksa status aktual pada `STATUS.md`.

---

## Daftar Isi

1. [Identitas dan Tujuan Proyek](#1-identitas-dan-tujuan-proyek)
2. [Latar Belakang Kebutuhan Produk](#2-latar-belakang-kebutuhan-produk)
3. [Sasaran Pengguna](#3-sasaran-pengguna)
4. [Batas Ruang Lingkup Fase 1](#4-batas-ruang-lingkup-fase-1)
5. [Daftar Fitur yang Belum Diimplementasikan](#5-daftar-fitur-yang-belum-diimplementasikan)
6. [Batas Etika dan Penggunaan Non-Klinis](#6-batas-etika-dan-penggunaan-non-klinis)
7. [Spesifikasi Lengkap Tiga Modul Inti](#7-spesifikasi-lengkap-tiga-modul-inti)
8. [Alur Interaksi Pengguna](#8-alur-interaksi-pengguna)
9. [Arsitektur Aplikasi dan Pembagian Tanggung Jawab Modul](#9-arsitektur-aplikasi-dan-pembagian-tanggung-jawab-modul)
10. [Struktur Folder](#10-struktur-folder)
11. [Pengelolaan Bahasa Indonesia dan Inggris (ID/EN)](#11-pengelolaan-bahasa-indonesia-dan-inggris-iden)
12. [Sistem Tema dan Pedoman Desain](#12-sistem-tema-dan-pedoman-desain)
13. [Spesifikasi CreatorSignature](#13-spesifikasi-creatorsignature)
14. [Strategi Zero-Tracking dan Pengelolaan Data](#14-strategi-zero-tracking-dan-pengelolaan-data)
15. [Strategi Penggunaan Web Audio API secara Offline](#15-strategi-penggunaan-web-audio-api-secara-offline)
16. [Persyaratan Aksesibilitas dan `prefers-reduced-motion`](#16-persyaratan-aksesibilitas-dan-prefers-reduced-motion)
17. [Spesifikasi Cetak PDF A4](#17-spesifikasi-cetak-pdf-a4)
18. [Rencana Pengujian](#18-rencana-pengujian)
19. [Standar Dependensi dan Keamanan](#19-standar-dependensi-dan-keamanan)
20. [Kriteria Penerimaan Produk](#20-kriteria-penerimaan-produk)
21. [Roadmap Fase Pengembangan Berikutnya](#21-roadmap-fase-pengembangan-berikutnya)
22. [Referensi Ilmiah APA 7th Edition](#22-referensi-ilmiah-apa-7th-edition)

---

## 1. Identitas dan Tujuan Proyek

| Atribut | Ketetapan |
| :--- | :--- |
| Nama proyek | `toolkit-regulasi-diri` |
| Nama produk | **Toolkit Interaktif Regulasi Diri & Ketenangan Pra-Performa** |
| Pencipta | **Yakob Yenbiser Marindal** |
| Identitas ekosistem | **YM — Yakob Yenbiser Marindal** |
| Posisi portofolio | Portofolio kedua dalam ekosistem YM, setelah `platform-psikoedukasi` |
| Sifat produk | Edukatif non-klinis, berjalan 100% di sisi klien (*client-side*), tanpa pelacakan (*zero-tracking*) |
| Lisensi | MIT License (`Copyright (c) 2026 Yakob Yenbiser Marindal`) |
| Tautan profil pasif pencipta | `https://github.com/yakobmarindal` |

### Tujuan Produk

Mengembangkan toolkit digital berbasis peramban yang membantu pengguna mempersiapkan kondisi fisik-psikologis, mengelola respons diri dan dialog internal (*self-talk*), serta melakukan refleksi terstruktur sebelum, selama, maupun sesudah menghadapi situasi performa.

Konteks penggunaan yang direncanakan meliputi:
1. Persiapan sebelum pertandingan atau aktivitas olahraga.
2. Persiapan sebelum presentasi atau berbicara di depan umum.
3. Persiapan menghadapi ujian atau tugas yang menuntut performa terfokus.
4. Refleksi regulasi diri setelah menyelesaikan suatu aktivitas performa.

---

## 2. Latar Belakang Kebutuhan Produk

Bagian ini memisahkan secara tegas antara **pijakan konsep bersumber ilmiah** dan **asumsi kebutuhan produk** yang masih memerlukan validasi pengguna.

| Kategori | Uraian | Status |
| :--- | :--- | :--- |
| Pijakan konsep ilmiah | Relaksasi otot progresif (PMR) dan pengaturan napas lambat telah ditelaah dalam literatur ilmiah terkait penurunan ketegangan subjektif dan regulasi respons stres (Jacobson, 1938; Zaccaro et al., 2018; Fincham et al., 2023; Muhammad Khir et al., 2024). | Didukung literatur ilmiah (Bagian 22) |
| Pijakan konsep ilmiah | *Self-talk* terarah memiliki kaitan positif moderat dalam konteks performa dan tugas tertentu (Hatzigeorgiadis et al., 2011; Latinjak et al., 2019). | Didukung literatur ilmiah (Bagian 22) |
| Pijakan konsep ilmiah | Model siklikal regulasi diri tiga fase (*Forethought*, *Performance*, *Self-Reflection*) menyediakan kerangka terstruktur untuk perencanaan, pemantauan, dan evaluasi diri (Zimmerman, 2000, 2002; Panadero, 2017). | Didukung literatur ilmiah (Bagian 22) |
| Asumsi kebutuhan produk | Individu yang menghadapi situasi performa membutuhkan satu toolkit ringan tanpa login yang menggabungkan persiapan ketenangan, penataan *self-talk*, dan lembar sesi cetak. | Asumsi desain — perlu diuji pada pengguna |
| Asumsi kebutuhan produk | Pengguna lebih nyaman menjalankan latihan pra-performa secara privat di perangkat sendiri tanpa akun atau pengiriman data ke server. | Asumsi desain — perlu diuji pada pengguna |

---

## 3. Sasaran Pengguna

### 3.1 Pengguna Primer

- Individu (mahasiswa, pelajar, peserta lomba/olahraga, pembicara, atau pekerja) yang membutuhkan panduan edukatif terstruktur untuk latihan regulasi diri dan persiapan sebelum atau sesudah situasi performa.
- Pengguna yang membutuhkan antarmuka ringan dalam Bahasa Indonesia maupun Bahasa Inggris, dapat diakses melalui peramban ponsel maupun desktop, serta tetap berfungsi tanpa ketergantungan jaringan eksternal setelah halaman dimuat.

### 3.2 Di Luar Sasaran Produk

- Tenaga klinis atau pasien yang membutuhkan alat diagnosis, intervensi psikoterapi, atau pemantauan klinis gangguan mental.
- Organisasi yang mencari sistem manajemen pengguna berbasis server, akun terpusat, atau pelaporan analitik pengguna.

---

## 4. Batas Ruang Lingkup Fase 1

Fase 1 berfokus pada perencanaan produk, arsitektur perangkat lunak, dokumentasi, verifikasi referensi ilmiah, kerangka aplikasi minimal yang dapat di-build dengan Vite, pengujian privasi dasar, dan inisialisasi repositori Git lokal.

| Status Pekerjaan | Rincian Komponen / Artefak | Keterangan |
| :--- | :--- | :--- |
| **Sudah diimplementasikan pada Fase 1** | Dokumentasi `RENCANA.md` dan `STATUS.md` | Spesifikasi arsitektur lengkap & ringkasan status operasional (maks. 45 baris). |
| **Sudah diimplementasikan pada Fase 1** | `package.json`, `package-lock.json`, `.gitignore`, `LICENSE` | Vite sebagai satu-satunya `devDependency` langsung, nol `dependencies` runtime, lisensi MIT 2026. |
| **Sudah diimplementasikan pada Fase 1** | `index.html`, `src/styles/main.css`, `src/main.js` | Kerangka awal ES Modules & tampilan statis informasional yang dapat dijalankan serta di-build Vite. |
| **Sudah diimplementasikan pada Fase 1** | `src/logic/privacy.test.js` | Pengujian privasi dasar dengan Node.js Built-in Test Runner (`node --test`). |
| **Sudah diimplementasikan pada Fase 1** | Inisialisasi Git lokal & Commit #1 di cabang `main` | Satu commit awal lokal tanpa remote dan tanpa `git push`. |
| **Baru direncanakan untuk fase berikutnya** | Modul 1 penuh (PMR, ritme napas, mesin Web Audio API lokal) | Belum dibangun pada Fase 1. |
| **Baru direncanakan untuk fase berikutnya** | Modul 2 penuh (Dek Kartu Stop & Swap, penyaringan, navigasi dek) | Belum dibangun pada Fase 1. |
| **Baru direncanakan untuk fase berikutnya** | Modul 3 penuh (Lembar Sesi Tiga Fase & cetak PDF A4 1–2 halaman) | Belum dibangun pada Fase 1. |
| **Baru direncanakan untuk fase berikutnya** | Sistem dwibahasa aktif (`src/i18n/`), komponen `CreatorSignature`, dan navigasi antar-modul | Belum dibangun pada Fase 1. |
| **Memerlukan verifikasi lebih lanjut** | Parameter durasi PMR dan ritme napas | Ditetapkan sebagai parameter desain awal yang wajib dievaluasi saat uji kegunaan, bukan dosis klinis. |
| **Memerlukan verifikasi lebih lanjut** | Pengujian peramban nyata, screen reader, dan tata letak cetak PDF A4 1–2 halaman | Baru dapat diuji setelah komponen Modul 1–3 dan CSS cetak selesai dibangun pada fase lanjutan. |
| **Memerlukan verifikasi lebih lanjut** | Tinjauan teks penuh (*full-text*) dan resolusi HTTP `doi.org` untuk penyusunan salinan materi edukatif | Pada Fase 1 metadata bibliografis & 9 DOI diperiksa via indeks ilmiah daring; tinjauan detail isi rujukan dilakukan sebelum penulisan konten modul. |

---

## 5. Daftar Fitur yang Belum Diimplementasikan

Fitur berikut **sengaja tidak dibangun** pada Fase 1 dan dijadwalkan untuk fase implementasi berikutnya:

1. Mesin audio lokal (`Web Audio API`) beserta sakelar kendali audio pengguna.
2. Pemandu interaktif Relaksasi Otot Progresif (PMR) bertahap dan penanda ritme napas.
3. Dek Kartu Stop & Swap lengkap beserta basis data kartu ID/EN, penyaringan kategori, dan pemilihan pernyataan aktif.
4. Formulir interaktif Lembar Sesi Regulasi Diri Tiga Fase (*Forethought*, *Performance*, *Self-Reflection*).
5. Aturan cetak `@media print` penuh untuk menghasilkan dokumen A4 1–2 halaman tanpa potongan teks.
6. Kamus terjemahan lengkap `src/i18n/id.js` dan `src/i18n/en.js` beserta tombol pengalih bahasa `ID | EN`.
7. Komponen `CreatorSignature` (monogram inline SVG `YM` 24×24 px, atribusi dwibahasa, tautan GitHub pasif).
8. Navigasi antar-tampilan, pratinjau ringkasan sesi, dan pengujian fungsional per modul.

---

## 6. Batas Etika dan Penggunaan Non-Klinis

1. **Status Edukatif Non-Klinis:** Aplikasi ini adalah sarana psikoedukasi dan latihan regulasi diri mandiri. Aplikasi **bukan** alat diagnosis medis/psikologis, **bukan** terapi atau psikoterapi, dan **bukan** pengganti konsultasi tenaga profesional berlisensi.
2. **Larangan Label & Skor Klinis:** Tidak ada modul yang boleh memberikan diagnosis, label gangguan psikologis, skor ambang (*cut-off*) patologis, atau klaim validitas psikometrik tanpa instrumen terstandar yang sah.
3. **Menghindari Optimisme Toksik:** Penyusunan ulang *self-talk* dilarang memaksa pengguna bersikap selalu positif, meniadakan rasa gugup/kecewa yang wajar, atau mengabaikan masalah teknis/persiapan nyata.
4. **Otonomi & Kenyamanan Pengguna:** Pengguna selalu berhak menjeda, melewati bagian yang tidak nyaman (khususnya kelompok otot atau pola napas tertentu), atau menghentikan sesi kapan saja tanpa penalti.
5. **Kejujuran Klaim Ilmiah:** Tidak ada modul yang boleh mengklaim mampu menghilangkan kecemasan sepenuhnya, menyembuhkan kondisi klinis, atau menjamin kemenangan/keberhasilan performa.

---

## 7. Spesifikasi Lengkap Tiga Modul Inti

### 7.1 MODUL 1 — Pemandu Relaksasi Otot Progresif (PMR) dan Ritme Napas

#### Prinsip Kerja & Rancangan Teknis Modul 1

- **Prinsip kerja:** Memandu pengguna secara berurutan untuk menyadari kontras antara ketegangan otot ringan dan pelepasan ketegangan (PMR) yang dipadukan dengan panduan ritme napas pelan sebelum menghadapi situasi performa.
- **Alur interaksi pengguna:** Pengguna memilih mode (*PMR Ringkas*, *Ritme Napas*, atau *Kombinasi*) → meninjau catatan keamanan fisik → memilih apakah ingin menyalakan *audio cue* lokal (default **MATI**) → menjalankan panduan bertahap dengan kendali *Mulai*, *Jeda*, *Lewati Tahap*, dan *Hentikan* → selesai atau berhenti kapan saja.
- **Tahapan relaksasi PMR (usulan desain awal untuk fase berikutnya):**
  1. Tangan dan lengan bawah (genggam ringan → lepaskan).
  2. Bahu dan leher bagian atas (angkat bahu perlahan → turunkan dan lepaskan).
  3. Wajah dan rahang (kerutkan ringan / katupkan tanpa menekan keras → kendurkan).
  4. Punggung atas dan dada (tarik bahu sedikit ke belakang → kendurkan).
  5. Perut dan punggung bawah (kencangkan otot inti ringan → kendurkan).
  6. Tungkai atas dan telapak kaki (tegangkan paha/betis/jari kaki ringan → kendurkan).
- **Rancangan panduan napas & parameter desain awal:**
  - Contoh durasi awal PMR: fase tegang ringan `5 detik`, fase lepas/sadar rileks `10 detik`.
  - Contoh pola napas awal: tarik napas `4 detik`, jeda nyaman opsional `0–1 detik`, hembuskan perlahan `6 detik`.
  - **Catatan wajib:** Seluruh angka durasi di atas adalah **parameter desain awal yang masih perlu dievaluasi pada pengujian kegunaan**, **bukan** dosis klinis, dan **tidak** diklaim sebagai pola paling efektif.
- **Penggunaan Web Audio API & status audio:**
  - Audio **wajib mati secara default** (`enabled = false`).
  - `AudioContext` tidak boleh dibuat atau diputar otomatis saat halaman dibuka; hanya diinisialisasi setelah tindakan eksplisit pengguna (klik/tekan tombol kendali audio).
  - Tidak menggunakan file audio eksternal atau streaming; seluruh sinyal bunyi (nada lembut penanda transisi fase tegang/lepas/tarik/hembus) disintesis secara lokal menggunakan `OscillatorNode` dan `GainNode` dengan amplop lembut (*attack/release* halus).
  - Tersedia kendali eksplisit: tombol nyalakan/matikan audio, penyesuaian volume aman/rendah, serta tombol mulai, jeda, lewati tahap, dan hentikan latihan.
- **Perilaku tanpa audio & dukungan `prefers-reduced-motion`:**
  - Pengguna tetap dapat mengikuti seluruh panduan 100% tanpa audio melalui instruksi teks bertahap, penanda fase aktif, dan penghitung mundur teks.
  - Bila `prefers-reduced-motion: reduce` aktif, animasi ekspansi/kontraksi lingkaran napas atau transisi visual dinonaktifkan dan diganti indikator keadaan statis yang jelas. Animasi tidak pernah menjadi satu-satunya penyampai instruksi.
- **Fallback browser:** Bila `AudioContext` maupun `webkitAudioContext` tidak tersedia atau diblokir kebijakan peramban, sakelar audio menampilkan status tidak tersedia secara informatif tanpa memunculkan error runtime dan tanpa mengganggu panduan teks/visual.
- **Batas keamanan & kenyamanan fisik:** Sertakan peringatan agar tidak menegangkan otot yang sedang cedera, nyeri, atau kram; hentikan atau lewati tahap jika muncul pusing saat mengatur napas.

#### Spesifikasi Terukur Modul 1

| Aspek | Ketetapan Spesifikasi |
| :--- | :--- |
| **1. Tujuan** | Menyediakan panduan edukatif mandiri berbasis teks, visual adaptif, dan *audio cue* lokal opsional untuk membantu pengguna menurunkan ketegangan fisik sebelum performa. |
| **2. Sasaran pengguna** | Pengguna yang membutuhkan persiapan ketenangan fisik dan napas dalam 2–5 menit sebelum olahraga, presentasi, atau ujian. |
| **3. Masukan yang diperlukan** | Pilihan mode latihan (PMR / Napas / Kombinasi), preferensi audio lokal (default mati), serta aksi kendali pengguna (*mulai*, *jeda*, *lewati*, *hentikan*). |
| **4. Alur kerja** | Baca catatan kenyamanan fisik → pilih mode → (opsional) aktifkan audio → ikuti instruksi tahap demi tahap dengan penghitung waktu → selesaikan atau hentikan/lewati tahap kapan saja. |
| **5. Hasil yang diharapkan** | Pengguna menyelesaikan atau keluar dari latihan dengan pengalaman kendali penuh, tanpa autoplay audio, tanpa paksaan durasi, dan dengan transisi fase yang jelas. |
| **6. Kebutuhan antarmuka** | Panel mode latihan, instruksi teks aktif berhuruf besar & kontras tinggi, penanda tahap (`Tahap X dari Y`), bilah/indikator progres non-animasi wajib, tombol *Mulai/Jeda*, *Lewati Tahap*, *Hentikan*, dan sakelar audio eksplisit. |
| **7. Kebutuhan aksesibilitas** | Seluruh kendali dapat diakses via keyboard (`Tab`, `Enter`, `Space`), perubahan fase diumumkan sopan melalui `aria-live="polite"`, menghormati `prefers-reduced-motion: reduce`, dan instruksi lengkap tersedia tanpa suara maupun animasi. |
| **8. Batasan etika** | Tidak mengklaim pengobatan gangguan kecemasan atau panik; tidak memaksa menahan napas hingga pusing; tidak menyebut parameter waktu awal sebagai dosis klinis baku. |
| **9. Risiko implementasi** | Kebijakan *autoplay* peramban menolak `AudioContext`; kebocoran timer (`setInterval`) atau node audio saat pengguna menekan *Hentikan* atau berpindah modul; pusing bila pengguna memaksakan ritme napas. Mitigasi: inisialisasi audio hanya di handler klik, cleanup node deterministik, tombol *Lewati/Hentikan* selalu terlihat. |
| **10. Rencana pengujian** | Pengujian unit mesin timer & transisi fase (`pmrEngine.test.js`), pengujian `audioEngine` dengan mock `AudioContext` (memastikan default `enabled === false`, nol panggilan sebelum aktivasi, cleanup saat stop/unsupported), serta pengujian interaksi keyboard & `prefers-reduced-motion` di peramban. |
| **11. Kriteria penerimaan** | (a) State awal `audio.enabled === false` dan `AudioContext` tidak dibuat saat load; (b) menekan *Hentikan* menghentikan timer & seluruh `OscillatorNode` dalam < 100 ms; (c) 100% tahap dapat dijalankan penuh ketika `AudioContext` `undefined` maupun saat `prefers-reduced-motion: reduce` aktif; (d) setiap tahap memiliki tombol *Lewati* yang memindahkan indeks tahap secara deterministik. |

---

### 7.2 MODUL 2 — Dek Kartu Stop & Swap

#### Prinsip Kerja & Rancangan Teknis Modul 2

- **Prinsip utama (4 langkah):**
  1. **Stop:** Menyadari pola *self-talk* yang muncul menjelang atau selama situasi performa.
  2. **Identify:** Mengenali konteks atau pemicu spesifik yang memunculkan pola tersebut.
  3. **Swap:** Menyusun ulang menjadi alternatif *self-talk* yang lebih seimbang, realistis, dan berorientasi tindakan.
  4. **Apply:** Memilih pernyataan pegangan yang siap dipakai saat menghadapi situasi performa.
- **Struktur data kartu (rencana skema `src/data/stopSwapCards.js`):**
  - `id`: pengenal unik kanonis (mis. `sport-mistake-recovery`).
  - `category`: kategori situasi pra-performa (`sports`, `public-speaking`, `exam-task`, `general-performance`).
  - `triggerPatternKey`: kunci terjemahan pola pemicu/pikiran awal yang kurang membantu.
  - `contextCueKey`: kunci konteks situasi pemicu (mis. setelah melakukan kesalahan pertama di lapangan).
  - `reframingPromptKey`: pertanyaan pemandu singkat untuk menilai bukti atau fokus langkah berikutnya.
  - `balancedAlternatives`: daftar kunci alternatif *self-talk* realistis berorientasi proses/tindakan.
  - `actionAnchorKey`: pengingat langkah fisik/perhatian jangka pendek (mis. atur napas satu siklus lalu fokus ke poin pembuka).
- **Kategori situasi pra-performa:**
  1. Pertandingan & aktivitas olahraga (`sports`).
  2. Presentasi & berbicara di depan umum (`public-speaking`).
  3. Ujian & tugas performa terfokus (`exam-task`).
  4. Situasi performa umum & persiapan harian (`general-performance`).
- **Contoh pola *self-talk* & alternatif realistis (non-toxic positivity):**
  - *Pola awal (kurang membantu):* "Kalau di awal saja suara saya bergetar, seluruh presentasi pasti hancur."
  - *Alternatif realistis (Swap):* "Gugup di menit pertama wajar terjadi; saya cukup fokus membaca kalimat pembuka dengan tempo pelan dan menjaga alur poin utama."
  - *Pola awal (olahraga):* "Satu kesalahan tadi berarti saya tidak siap bertanding hari ini."
  - *Alternatif realistis (Swap):* "Kesalahan sudah lewat; tugas saya sekarang mengecek posisi dan mengeksekusi langkah berikutnya."
- **Navigasi dek & penyaringan:**
  - Filter kategori situasi (*Semua* / 4 kategori khusus).
  - Navigasi `Kartu Sebelumnya` / `Kartu Berikutnya`, indikator posisi (`Kartu 2 dari 8`), serta panel `Apply` untuk menandai maksimal beberapa pernyataan pilihan pengguna ke ringkasan sesi (in-memory).
  - Opsi pengguna menuliskan satu versi kalimat *Swap* pribadi secara opsional di memori sesi (dibatasi panjang karakter wajar, tanpa pengiriman server).
- **Perbedaan konten ID dan EN:** Konten Bahasa Indonesia dan Bahasa Inggris disusun menggunakan padanan situasi dan ungkapan *self-talk* alami sesuai budaya bahasa masing-masing — bukan terjemahan kaku kata-per-kata — namun tetap menjaga struktur `id`, `category`, dan makna psikologis yang setara.

#### Spesifikasi Terukur Modul 2

| Aspek | Ketetapan Spesifikasi |
| :--- | :--- |
| **1. Tujuan** | Membantu pengguna mengenali pola *self-talk* pra-performa yang membebani dan memilih alternatif kalimat yang realistis serta berorientasi tindakan. |
| **2. Sasaran pengguna** | Individu yang mengalami dialog internal kritis atau kekhawatiran berlebihan menjelang olahraga, presentasi, atau ujian. |
| **3. Masukan yang diperlukan** | Pilihan kategori situasi, aksi navigasi dek kartu, pemilihan langkah *Stop–Identify–Swap–Apply*, serta (opsional) kalimat adaptasi pribadi di memori sesi. |
| **4. Alur kerja** | Pilih kategori situasi → baca pemicu (*Stop & Identify*) → buka langkah reframing & alternatif realistis (*Swap*) → pilih pernyataan pegangan (*Apply*) untuk dibawa ke situasi performa. |
| **5. Hasil yang diharapkan** | Pengguna memperoleh 1–3 kalimat *self-talk* realistis dan terarah yang terhimpun dalam ringkasan sesi sementara (in-memory) untuk dibaca ulang atau dicetak. |
| **6. Kebutuhan antarmuka** | Filter kategori berbasis tombol aksesibel (`aria-pressed`), tampilan kartu tunggal fokus dengan 4 tab/tahap berurutan (*Stop*, *Identify*, *Swap*, *Apply*), tombol navigasi sebelumnya/berikutnya, dan daftar pernyataan terpilih. |
| **7. Kebutuhan aksesibilitas** | Kartu bukan elemen *drag-only* atau *hover-only*; navigasi dek dan perubahan tahap dapat dijalankan lewat tombol keyboard standar dengan label `aria-label` jelas dan tanpa memicu perpindahan fokus mendadak. |
| **8. Batasan etika** | Tidak memaksakan optimisme palsu; tidak meniadakan emosi wajar seperti gugup atau kecewa; tidak mengklaim penghilangan kecemasan, penyembuhan gangguan, atau jaminan hasil performa. |
| **9. Risiko implementasi** | Kalimat *Swap* terdengar menggurui atau klise; ID kartu tidak sinkron saat ganti kategori/bahasa; teks input pribadi pengguna rentan XSS bila dirender tanpa escaping. Mitigasi: validasi skema kartu lewat unit test, pertahankan indeks aman saat filter/bahasa berubah, dan lakukan HTML escaping ketat pada setiap render teks. |
| **10. Rencana pengujian** | Pengujian validitas struktur seluruh kartu (`stopSwap.test.js`), pengujian fungsi filter kategori, batas indeks navigasi dek, pemilihan/pembatalan kalimat *Apply*, sanitasi XSS input pribadi, dan paritas kunci ID/EN seluruh kartu. |
| **11. Kriteria penerimaan** | (a) 100% kartu memiliki `id` unik, `category` valid, dan seluruh kunci terjemahan tersedia di `id.js` serta `en.js`; (b) filter kategori menghasilkan subset kartu non-kosong sesuai kategori tanpa error batas indeks; (c) pergantian bahasa `ID | EN` mempertahankan kartu aktif dan daftar pernyataan *Apply* terpilih di memori sesi; (d) payload HTML pada input kustom ter-escape penuh saat dirender. |

---

### 7.3 MODUL 3 — Lembar Sesi Regulasi Diri Tiga Fase

#### Kerangka Teoretis & Struktur Formulir

Modul 3 mengadaptasi model siklikal regulasi diri tiga fase dari Zimmerman (2000, 2002):

1. **Fase A — Forethought (Persiapan Sebelum Performa)**
   - **Penetapan tujuan:** Apa target proses yang realistis dan berada dalam kendali saya pada aktivitas ini?
   - **Analisis tugas atau situasi:** Bagian tersulit atau situasi pemicu utama apa yang perlu diantisipasi?
   - **Perencanaan strategi:** Strategi teknis/regulasi apa yang dipilih (termasuk hasil pilihan dari Modul 1 atau Modul 2 bila digunakan)?
   - **Persiapan diri:** Langkah singkat penyiapan kondisi fisik, perlengkapan, dan fokus sebelum mulai.
2. **Fase B — Performance (Pemantauan Selama Performa / Simulasi)**
   - **Pemantauan diri:** Sinyal fisik, pikiran, atau tempo apa yang perlu diamati selama aktivitas berjalan?
   - **Pengelolaan perhatian:** Jangkar fokus utama apa yang dipakai saat perhatian mulai terpecah?
   - **Penerapan strategi:** Bagaimana strategi yang dipilih dijalankan atau disesuaikan saat menghadapi tekanan?
   - **Pencatatan respons selama aktivitas:** Catatan singkat respons yang muncul selama sesi atau latihan.
3. **Fase C — Self-Reflection (Refleksi Setelah Aktivitas)**
   - **Evaluasi pengalaman:** Bagaimana kesesuaian jalannya aktivitas dengan tujuan proses awal?
   - **Hal yang berjalan baik:** Strategi atau kebiasaan apa yang efektif membantu menjaga ketenangan/fokus?
   - **Bagian yang perlu diperbaiki:** Hambatan spesifik apa yang muncul dan apa faktor yang masih dapat dikendalikan?
   - **Rencana perbaikan berikutnya:** Satu sampai dua langkah konkret untuk sesi latihan atau performa berikutnya.

#### Persyaratan Desain & Cetak Modul 3

- **Desain formulir:** Sederhana, terbagi jelas menjadi 3 bagian berurutan, pertanyaan singkat (maksimal 1–2 kalimat per butir), ruang isian (`textarea`/`input`) memadai dengan batas panjang aman, tanpa skor otomatis, tanpa ambang psikometrik, dan tanpa label klinis.
- **Persyaratan cetak PDF A4:** Ukuran kertas A4 portrait, target tepat **1–2 halaman**, aturan `@media print` terpisah dari tampilan layar, menyembunyikan tombol aksi/navigasi/header utilitas saat dicetak, serta mencegah blok pertanyaan atau kotak jawaban terpotong di batas halaman.
- **Status Fase 1:** Formulir interaktif Modul 3 dan aturan cetak PDF A4 penuh **belum dibangun dan belum diuji** pada Fase 1.

#### Spesifikasi Terukur Modul 3

| Aspek | Ketetapan Spesifikasi |
| :--- | :--- |
| **1. Tujuan** | Menyediakan lembar kerja terstruktur tiga fase (*Forethought*, *Performance*, *Self-Reflection*) untuk merencanakan, memantau, dan mengevaluasi regulasi diri dalam situasi performa, sekaligus siap dicetak ke PDF A4. |
| **2. Sasaran pengguna** | Pengguna yang sedang mempersiapkan aktivitas performa mendatang atau mengevaluasi aktivitas yang baru selesai (olahraga, presentasi, ujian, tugas). |
| **3. Masukan yang diperlukan** | Pilihan konteks aktivitas, isian singkat per butir pada ketiga fase (semua bersifat opsional agar pengguna fleksibel mengisi pra- maupun pasca-performa), serta aksi pratinjau/cetak (`window.print()`). |
| **4. Alur kerja** | Pilih konteks performa → isi Fase A (*Forethought*) sebelum aktivitas → isi Fase B (*Performance*) saat/usai simulasi → isi Fase C (*Self-Reflection*) setelah selesai → tinjau ringkasan lembar sesi dan cetak/simpan PDF A4. |
| **5. Hasil yang diharapkan** | Tersusun satu lembar sesi regulasi diri yang utuh di memori browser dan dapat dicetak menjadi dokumen PDF A4 1–2 halaman yang rapi dan mudah dibaca ulang. |
| **6. Kebutuhan antarmuka** | Penanda 3 fase berurutan, label pertanyaan singkat, `<textarea>` dengan penanda batas karakter dan ruang baca nyaman saat cetak, tombol *Reset Sesi* dengan konfirmasi aman, serta tombol *Cetak / Simpan PDF (A4)*. |
| **7. Kebutuhan aksesibilitas** | Setiap kolom formulir terhubung eksplisit dengan `<label for="...">` dan `aria-describedby` bila ada petunjuk, urutan fokus logis dari Fase A ke C, serta tidak ada kontrol wajib tersembunyi. |
| **8. Batasan etika** | Tidak menghasilkan diagnosis, skor total patologis, kategori klinis, atau rekomendasi terapi; menegaskan secara jelas pada lembar cetak bahwa dokumen adalah catatan refleksi pribadi edukatif. |
| **9. Risiko implementasi** | Isi `<textarea>` panjang terpotong atau tergulung (*scrollbar*) saat dicetak ke PDF A4; blok fase terbelah di tengah halaman; peralihan bahasa `ID | EN` menghapus ketikan pengguna. Mitigasi: sinkronkan cermin teks cetak (*print-mirror*) yang ter-escape aman pada `@media print`, gunakan `break-inside: avoid` terarah, dan simpan state jawaban terpisah dari kamus i18n. |
| **10. Rencana pengujian** | Pengujian state formulir tiga fase & sanitasi ringkasan (`sessionSheet.test.js`), pengujian preservasi isian saat ganti bahasa `ID | EN`, pengujian CSS `@media print` A4, serta verifikasi visual PDF A4 (1–2 halaman tanpa potongan) di peramban pada fase implementasi Modul 3. |
| **11. Kriteria penerimaan** | (a) Formulir memuat tepat 3 fase dengan 4 sub-komponen per fase sesuai spesifikasi; (b) tidak ada elemen skor klinis/diagnosis pada state maupun DOM; (c) mengganti bahasa `ID | EN` mempertahankan seluruh teks yang telah diketik pengguna 100%; (d) hasil cetak PDF A4 dari contoh isian penuh maupun kosong menghasilkan 1–2 halaman tanpa teks terpotong atau komponen navigasi layar yang ikut tercetak. |

---

## 8. Alur Interaksi Pengguna

Alur yang direncanakan pada implementasi penuh (belum aktif pada Fase 1):

```text
[Header Global: Identitas · Navigasi Modul · Pengalih Bahasa ID | EN (In-Memory)]
══════════════════════════════════════════════════════════════════════════════════
                                 [Beranda & Batas Etika Non-Klinis]
                                                 │
         ┌───────────────────────────────────────┼───────────────────────────────────────┐
         ▼                                       ▼                                       ▼
[Modul 1: PMR & Ritme Napas]         [Modul 2: Dek Kartu Stop & Swap]        [Modul 3: Lembar Sesi 3 Fase]
 - Audio default MATI                 - Stop -> Identify -> Swap -> Apply     - A. Forethought
 - Kontrol Mulai/Jeda/Lewati/Stop     - Filter kategori situasi               - B. Performance
 - Patuh prefers-reduced-motion       - Pilih pegangan self-talk              - C. Self-Reflection
         │                                       │                                       │
         └───────────────────────────────────────┴───────────────────────────────────────┘
                                                 │
                                                 ▼
                         [Cetak / Simpan PDF A4 (1–2 Halaman via @media print)]
                                                 │
                                                 ▼
              [Footer Global: Catatan Privasi Zero-Tracking · CreatorSignature (Layar Saja)]
```

---

## 9. Arsitektur Aplikasi dan Pembagian Tanggung Jawab Modul

Pola arsitektur mengadopsi prinsip rekayasa dari proyek acuan `platform-psikoedukasi` (diperiksa secara *read-only*) dan disesuaikan untuk kebutuhan toolkit tiga modul:

1. **Pemisahan Lapisan Kode (Vanilla JS ES Modules):**
   - `src/data/`: Data kanonis statis dan metadata (skema tahapan PMR, kartu Stop & Swap, struktur butir lembar sesi tiga fase, daftar referensi APA 7). Tidak boleh menyimpan logika DOM atau side effect.
   - `src/logic/`: Fungsi murni (*pure functions*), pengelola state in-memory, mesin timer PMR/napas, pengelola audio Web Audio API (`dependency injection` agar dapat diuji di Node.js tanpa DOM), serta berkas pengujian `*.test.js`.
   - `src/i18n/`: Kamus bahasa (`id.js`, `en.js`) dan pengelola bahasa in-memory (`i18n.js`) dengan mekanisme fallback aman ke `id`.
   - `src/components/`: Fungsi komponen render HTML ter-escape yang mengembalikan string markup semantik bersih tanpa memanggil API penyimpanan atau jaringan.
   - `src/styles/`: Stylesheet CSS3 dengan design tokens `:root`, aturan responsif mobile-first, `prefers-reduced-motion`, dan `@media print`.
   - `src/main.js`: Titik masuk aplikasi yang mengoordinasikan state in-memory tunggal, event delegation aman, sinkronisasi `<html lang>`, dan pembaruan DOM.
2. **Keamanan Rendering:** Seluruh teks dinamis (termasuk masukan opsional pengguna pada Modul 2 dan Modul 3) wajib melewati fungsi `escapeHtml()` sebelum disisipkan ke DOM, serta menolak URL di luar skema yang diizinkan.

---

## 10. Struktur Folder

### 10.1 Struktur Aktual Fase 1 (Sudah Dibuat)

```text
toolkit-regulasi-diri/
├── .gitignore
├── index.html
├── LICENSE
├── package-lock.json
├── package.json
├── RENCANA.md
├── STATUS.md
└── src/
    ├── logic/
    │   └── privacy.test.js
    ├── styles/
    │   └── main.css
    └── main.js
```

*(Catatan: `node_modules/` dan `dist/` adalah direktori hasil instalasi dan build lokal yang dikecualikan dari Git melalui `.gitignore`.)*

### 10.2 Struktur Folder yang Direncanakan (Fase Pengembangan Berikutnya)

```text
toolkit-regulasi-diri/
├── .gitignore
├── index.html
├── LICENSE
├── package-lock.json
├── package.json
├── RENCANA.md
├── STATUS.md
└── src/
    ├── components/
    │   ├── HomeView.js              # Rencana: Beranda & disclaimer etis non-klinis
    │   ├── PmrBreathingView.js      # Rencana: Antarmuka Modul 1 (PMR & ritme napas)
    │   ├── SessionSheetView.js      # Rencana: Antarmuka Modul 3 (lembar sesi 3 fase & cetak)
    │   ├── SiteChrome.js            # Rencana: Header navigasi, ID|EN, Footer & CreatorSignature
    │   └── StopSwapDeckView.js      # Rencana: Antarmuka Modul 2 (dek kartu Stop & Swap)
    ├── data/
    │   ├── pmrProtocol.js           # Rencana: Tahapan otot & parameter desain awal napas
    │   ├── references.js            # Rencana: Data kanonis referensi APA 7
    │   ├── sessionPrompts.js        # Rencana: Butir pertanyaan 3 fase regulasi diri
    │   └── stopSwapCards.js         # Rencana: Data dek kartu Stop & Swap
    ├── i18n/
    │   ├── en.js                    # Rencana: Kamus terjemahan Bahasa Inggris
    │   ├── i18n.js                  # Rencana: Pengelola bahasa aktif in-memory & fallback
    │   └── id.js                    # Rencana: Kamus terjemahan Bahasa Indonesia (default)
    ├── logic/
    │   ├── audioEngine.js           # Rencana: Pengelola Web Audio API offline (default mati)
    │   ├── audioEngine.test.js      # Rencana: Pengujian audio & fallback browser
    │   ├── i18n.test.js             # Rencana: Pengujian paritas kunci & preservasi state
    │   ├── pmrEngine.js             # Rencana: State machine tahapan PMR & ritme napas
    │   ├── pmrEngine.test.js        # Rencana: Pengujian transisi fase, jeda, lewati, hentikan
    │   ├── privacy.test.js          # Aktual Fase 1: Audit privasi dasar & zero-tracking
    │   ├── sessionSheet.js          # Rencana: Pengelolaan state 3 fase & sanitasi cetak
    │   ├── sessionSheet.test.js     # Rencana: Pengujian validasi & non-diagnosis Modul 3
    │   ├── stopSwap.js              # Rencana: Filter kategori, navigasi dek, pilihan Apply
    │   └── stopSwap.test.js         # Rencana: Pengujian logika dek & sanitasi input
    ├── styles/
    │   └── main.css                 # Aktual Fase 1 (dasar); diperluas untuk modul & cetak A4
    └── main.js                      # Aktual Fase 1 (kerangka); diperluas untuk orkestrasi aplikasi
```

---

## 11. Pengelolaan Bahasa Indonesia dan Inggris (ID/EN)

Aplikasi menggunakan **satu basis kode** dengan modul bahasa terpusat di `src/i18n/`:

1. **Pengelolaan bahasa aktif:** State `currentLanguage` (`'id'` atau `'en'`) dikelola di memori sesi (`src/i18n/i18n.js`) dengan default `'id'`. Kode bahasa tidak valid otomatis jatuh aman (*fallback*) ke `'id'`. Saat bahasa berganti, atribut `<html lang>` diperbarui secara sinkron (`id` ↔ `en`).
2. **Struktur kamus terjemahan:** `src/i18n/id.js` dan `src/i18n/en.js` memiliki struktur kunci hierarkis identik per domain (`common`, `home`, `pmr`, `stopSwap`, `sessionSheet`, `references`, `creator`).
3. **Pola penggunaan teks di komponen:** Komponen memanggil fungsi `t('kunci.jalur', params)` tanpa menulis teks antarmuka permanen secara *hardcoded*. Apabila suatu kunci hilang di kamus aktif, `t()` mengambil nilai dari kamus default `'id'`.
4. **Konsistensi pada ketiga modul & preservasi state:** Seluruh state aktivitas pengguna (tahap PMR aktif, kartu Stop & Swap yang sedang dibuka, kalimat terpilih, dan seluruh isian teks pada Lembar Sesi Tiga Fase) disimpan terpisah dari kamus teks sehingga pergantian `ID | EN` hanya merender ulang label tanpa menghapus progres pengguna.
5. **Perubahan teks `CreatorSignature`:** Atribusi pada komponen `CreatorSignature` membaca kunci `common.creator.attribution` sehingga otomatis berubah dari *"Dikembangkan oleh Yakob Yenbiser Marindal"* (`id`) menjadi *"Developed by Yakob Yenbiser Marindal"* (`en`).
6. **Pengujian paritas kunci:** Suite `i18n.test.js` pada fase implementasi wajib memverifikasi secara rekursif bahwa seluruh kunci pada `id.js` dan `en.js` simetris 100%, tidak ada string kosong, dan pengalihan bahasa tidak mereset state modul apa pun.

---

## 12. Sistem Tema dan Pedoman Desain

1. **Palet Warna Tenang Pra-Performa (Variabel CSS `:root`):**
   - Latar utama lembut (`#f5f7f8`), permukaan kartu putih bersih (`#ffffff`), aksen slate-teal tenang (`#234e5e`), kotak catatan etika bernuansa *parchment* hangat (`#fbf7ef`), serta warna fokus kontras tinggi (`#1a6178`).
2. **Kontras & Keterbacaan:** Teks utama dan tombol interaktif wajib memenuhi rasio kontras minimal WCAG 2.1 Level AA (≥ 4.5:1 untuk teks normal, ≥ 3:1 untuk komponen antarmuka & teks besar).
3. **Tipografi Sistem Lokal:** Menggunakan tumpukan font sistem (`system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif`) tanpa memuat font eksternal.
4. **Desain Responsif:** Pendekatan *mobile-first* dari lebar viewport `320px` (ponsel kecil) hingga `1440px` (desktop) tanpa scroll horizontal (`overflow-x: hidden` dengan tata letak fleksibel).

---

## 13. Spesifikasi `CreatorSignature`

> **Status Fase 1:** Komponen `CreatorSignature` **belum dibangun** pada Fase 1 dan baru didokumentasikan sebagai spesifikasi arsitektur wajib untuk fase implementasi antarmuka global.

1. **Lokasi dalam arsitektur:** Ditempatkan di `src/components/SiteChrome.js` sebagai bagian dari `SiteFooter()` dan hanya dirender di footer global aplikasi (bukan di header). Disembunyikan pada `@media print` agar ruang cetak PDF A4 tetap fokus pada Lembar Sesi Regulasi Diri.
2. **Spesifikasi visual & markup:**
   - **Monogram:** Inline SVG `YM` berukuran tepat `width="24" height="24"` (`viewBox="0 0 24 24"`, `aria-hidden="true"`, `focusable="false"`). Warna bingkai dan teks monogram menggunakan variabel tema proyek (`var(--color-accent)` / `var(--color-border-strong)` / `var(--color-text-primary)`).
   - **Atribusi Bahasa Indonesia:** `Dikembangkan oleh Yakob Yenbiser Marindal`
   - **Atribusi Bahasa Inggris:** `Developed by Yakob Yenbiser Marindal`
   - **Keterangan hak cipta & lisensi:** `© 2026 · MIT License`
   - **Tautan profil pasif:** Elemen `<a>` HTML biasa tanpa handler JavaScript pelacak:
     `<a href="https://github.com/yakobmarindal" target="_blank" rel="noopener noreferrer">GitHub</a>`
3. **Kebutuhan bahasa & tema:** Teks atribusi dan label aksesibilitas tautan eksternal mengikuti bahasa aktif `i18n`; warna dan tipografi mengikuti design tokens `:root`.
4. **Rencana pengujian:**
   - Verifikasi SVG monogram berukuran `24×24`, bersifat dekoratif (`aria-hidden="true"`), dan tidak menggunakan `<img>` atau aset eksternal.
   - Verifikasi atribusi berubah tepat antara ID dan EN serta menampilkan `© 2026 · MIT License`.
   - Verifikasi tautan GitHub memiliki `target="_blank"`, `rel="noopener noreferrer"`, bebas `onclick` pelacak, dan lolos audit zero-tracking sebagai tautan pasif.
   - Verifikasi `.creator-signature` disembunyikan di `@media print`.

---

## 14. Strategi Zero-Tracking dan Pengelolaan Data

1. **Larangan Jaringan & Pelacakan Runtime:** Aplikasi tidak memiliki backend, tidak mengirim data pengguna ke server mana pun, dan melarang keras penggunaan *analytics*, *tracking pixel*, *cookie* pelacakan, *third-party script*, font eksternal, gambar eksternal, iframe eksternal, maupun panggilan API eksternal pada fungsi inti.
2. **Pemisahan Tegas Fase Pengembangan vs Runtime:**
   - **Koneksi saat pengembangan:** Koneksi internet digunakan oleh pengembang hanya pada saat `npm install` untuk mengunduh Vite dan dependensi pengembangannya di lingkungan lokal.
   - **Koneksi saat runtime:** Setelah dibangun (`npm run build`), bundel aplikasi berjalan 100% secara lokal/statis di peramban pengguna tanpa melakukan satu pun permintaan jaringan keluar secara otomatis.
3. **Kebijakan Penyimpanan Data:**
   - Pemrosesan utama seluruh modul dijalankan di **memori peramban (*in-memory*)**.
   - Aplikasi dilarang menulis data refleksi atau data pribadi pengguna ke `localStorage`, `sessionStorage`, `IndexedDB`, atau `document.cookie` secara diam-diam. Apabila di masa depan fitur simpan draf lokal pernah diusulkan, fitur tersebut wajib bersifat opsional eksplisit dengan persetujuan pengguna, tombol hapus langsung, dan pembaruan dokumen arsitektur terlebih dahulu.
4. **Pengecualian Tautan Eksternal Pasif:** Tautan `<a href="https://...">` yang hanya dibuka ketika pengguna secara sadar mengeklik (seperti tautan pasif `https://github.com/yakobmarindal` pada `CreatorSignature` atau tautan DOI pada halaman referensi) **tidak** dihitung sebagai resource eksternal yang dimuat otomatis saat halaman dibuka. Kebijakan pengujian membedakan tautan pasif tersebut dari `<script>`, `<img>`, `<iframe>`, `<link rel="stylesheet">`, font eksternal, serta hint koneksi (`preconnect`/`prefetch`/`preload`).

---

## 15. Strategi Penggunaan Web Audio API secara Offline

1. **Lokasi modul rencana:** `src/logic/audioEngine.js` (mengadaptasi pola terisolasi yang teruji di Node.js dengan *dependency injection*).
2. **Keadaan default & aktivasi:** Status awal wajib `enabled = false`. `AudioContext` **tidak pernah** diinstansiasi saat halaman dimuat dan baru dibuat di dalam handler klik pengguna ketika pengguna mengaktifkan audio.
3. **Sintesis lokal murni:** Menghasilkan sinyal lembut berfrekuensi rendah-menengah menggunakan `OscillatorNode` (gelombang `sine`) dan `GainNode` (amplop naik-turun halus agar tidak mengagetkan). Tidak memuat berkas `.mp3`/`.wav` eksternal maupun streaming.
4. **Kendali & pembersihan:** Menyediakan metode `setEnabled()`, `toggle()`, `playPhaseCue()`, dan `stopAllSounds()`. Saat pengguna menekan *Hentikan* atau mematikan audio, seluruh node aktif dihentikan, diputus (`disconnect()`), dan `AudioContext` di-`suspend()`.
5. **Ketahanan lingkungan:** Aman dieksekusi di lingkungan Node.js (tanpa `window`) maupun peramban lama tanpa dukungan Web Audio API.

---

## 16. Persyaratan Aksesibilitas dan `prefers-reduced-motion`

1. **Semantik & Navigasi Keyboard:** Menggunakan landmark HTML5 (`<header>`, `<nav>`, `<main>`, `<footer>`), *skip-link* ke `#main-content`, urutan heading bertingkat tanpa melompati level, serta indikator `:focus-visible` yang jelas di setiap elemen interaktif.
2. **Dukungan Pembaca Layar:** Perubahan fase latihan pada Modul 1 dan umpan balik aksi pada Modul 2/3 diumumkan melalui `aria-live="polite"`. Ikon dekoratif dan monogram SVG memakai `aria-hidden="true"` dan `focusable="false"`.
3. **Non-Ketergantungan Modalitas Tunggal:** Informasi dan instruksi tidak boleh hanya bergantung pada suara (*audio cue*), animasi visual, atau perbedaan warna semata.
4. **Kepatuhan `prefers-reduced-motion`:** Aturan CSS `@media (prefers-reduced-motion: reduce)` sudah disiapkan sejak Fase 1 dan wajib dipatuhi pada seluruh komponen animasi di fase berikutnya; mekanisme JS juga memeriksa `window.matchMedia('(prefers-reduced-motion: reduce)').matches` bila diperlukan untuk menghentikan animasi terprogram.

---

## 17. Spesifikasi Cetak PDF A4

> **Status Fase 1:** Aturan `@media print` penuh untuk Modul 3 **belum diimplementasikan dan belum diuji** pada Fase 1; baru disiapkan sebagai fondasi minimal dan spesifikasi target.

1. **Konfigurasi halaman:** `@page { size: A4 portrait; margin: 12mm 14mm; }`.
2. **Target jumlah halaman:** Tepat **1–2 halaman A4** saat mencetak Lembar Sesi Regulasi Diri Tiga Fase (termasuk bila digabungkan dengan ringkasan kalimat *Swap* terpilih dari Modul 2).
3. **Pemisahan layar vs cetak:** Aturan `@media print` terpisah dari tampilan layar: menyembunyikan header navigasi, sakelar bahasa, tombol kontrol audio, tombol aksi layar, dan `.creator-signature`.
4. **Pencegahan pemotongan konten:** Setiap blok sub-pertanyaan dan kotak jawaban diberi `break-inside: avoid; page-break-inside: avoid;`, serta teks panjang pada `<textarea>` disinkronkan ke elemen teks cetak agar seluruh jawaban tercetak penuh tanpa terpotong *scrollbar*.

---

## 18. Rencana Pengujian

Seluruh pengujian otomatis dijalankan menggunakan **Node.js Built-in Test Runner** (`node --test`) tanpa framework pengujian pihak ketiga.

| Tahap | Berkas Pengujian | Cakupan Pengujian | Status |
| :--- | :--- | :--- | :--- |
| **Fase 1 (Aktual)** | `src/logic/privacy.test.js` | Audit HTML, CSS, JS aktual Fase 1 terhadap nol resource eksternal otomatis, nol tracking/analytics/storage/network API, validasi metadata author & `package.json`, serta uji pembedaan tautan `<a>` pasif. | **Aktif & Berjalan** |
| Fase Lanjutan | `src/logic/audioEngine.test.js` | Verifikasi default `enabled === false`, lazy `AudioContext`, cleanup node saat stop, dan fallback saat Web Audio tidak didukung. | Direncanakan |
| Fase Lanjutan | `src/logic/pmrEngine.test.js` | Verifikasi alur tahapan PMR & ritme napas, kontrol mulai/jeda/lewati/hentikan, dan kepatuhan mode tanpa animasi. | Direncanakan |
| Fase Lanjutan | `src/logic/stopSwap.test.js` | Verifikasi skema data kartu, filter kategori, navigasi dek, pemilihan *Apply*, dan sanitasi input kustom. | Direncanakan |
| Fase Lanjutan | `src/logic/sessionSheet.test.js` | Verifikasi state 3 fase, non-diagnosis/non-skor klinis, sanitasi XSS, dan kesiapan markup cetak. | Direncanakan |
| Fase Lanjutan | `src/logic/i18n.test.js` | Verifikasi paritas penuh kunci `id.js`/`en.js`, fallback ke `id`, preservasi state saat ganti bahasa, dan teks `CreatorSignature`. | Direncanakan |
| Fase Lanjutan | Audit Browser & Cetak PDF A4 | Uji manual/headless di peramban untuk responsivitas `320px–1440px`, 0 network request eksternal, keyboard navigation, dan hasil cetak A4 1–2 halaman. | Direncanakan |

---

## 19. Standar Dependensi dan Keamanan

1. **Kebijakan Dependensi Minimal:** `vite` adalah **satu-satunya** `devDependency` langsung pada `package.json`. Dilarang menambahkan framework UI (React, Vue, Tailwind, Bootstrap), pustaka audio eksternal, pustaka i18n eksternal, maupun framework test eksternal.
2. **Keamanan DOM & XSS:** Wajib menerapkan escaping HTML untuk setiap string yang dirender ke template literal HTML, validasi skema URL (`http:`/`https:` untuk tautan pasif yang diizinkan), serta larangan penggunaan `eval()` atau penyisipan skrip dinamis.
3. **Lisensi:** Menggunakan lisensi terbuka MIT (`LICENSE` penuh atas nama `Yakob Yenbiser Marindal`, tahun `2026`).

---

## 20. Kriteria Penerimaan Produk

### 20.1 Kriteria Penerimaan Fase 1 (Berlaku Sekarang)

1. `package.json` valid, `"license": "MIT"`, nol `dependencies`, hanya `vite` di `devDependencies`, dan `package-lock.json` terbentuk.
2. `index.html` memuat tepat satu `<meta name="author" content="Yakob Yenbiser Marindal" />`, tanpa aset/CDN/script/font/stylesheet eksternal.
3. `node --test` selesai dengan `exit code 0` dan seluruh test pada `src/logic/privacy.test.js` lulus.
4. `npm run build` oleh Vite selesai dengan `exit code 0` tanpa error.
5. `RENCANA.md` mencakup seluruh 22 bagian wajib dan memisahkan fitur aktual vs rencana; `STATUS.md` maksimal 45 baris dan mencerminkan keadaan aktual.
6. Repositori Git lokal berada di cabang `main` dengan tepat satu Commit #1 menggunakan pesan `chore: inisialisasi kerangka proyek toolkit-regulasi-diri dan RENCANA` dan working tree bersih (tanpa `git push`).

### 20.2 Kriteria Penerimaan Produk Utuh (Fase Lanjutan — Target MVP Akhir)

1. Ketiga modul inti berfungsi penuh di peramban tanpa backend, tanpa pelacakan, dan lolos seluruh suite pengujian unit `node --test`.
2. Audit *Network* saat runtime menunjukkan **0 permintaan keluar otomatis** ke domain eksternal.
3. Pengalih bahasa `ID | EN` mengubah seluruh antarmuka termasuk `CreatorSignature` dan `<html lang>` tanpa menghilangkan state sesi pengguna.
4. Modul 1 dapat diselesaikan penuh dengan audio mati dan pada mode `prefers-reduced-motion: reduce`.
5. Hasil ekspor cetak `@media print` Modul 3 menghasilkan **1–2 halaman A4 portrait** tanpa elemen terpotong.

---

## 21. Roadmap Fase Pengembangan Berikutnya

| Fase | Fokus Utama | Keluaran yang Ditargetkan |
| :--- | :--- | :--- |
| **Fase 1 (Saat Ini)** | Fondasi, Arsitektur & Dokumentasi | `RENCANA.md`, `STATUS.md`, `LICENSE`, kerangka Vite ES Modules, `privacy.test.js`, Git Commit #1. |
| **Fase 2** | Infrastruktur Inti & Sistem Dwibahasa | `src/i18n/` (`id.js`, `en.js`, `i18n.js`), `SiteChrome.js` + `CreatorSignature`, navigasi utama, utilitas `escapeHtml`. |
| **Fase 3** | Modul 1 — PMR & Ritme Napas | `audioEngine.js`, `pmrEngine.js`, `pmrProtocol.js`, `PmrBreathingView.js`, uji unit & uji evaluasi parameter durasi. |
| **Fase 4** | Modul 2 — Dek Kartu Stop & Swap | `stopSwapCards.js`, `stopSwap.js`, `StopSwapDeckView.js`, uji skema kartu & paritas konten ID/EN. |
| **Fase 5** | Modul 3 — Lembar Sesi Tiga Fase & Cetak A4 | `sessionPrompts.js`, `sessionSheet.js`, `SessionSheetView.js`, aturan lengkap `@media print` A4 1–2 halaman. |
| **Fase 6** | Audit Pra-Rilis, Aksesibilitas & Publikasi | Audit XSS, uji lintas peramban, verifikasi PDF A4 ID/EN, uji keyboard/screen reader, dan dokumentasi rilis. |

---

## 22. Referensi Ilmiah APA 7th Edition

### 22.1 Daftar Pustaka

1. Bernstein, D. A., Borkovec, T. D., & Hazlett-Stevens, H. (2000). *New directions in progressive relaxation training: A guidebook for helping professionals*. Praeger.
2. Fincham, G. W., Strauss, C., Montero-Marin, J., & Cavanagh, K. (2023). Effect of breathwork on stress and mental health: A meta-analysis of randomised-controlled trials. *Scientific Reports*, *13*, Article 432. https://doi.org/10.1038/s41598-022-27247-y
3. Gross, J. J. (2015). Emotion regulation: Current status and future prospects. *Psychological Inquiry*, *26*(1), 1–26. https://doi.org/10.1080/1047840X.2014.940781
4. Hatzigeorgiadis, A., Zourbanos, N., Galanis, E., & Theodorakis, Y. (2011). Self-talk and sports performance: A meta-analysis. *Perspectives on Psychological Science*, *6*(4), 348–356. https://doi.org/10.1177/1745691611413136
5. Jacobson, E. (1938). *Progressive relaxation: A physiological and clinical investigation of muscular states and their significance in psychology and medical practice* (2nd ed.). University of Chicago Press.
6. Latinjak, A. T., Hatzigeorgiadis, A., Comoutos, N., & Hardy, J. (2019). Speaking clearly … 10 years on: The case for an integrative perspective of self-talk in sport. *Sport, Exercise, and Performance Psychology*, *8*(4), 353–367. https://doi.org/10.1037/spy0000160
7. Muhammad Khir, S., Wan Mohd Yunus, W. M. A., Mahmud, N., Wang, R., Panatik, S. A., Mohd Sukor, M. S., & Nordin, N. A. (2024). Efficacy of progressive muscle relaxation in adults for stress, anxiety, and depression: A systematic review. *Psychology Research and Behavior Management*, *17*, 345–365. https://doi.org/10.2147/PRBM.S437277
8. Panadero, E. (2017). A review of self-regulated learning: Six models and four directions for research. *Frontiers in Psychology*, *8*, Article 422. https://doi.org/10.3389/fpsyg.2017.00422
9. Zaccaro, A., Piarulli, A., Laurino, M., Garbella, E., Menicucci, D., Neri, B., & Gemignani, A. (2018). How breath-control can change your life: A systematic review on psycho-physiological correlates of slow breathing. *Frontiers in Human Neuroscience*, *12*, Article 353. https://doi.org/10.3389/fnhum.2018.00353
10. Zimmerman, B. J. (2000). Attaining self-regulation: A social cognitive perspective. In M. Boekaerts, P. R. Pintrich, & M. Zeidner (Eds.), *Handbook of self-regulation* (pp. 13–39). Academic Press. https://doi.org/10.1016/B978-012109890-2/50031-7
11. Zimmerman, B. J. (2002). Becoming a self-regulated learner: An overview. *Theory Into Practice*, *41*(2), 64–70. https://doi.org/10.1207/s15430421tip4102_2

### 22.2 Pemetaan Referensi ke Modul dan Konsep Produk

| No. | Referensi Singkat | Modul / Konsep yang Didukung | Dukungan Konseptual dalam Rancangan |
| :--- | :--- | :--- | :--- |
| 1 | Jacobson (1938) | Modul 1 — PMR | Sumber historis primer teknik kontraksi-relaksasi otot bertahap untuk menurunkan ketegangan somatik. |
| 2 | Bernstein et al. (2000) | Modul 1 — PMR | Panduan terstruktur kelompok otot dan urutan latihan relaksasi progresif terapan. |
| 3 | Muhammad Khir et al. (2024) | Modul 1 — PMR | Tinjauan sistematis terkini mengenai efektivitas PMR pada orang dewasa untuk stres, kecemasan, dan suasana hati. |
| 4 | Zaccaro et al. (2018) | Modul 1 — Ritme Napas | Tinjauan sistematis korelasi psiko-fisiologis teknik pernapasan lambat terhadap ketenangan dan regulasi otonom. |
| 5 | Fincham et al. (2023) | Modul 1 — Ritme Napas | Meta-analisis uji acak terkontrol mengenai dampak intervensi pernapasan terhadap stres subjektif. |
| 6 | Gross (2015) | Modul 2 & Kerangka Umum Regulasi Emosi | Landasan konseptual proses regulasi emosi (termasuk perubahan penilaian kognitif terhadap situasi pemicu). |
| 7 | Hatzigeorgiadis et al. (2011) | Modul 2 — Stop & Swap (*Self-Talk*) | Meta-analisis efek *self-talk* instruksional dan motivasional terhadap performa olahraga dan tugas terfokus. |
| 8 | Latinjak et al. (2019) | Modul 2 — Stop & Swap (*Self-Talk*) | Kerangka integratif yang membedakan *self-talk* organik/refleksif dan *self-talk* terarah pada tujuan (*goal-directed*) untuk langkah *Stop–Identify–Swap–Apply*. |
| 9 | Zimmerman (2000) | Modul 3 — Lembar Sesi Tiga Fase | Sumber primer model siklikal regulasi diri tiga fase: *Forethought*, *Performance*, dan *Self-Reflection*. |
| 10 | Zimmerman (2002) | Modul 3 — Lembar Sesi Tiga Fase | Rincian sub-proses tiap fase (penetapan tujuan, strategi, pemantauan diri, evaluasi diri) yang diadaptasi ke butir lembar kerja non-klinis. |
| 11 | Panadero (2017) | Modul 3 — Kerangka Komparatif Regulasi Diri | Tinjauan komparatif model regulasi diri yang memvalidasi posisi dan komponen model siklikal Zimmerman untuk penerapan edukatif. |

### 22.3 Catatan Transparansi Verifikasi dan Keterbatasan

- Metadata bibliografis seluruh 11 sumber serta 9 DOI di atas diverifikasi melalui penelusuran indeks ilmiah daring (PubMed/PMC, ScienceDirect, SAGE, Taylor & Francis, Nature Scientific Reports, Frontiers, serta repositori akademik) pada 11 Desember 2026.
- Dua sumber buku klasik/akademik primer (Jacobson, 1938; Bernstein et al., 2000) memang tidak memiliki DOI pada edisi rujukan aslinya dan dituliskan tanpa DOI sesuai aturan APA 7.
- Pemeriksaan naskah penuh (*full-text*) PDF berbayar dan uji resolusi HTTP langsung ke `https://doi.org/...` dari lingkungan eksekusi proyek tidak dilakukan pada Fase 1; isi rujukan mendalam wajib ditelaah ulang ketika menyusun salinan edukatif per modul pada fase pengembangan berikutnya.
