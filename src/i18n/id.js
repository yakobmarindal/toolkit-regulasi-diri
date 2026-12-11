function deepFreeze(target) {
  if (target && typeof target === 'object' && !Object.isFrozen(target)) {
    Object.freeze(target);
    for (const value of Object.values(target)) {
      deepFreeze(value);
    }
  }
  return target;
}

export const id = deepFreeze({
  product: {
    name: 'Toolkit Interaktif Regulasi Diri & Ketenangan Pra-Performa',
    shortName: 'Toolkit Regulasi Diri',
    tagline: 'Panduan edukatif sisi klien untuk ketenangan, penataan self-talk, dan refleksi pra-performa.',
  },
  ethics: {
    heading: 'Batas Etika Non-Klinis',
    disclaimer:
      'Toolkit ini bersifat edukatif non-klinis. Bukan alat diagnosis, terapi, psikoterapi, atau pengganti bantuan tenaga profesional.',
    physicalSafety:
      'Jaga kenyamanan tubuh: jangan menegangkan otot yang sedang nyeri, cedera, atau kram, dan hentikan atau lewati tahap jika muncul pusing.',
    printFooterNote:
      'Catatan refleksi pribadi edukatif non-klinis — bukan dokumen diagnosis maupun evaluasi psikometrik.',
  },
  modules: {
    pmr: {
      label: 'Modul 1 — Pemandu Relaksasi Otot Progresif (PMR) & Ritme Napas',
      shortLabel: 'PMR & Ritme Napas',
      description:
        'Panduan bertahap kontraksi-relaksasi otot dan ritme napas pelan dengan isyarat audio lokal opsional (mati secara default).',
    },
    stopSwap: {
      label: 'Modul 2 — Dek Kartu Stop & Swap',
      shortLabel: 'Stop & Swap',
      description:
        'Dek kartu terstruktur untuk mengenali pola self-talk pra-performa dan memilih alternatif kalimat yang realistis serta berorientasi tindakan.',
    },
    sessionSheet: {
      label: 'Modul 3 — Lembar Sesi Regulasi Diri Tiga Fase',
      shortLabel: 'Lembar Sesi 3 Fase',
      description:
        'Lembar refleksi terstruktur mengikuti fase Forethought, Performance, dan Self-Reflection dengan ringkasan siap cetak.',
    },
  },
  pmr: {
    modes: {
      pmr: 'Relaksasi Otot Progresif (PMR)',
      breathing: 'Ritme Napas Pelan',
      combined: 'Kombinasi PMR & Ritme Napas',
    },
    statuses: {
      idle: 'Siap dimulai',
      running: 'Sedang berlangsung',
      paused: 'Dijeda',
      completed: 'Selesai',
    },
    phases: {
      tense: 'Tegangkan ringan',
      release: 'Lepaskan dan sadari rasa rileks',
      inhale: 'Tarik napas perlahan',
      hold: 'Jeda nyaman singkat',
      exhale: 'Hembuskan perlahan',
    },
    designParameterNote:
      'Durasi langkah dan pola napas ini merupakan parameter desain awal untuk kenyamanan latihan, bukan dosis klinis maupun klaim durasi paling efektif.',
    muscleGroups: {
      handsForearms: {
        name: 'Tangan dan lengan bawah',
        tenseInstruction: 'Kepalkan kedua tangan secara ringan tanpa menekan kuku, rasakan ketegangan lembut di lengan bawah.',
        releaseInstruction: 'Buka kepalan jari secara perlahan dan biarkan tangan serta lengan bawah beristirahat lemas.',
      },
      shouldersNeck: {
        name: 'Bahu dan leher bagian atas',
        tenseInstruction: 'Angkat kedua bahu perlahan ke arah telinga secukupnya tanpa menahan napas.',
        releaseInstruction: 'Turunkan bahu perlahan hingga jatuh alami dan rasakan ruang di leher bagian atas mengendur.',
      },
      faceJaw: {
        name: 'Wajah dan rahang',
        tenseInstruction: 'Kerutkan dahi ringan dan rapatkan bibir tanpa mengatupkan gigi secara keras.',
        releaseInstruction: 'Kendurkan dahi, pipi, dan biarkan rahang sedikit terbuka rileks.',
      },
      upperBackChest: {
        name: 'Punggung atas dan dada',
        tenseInstruction: 'Tarik kedua tulang belikat sedikit ke belakang hingga dada terasa terbuka ringan.',
        releaseInstruction: 'Kembalikan posisi bahu ke sikap netral yang nyaman dan lepaskan tarikan di punggung atas.',
      },
      abdomenLowerBack: {
        name: 'Perut dan punggung bawah',
        tenseInstruction: 'Kencangkan otot perut secara ringan seolah bersiap menerima sentuhan lembut.',
        releaseInstruction: 'Lepaskan ketegangan otot inti dan biarkan perut kembali bergerak bebas mengikuti napas.',
      },
      legsFeet: {
        name: 'Tungkai atas dan telapak kaki',
        tenseInstruction: 'Luruskan atau tekan ringan telapak kaki ke lantai sambil menegangkan otot paha dan betis secukupnya.',
        releaseInstruction: 'Kendurkan paha, betis, dan jari kaki sepenuhnya lalu rasakan topangan lantai atau kursi.',
      },
    },
    breathingSteps: {
      inhale: {
        label: 'Tarik Napas',
        instruction: 'Tarik napas pelan melalui hidung dengan bahu tetap santai.',
      },
      hold: {
        label: 'Jeda Nyaman',
        instruction: 'Tahan sangat singkat bila terasa nyaman; lewati jika kurang nyaman.',
      },
      exhale: {
        label: 'Hembuskan Perlahan',
        instruction: 'Hembuskan napas perlahan dan teratur sambil mengendurkan ketegangan tubuh.',
      },
    },
    audio: {
      disabledLabel: 'Audio mati (default)',
      enabledLabel: 'Audio lokal aktif',
      unsupportedMessage: 'Peramban atau lingkungan ini tidak mendukung Web Audio API; panduan tetap berjalan penuh secara visual dan teks.',
      safetyNote: 'Audio dihasilkan secara lokal di perangkat Anda hanya setelah diaktifkan secara eksplisit.',
    },
  },
  stopSwap: {
    stages: {
      stop: {
        label: 'Stop',
        description: 'Sadari pola self-talk yang muncul tanpa menghakimi diri sendiri.',
      },
      identify: {
        label: 'Identify',
        description: 'Kenali konteks situasi performa yang memicu pola pikiran tersebut.',
      },
      swap: {
        label: 'Swap',
        description: 'Susun ulang menjadi pernyataan alternatif yang realistis dan seimbang.',
      },
      apply: {
        label: 'Apply',
        description: 'Pilih langkah tindakan nyata yang dapat langsung dijalankan saat ini.',
      },
    },
    categories: {
      all: 'Semua Situasi',
      sports: 'Olahraga & Pertandingan',
      'public-speaking': 'Presentasi & Bicara di Depan Umum',
      'exam-task': 'Ujian & Tugas Terfokus',
      'general-performance': 'Performa Umum',
    },
    emptyFilterMessage: 'Belum ada kartu yang cocok dengan filter kategori saat ini.',
    nonToxicNote:
      'Alternatif self-talk dirancang realistis dan berorientasi langkah proses—bukan paksaan berpikir positif atau jaminan hasil performa.',
  },
  sessionSheet: {
    title: 'Lembar Sesi Regulasi Diri Tiga Fase',
    phases: {
      forethought: {
        label: 'Fase 1: Forethought (Persiapan Sebelum Performa)',
        subtitle: 'Menetapkan tujuan proses, memetakan situasi, memilih strategi, dan menyiapkan diri.',
        fields: {
          target: 'Target proses yang berada dalam kendali diri',
          context: 'Konteks atau situasi performa yang dihadapi',
          preparation: 'Persiapan kondisi fisik, perlengkapan, dan fokus awal',
          strategy: 'Strategi regulasi yang direncanakan',
        },
      },
      performance: {
        label: 'Fase 2: Performance (Pemantauan Selama Aktivitas)',
        subtitle: 'Memantau sinyal diri, mengarahkan perhatian, menerapkan teknik, dan mencatat respons.',
        fields: {
          selectedTechnique: 'Teknik PMR atau ritme napas yang dipilih',
          selectedCardIds: 'Kartu pegangan Stop & Swap yang dipilih',
          selfMonitoring: 'Catatan pemantauan diri (sinyal fisik, pikiran, atau fokus)',
          activityResponse: 'Respons dan penyesuaian selama aktivitas berjalan',
        },
      },
      selfReflection: {
        label: 'Fase 3: Self-Reflection (Refleksi Setelah Aktivitas)',
        subtitle: 'Mengevaluasi pengalaman, mengenali kekuatan, hambatan, dan langkah perbaikan.',
        fields: {
          reflectionNotes: 'Evaluasi pengalaman secara keseluruhan',
          whatWentWell: 'Hal yang berjalan baik dan membantu ketenangan/fokus',
          toImprove: 'Bagian yang masih perlu diperbaiki atau disesuaikan',
          nextActionPlan: 'Rencana tindak lanjut untuk sesi berikutnya',
        },
      },
    },
    summary: {
      heading: 'Ringkasan Lembar Sesi Regulasi Diri',
      emptyFieldPlaceholder: '(Belum diisi)',
      selectedTechniqueNone: '(Belum memilih teknik PMR/ritme napas)',
      selectedCardsNone: '(Belum memilih kartu Stop & Swap)',
      languageLabel: 'Bahasa ringkasan',
    },
  },
  validation: {
    invalidLanguage: 'Kode bahasa tidak dikenali; sistem kembali ke bahasa Indonesia (id).',
    invalidMode: 'Mode latihan tidak dikenali.',
    invalidTickDelta: 'Nilai perubahan waktu harus berupa angka valid lebih dari atau sama dengan nol.',
    invalidActionForStatus: 'Aksi tidak dapat dijalankan pada status sesi saat ini.',
    invalidCategory: 'Kategori kartu Stop & Swap tidak valid.',
    cardNotFound: 'Kartu Stop & Swap dengan ID tersebut tidak ditemukan.',
    invalidPhase: 'Fase lembar sesi tidak dikenali.',
    invalidField: 'Kolom atau nilai masukan lembar sesi tidak valid.',
    emptyTextNotice: 'Teks masukan masih kosong.',
  },
  creator: {
    name: 'Yakob Yenbiser Marindal',
    monogram: 'YM',
    attribution: 'Dikembangkan oleh Yakob Yenbiser Marindal',
    copyrightLicense: '© 2026 · MIT License',
    githubLabel: 'GitHub',
    githubUrl: 'https://github.com/yakobmarindal',
  },
});
