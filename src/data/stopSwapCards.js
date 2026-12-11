/**
 * Data statis dek kartu Modul 2 — Stop & Swap.
 *
 * Catatan desain awal:
 * - Berisi 8 kartu awal (2 kartu untuk masing-masing dari 4 kategori situasi pra-performa)
 *   agar fungsi filter dan navigasi dek dapat diuji secara penuh.
 * - Jumlah 8 kartu merupakan keputusan desain awal untuk pengembangan, bukan jumlah yang
 *   telah tervalidasi secara ilmiah.
 * - Seluruh alternatif Swap berorientasi pada langkah realistis dan tindakan terukur tanpa
 *   toxic positivity, klaim penyembuhan, atau jaminan keberhasilan performa.
 */

function deepFreeze(target) {
  if (target && typeof target === 'object' && !Object.isFrozen(target)) {
    Object.freeze(target);
    for (const value of Object.values(target)) {
      deepFreeze(value);
    }
  }
  return target;
}

export const STOP_SWAP_CATEGORIES = Object.freeze({
  ALL: 'all',
  SPORTS: 'sports',
  PUBLIC_SPEAKING: 'public-speaking',
  EXAM_TASK: 'exam-task',
  GENERAL_PERFORMANCE: 'general-performance',
});

export const VALID_CARD_CATEGORIES = Object.freeze([
  STOP_SWAP_CATEGORIES.SPORTS,
  STOP_SWAP_CATEGORIES.PUBLIC_SPEAKING,
  STOP_SWAP_CATEGORIES.EXAM_TASK,
  STOP_SWAP_CATEGORIES.GENERAL_PERFORMANCE,
]);

export const STOP_SWAP_STAGES = Object.freeze(['stop', 'identify', 'swap', 'apply']);

export const STOP_SWAP_DECK_METADATA = Object.freeze({
  status: 'initial-design-deck',
  scientificallyValidatedCount: false,
  cardsPerCategoryMinimum: 2,
  totalCards: 8,
});

