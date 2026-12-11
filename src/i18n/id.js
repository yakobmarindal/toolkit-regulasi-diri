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
  ui: {
    skipToMain: 'Lewati ke konten utama',
    primaryNavLabel: 'Navigasi panel utama',
    languageSwitcher: {
      groupLabel: 'Pilihan bahasa antarmuka',
      idLabel: 'Gunakan Bahasa Indonesia',
      enLabel: 'Gunakan Bahasa Inggris',
    },
    share: {
      headerActionsLabel: 'Pengaturan bahasa dan berbagi',
      buttonLabel: 'Bagikan',
      panelTitle: 'Bagikan toolkit ini',
      panelDescription:
        'Bagikan pesan undangan edukatif beserta tautan publik aplikasi kepada rekan atau peserta yang membutuhkan latihan ketenangan pra-performa.',
      previewLabel: 'Pratinjau pesan undangan',
      privacyNote: 'Catatan sesi pribadi Anda tidak ikut dibagikan.',
      copyBtn: 'Salin Pesan & Tautan',
      copySuccess: 'Tersalin! Siap ditempel ke WhatsApp atau pesan lain.',
      copyManualFallback: 'Penyalinan otomatis tidak tersedia. Salin pesan dari kotak pratinjau.',
      nativeShareBtn: 'Bagikan via Aplikasi',
      nativeShareSuccess: 'Dialog berbagi perangkat berhasil dibuka.',
      nativeShareError:
        'Berbagi via aplikasi perangkat tidak dapat diselesaikan. Gunakan tombol salin atau salin manual dari pratinjau.',
      closeBtn: 'Tutup',
    },
    externalLinkSrOnly: '(buka di tab baru)',
    privacyFooterNote: '100% client-side · Tanpa pelacakan · Tanpa penyimpanan persisten',
    panels: {
      pmr: 'PMR & Ritme Napas',
      stopSwap: 'Stop & Swap',
      sessionSheet: 'Lembar Sesi',
      references: 'Referensi & Etika',
    },
    pmr: {
      modeGroupLabel: 'Pilihan mode latihan PMR dan napas',
      controlsLabel: 'Kontrol sesi latihan',
      startBtn: 'Mulai',
      pauseBtn: 'Jeda',
      resumeBtn: 'Lanjut',
      nextBtn: 'Langkah Berikutnya',
      skipBtn: 'Lewati',
      resetBtn: 'Reset',
      audioToggleLabel: 'Audio Cue Lokal',
      audioStatusOn: 'Aktif (lokal)',
      audioStatusOff: 'Mati (default)',
      audioUnsupported: 'Audio lokal tidak didukung peramban ini',
      audioErrorPrefix: 'Audio tidak dapat dijalankan',
      activeModeLabel: 'Mode aktif',
      activeStepLabel: 'Langkah aktif',
      stepCounter: 'Langkah {current} dari {total}',
      muscleGroupLabel: 'Kelompok otot',
      breathingCycleLabel: 'Siklus napas {cycle}',
      phaseLabel: 'Tahap',
      stepRemainingLabel: 'Sisa waktu langkah',
      totalElapsedLabel: 'Total waktu berjalan',
      completedMessage: 'Seluruh langkah latihan telah selesai. Anda dapat mengulang atau memilih teknik ini untuk Lembar Sesi.',
      useInSessionBtn: 'Gunakan Teknik Ini di Lembar Sesi',
      techniqueSyncedAnnouncement: 'Teknik {mode} dipilih untuk Lembar Sesi.',
      safetyHeading: 'Catatan Kenyamanan & Etika Latihan',
      voluntaryNote: 'Latihan bersifat edukatif dan sukarela. Anda dapat menjeda, melewati tahap, atau berhenti kapan saja bila merasa kurang nyaman.',
    },
    stopSwap: {
      categoryGroupLabel: 'Filter kategori situasi pra-performa',
      deckNavLabel: 'Navigasi dek kartu',
      prevCardBtn: 'Kartu Sebelumnya',
      nextCardBtn: 'Kartu Berikutnya',
      cardCounter: 'Kartu {current} dari {total}',
      stageGroupLabel: 'Tahap siklus Stop, Identify, Swap, Apply',
      prevStageBtn: 'Tahap Sebelumnya',
      nextStageBtn: 'Tahap Berikutnya',
      selectCardBtn: 'Pilih untuk Lembar Sesi',
      deselectCardBtn: 'Batalkan Pilihan',
      selectedBadge: 'Terpilih untuk Lembar Sesi',
      selectedSummary: '{count} kartu dipilih untuk fase Performance pada Lembar Sesi.',
      openSessionBtn: 'Buka Lembar Sesi',
    },
    sessionSheet: {
      intro: 'Catat persiapan sebelum aktivitas, pantauan selama aktivitas, dan refleksi sesudahnya. Seluruh isi tersimpan hanya di memori sesi saat ini.',
      phaseNavLabel: 'Ringkasan tiga fase Zimmerman',
      forethoughtHint: 'Semua kolom bersifat opsional dan berada pada kendali Anda.',
      performanceHint: 'Hubungkan teknik relaksasi dan kartu pegangan yang dipakai selama performa.',
      selfReflectionHint: 'Fokus pada evaluasi yang faktual dan langkah perbaikan yang dapat dikendalikan.',
      selectedTechniqueLabel: 'Teknik PMR atau ritme napas terpilih',
      goToPmrBtn: 'Pilih di PMR & Napas',
      clearTechniqueBtn: 'Hapus Teknik',
      selectedCardsLabel: 'Kartu Stop & Swap terpilih',
      goToStopSwapBtn: 'Pilih di Stop & Swap',
      removeCardBtn: 'Hapus',
      previewHeading: 'Pratinjau Ringkasan Siap Cetak',
      printBtn: 'Cetak / Simpan PDF (A4)',
      printHint: 'Membuka dialog cetak peramban (target cetak A4 portrait 1–2 halaman).',
      resetBtn: 'Kosongkan Lembar Sesi',
      printReferencesHeading: 'Referensi Ilmiah Terkait (APA 7)',
      printNoTechnique: 'Belum memilih teknik PMR atau ritme napas.',
      printNoCards: 'Belum memilih kartu Stop & Swap.',
    },
    references: {
      heading: 'Referensi Ilmiah & Batas Etika',
      intro: 'Landasan konsep edukatif toolkit ini merujuk literatur ilmiah terverifikasi yang dipetakan sesuai cakupan modul.',
      ethicsHeading: 'Batas Penggunaan Edukatif Non-Klinis',
      voluntaryPoint: 'Seluruh modul bersifat edukatif mandiri dan sukarela.',
      stopAnytimePoint: 'Anda dapat menjeda, melewati langkah, atau menghentikan latihan kapan saja.',
      notDiagnosisPoint: 'Aplikasi ini bukan alat diagnosis psikologis maupun pemeriksaan klinis.',
      notTherapyPoint: 'Aplikasi ini bukan terapi, psikoterapi, atau pengganti konsultasi tenaga profesional.',
      bibliographyHeading: 'Daftar Pustaka APA 7th Edition',
      moduleFilterLabel: 'Saring referensi menurut modul',
      allModulesLabel: 'Semua Modul',
      doiLinkLabel: 'Tautan DOI',
      noDoiLabel: 'Buku sumber tanpa DOI',
      mappedModulesLabel: 'Cakupan modul',
    },
  },
});