export const STOP_SWAP_CARDS = deepFreeze([
  {
    id: 'sport-mistake-recovery',
    category: STOP_SWAP_CATEGORIES.SPORTS,
    referenceIds: ['hatzigeorgiadis-2011-selftalk', 'latinjak-2019-selftalk'],
    content: {
      id: {
        title: 'Pemulihan Setelah Kesalahan Awal',
        stop: 'Satu kesalahan barusan berarti saya tampil buruk sepanjang pertandingan.',
        identify: 'Muncul tepat setelah melakukan kesalahan teknik pertama saat pertandingan masih berjalan.',
        swap: 'Kesalahan tadi sudah selesai; fokus saya sekarang adalah mengecek posisi dan mengeksekusi tugas terdekat.',
        apply: 'Tarik satu napas teratur lalu sebutkan satu petunjuk teknis singkat untuk aksi berikutnya.',
      },
      en: {
        title: 'Resetting After an Early Error',
        stop: 'That single mistake means the whole match is going to fall apart.',
        identify: 'Shows up right after an early technical error while play is still underway.',
        swap: 'That play is over; my job right now is to check my stance and execute the very next cue.',
        apply: 'Take one steady exhale and name one concrete physical cue for the next point.',
      },
    },
  },
  {
    id: 'sport-prematch-tightness',
    category: STOP_SWAP_CATEGORIES.SPORTS,
    referenceIds: ['gross-2015-emotion-regulation', 'latinjak-2019-selftalk'],
    content: {
      id: {
        title: 'Ketegangan Menjelang Peluit Mulai',
        stop: 'Jantung berdebar kencang artinya saya belum siap bertanding.',
        identify: 'Muncul di ruang tunggu atau garis start sesaat sebelum pertandingan dimulai.',
        swap: 'Debar jantung adalah tanda tubuh bersiap bergerak; saya tetap bisa mengatur tempo awal langkah demi langkah.',
        apply: 'Kendurkan bahu saat pemanasan terakhir dan pilih target fokus untuk dua menit pertama.',
      },
      en: {
        title: 'Pre-Start Physical Activation',
        stop: 'My heart is racing, which means I am not ready to compete.',
        identify: 'Appears in the staging area or at the starting line just before competition begins.',
        swap: 'An elevated pulse is normal readiness before effort; I can still pace my opening minutes steadily.',
        apply: 'Drop your shoulders during your final warm-up breath and pick one process cue for the first two minutes.',
      },
    },
  },
  {
    id: 'speaking-opening-nerves',
    category: STOP_SWAP_CATEGORIES.PUBLIC_SPEAKING,
    referenceIds: ['gross-2015-emotion-regulation', 'latinjak-2019-selftalk'],
    content: {
      id: {
        title: 'Suara Bergetar di Menit Pertama',
        stop: 'Kalau kalimat pembuka terdengar gugup, seluruh presentasi pasti gagal.',
        identify: 'Muncul saat berdiri di depan audiens atau menyalakan mikrofon sebelum kalimat pertama.',
        swap: 'Gugup di menit awal adalah hal yang sering terjadi; saya cukup menyampaikan pembukaan dengan tempo sedikit lebih pelan.',
        apply: 'Jeda satu detik sebelum bicara, lihat catatan poin pembuka, lalu ucapkan kalimat pertama dengan jelas.',
      },
      en: {
        title: 'Shaky Voice in the Opening Minute',
        stop: 'If my voice wobbles at the start, the entire talk will fail.',
        identify: 'Triggered when stepping up to the lectern or unmuting right before the opening line.',
        swap: 'Opening nerves are common; speaking slightly slower for the first two sentences helps my voice settle.',
        apply: 'Pause for one beat, glance at your opening anchor note, and deliver the first sentence at a measured pace.',
      },
    },
  },
  {
    id: 'speaking-blank-moment',
    category: STOP_SWAP_CATEGORIES.PUBLIC_SPEAKING,
    referenceIds: ['latinjak-2019-selftalk', 'hatzigeorgiadis-2011-selftalk'],
    content: {
      id: {
        title: 'Lupa Urutan Poin di Tengah Paparan',
        stop: 'Kalau saya lupa satu kalimat, audiens langsung menganggap saya tidak menguasai materi.',
        identify: 'Muncul saat perpindahan slide atau ketika perhatian sempat terpecah di tengah penyampaian.',
        swap: 'Jeda singkat untuk melihat catatan bukan tanda gagal; itu memberi ruang agar poin inti tersampaikan akurat.',
        apply: 'Berhenti sejenak, cek kata kunci pada catatan, dan lanjutkan dari ide utama terdekat.',
      },
      en: {
        title: 'Losing Your Place Mid-Talk',
        stop: 'If I forget one line, everyone will think I do not know my topic.',
        identify: 'Occurs during a slide transition or brief distraction in the middle of a presentation.',
        swap: 'Taking a brief pause to check my notes keeps the main point clear and accurate.',
        apply: 'Pause calmly, read the next keyword on your outline, and bridge straight to the core idea.',
      },
    },
  },
  {
    id: 'exam-hard-first-item',
    category: STOP_SWAP_CATEGORIES.EXAM_TASK,
    referenceIds: ['hatzigeorgiadis-2011-selftalk', 'gross-2015-emotion-regulation'],
    content: {
      id: {
        title: 'Menemui Soal Sulit di Awal Ujian',
        stop: 'Soal nomor satu saja terasa buntu, berarti saya tidak bisa mengerjakan ujian ini.',
        identify: 'Muncul saat membaca butir awal ujian yang belum langsung dikenali jawabannya.',
        swap: 'Satu soal sulit belum mencerminkan keseluruhan lembar soal; saya dapat menandainya dan mengerjakan butir yang lebih jelas dulu.',
        apply: 'Tandai soal tersebut, beralih ke pertanyaan berikutnya, lalu kembali setelah ritme kerja terbentuk.',
      },
      en: {
        title: 'Stalling on an Early Tough Question',
        stop: 'I am stuck on the very first item, so I am going to bomb this whole exam.',
        identify: 'Arises when reading an opening question whose answer is not immediately obvious.',
        swap: 'One difficult item does not define the entire test; I can flag it and build momentum on clearer questions first.',
        apply: 'Mark the question for review, move to the next item, and return with your remaining time budget.',
      },
    },
  },
  {
    id: 'exam-time-pressure',
    category: STOP_SWAP_CATEGORIES.EXAM_TASK,
    referenceIds: ['latinjak-2019-selftalk', 'hatzigeorgiadis-2011-selftalk'],
    content: {
      id: {
        title: 'Tekanan Sisa Waktu Pengerjaan Tugas',
        stop: 'Waktunya tinggal sedikit, semuanya pasti berantakan kalau saya tidak terburu-buru.',
        identify: 'Muncul ketika melihat sisa waktu tinggal seperempat sementara beberapa bagian masih kosong.',
        swap: 'Panik justru menyita perhatian; membagi sisa menit untuk bagian bernilai utama jauh lebih membantu.',
        apply: 'Urutkan sisa bagian dari yang paling siap diselesaikan dan kerjakan satu langkah pada satu waktu.',
      },
      en: {
        title: 'Facing Tight Time Pressure',
        stop: 'There is barely any time left; everything will fall apart unless I rush.',
        identify: 'Triggered when noticing the clock winding down while sections are still incomplete.',
        swap: 'Rushing blindly creates avoidable errors; allocating my remaining minutes by priority is more effective.',
        apply: 'List the remaining parts in priority order and complete the highest-value step next.',
      },
    },
  },
  {
    id: 'general-perfection-trap',
    category: STOP_SWAP_CATEGORIES.GENERAL_PERFORMANCE,
    referenceIds: ['gross-2015-emotion-regulation', 'latinjak-2019-selftalk'],
    content: {
      id: {
        title: 'Tuntutan Harus Sempurna Sebelum Mulai',
        stop: 'Kalau tidak bisa tampil sempurna dari awal sampai akhir, lebih baik tidak usah tampil.',
        identify: 'Muncul saat menunda latihan akhir atau merasa ragu menjelang evaluasi performa.',
        swap: 'Performa yang konsisten dibangun dari eksekusi yang cukup baik dan terarah, bukan kesempurnaan mutlak.',
        apply: 'Tetapkan standar proses yang realistis untuk hari ini dan mulai dari langkah pembuka yang sudah disiapkan.',
      },
      en: {
        title: 'All-or-Nothing Perfection Pressure',
        stop: 'If I cannot perform flawlessly from start to finish, there is no point trying.',
        identify: 'Appears during final preparation or when hesitating right before an evaluation.',
        swap: 'Reliable performance comes from executing prepared fundamentals well enough, not absolute perfection.',
        apply: 'Choose one realistic process standard for today and start with your prepared opening step.',
      },
    },
  },
  {
    id: 'general-comparison-noise',
    category: STOP_SWAP_CATEGORIES.GENERAL_PERFORMANCE,
    referenceIds: ['hatzigeorgiadis-2011-selftalk', 'gross-2015-emotion-regulation'],
    content: {
      id: {
        title: 'Membandingkan Diri di Ruang Tunggu',
        stop: 'Orang lain terlihat jauh lebih tenang dan siap dibandingkan saya.',
        identify: 'Muncul saat mengamati peserta lain di ruang tunggu sebelum giliran performa tiba.',
        swap: 'Ketenangan luar orang lain tidak menggambarkan isi pikiran mereka; kendali saya ada pada persiapan saya sendiri.',
        apply: 'Alihkan perhatian kembali ke daftar periksa singkat dan ritme napas Anda sendiri.',
      },
      en: {
        title: 'Comparing Yourself in the Waiting Area',
        stop: 'Everyone else looks much calmer and better prepared than I am.',
        identify: 'Shows up while watching other participants before your turn begins.',
        swap: 'Other people’s outward appearance does not show what they feel inside; my focus belongs on my own preparation.',
        apply: 'Bring attention back to your brief readiness checklist and steady breathing pace.',
      },
    },
  },
]);
