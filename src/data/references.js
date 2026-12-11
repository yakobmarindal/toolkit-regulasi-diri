/**
 * Data kanonis 11 referensi ilmiah APA 7th Edition yang diekstrak dari RENCANA.md (Bagian 22).
 *
 * Ketentuan:
 * - Metadata bibliografi disalin sesuai RENCANA.md tanpa penambahan, pengurangan, atau DOI fiktif.
 * - Dua buku klasik/akademik primer (Jacobson, 1938; Bernstein et al., 2000) memang tidak memiliki DOI (doi: null).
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

export const REFERENCE_MODULES = Object.freeze({
  PMR: 'pmr',
  STOP_SWAP: 'stop-swap',
  SESSION_SHEET: 'session-sheet',
});

export const SCIENTIFIC_REFERENCES = deepFreeze([
  {
    id: 'bernstein-2000-pmr',
    type: 'book',
    authors: 'Bernstein, D. A., Borkovec, T. D., & Hazlett-Stevens, H.',
    year: 2000,
    title: 'New directions in progressive relaxation training: A guidebook for helping professionals',
    source: 'Praeger',
    editors: null,
    edition: null,
    volume: null,
    issue: null,
    pages: null,
    articleNumber: null,
    publisher: 'Praeger',
    doi: null,
    doiStatus: 'no-doi-book',
    modules: [REFERENCE_MODULES.PMR],
    conceptualRole: 'Panduan terstruktur kelompok otot dan urutan latihan relaksasi progresif terapan.',
  },
  {
    id: 'fincham-2023-breathwork',
    type: 'journal-article',
    authors: 'Fincham, G. W., Strauss, C., Montero-Marin, J., & Cavanagh, K.',
    year: 2023,
    title: 'Effect of breathwork on stress and mental health: A meta-analysis of randomised-controlled trials',
    source: 'Scientific Reports',
    editors: null,
    edition: null,
    volume: '13',
    issue: null,
    pages: null,
    articleNumber: 'Article 432',
    publisher: null,
    doi: 'https://doi.org/10.1038/s41598-022-27247-y',
    doiStatus: 'verified-index',
    modules: [REFERENCE_MODULES.PMR],
    conceptualRole: 'Meta-analisis uji acak terkontrol mengenai dampak intervensi pernapasan terhadap stres subjektif.',
  },
  {
    id: 'gross-2015-emotion-regulation',
    type: 'journal-article',
    authors: 'Gross, J. J.',
    year: 2015,
    title: 'Emotion regulation: Current status and future prospects',
    source: 'Psychological Inquiry',
    editors: null,
    edition: null,
    volume: '26',
    issue: '1',
    pages: '1–26',
    articleNumber: null,
    publisher: null,
    doi: 'https://doi.org/10.1080/1047840X.2014.940781',
    doiStatus: 'verified-index',
    modules: [REFERENCE_MODULES.STOP_SWAP],
    conceptualRole: 'Landasan konseptual proses regulasi emosi, termasuk perubahan penilaian kognitif terhadap situasi pemicu.',
  },
  {
    id: 'hatzigeorgiadis-2011-selftalk',
    type: 'journal-article',
    authors: 'Hatzigeorgiadis, A., Zourbanos, N., Galanis, E., & Theodorakis, Y.',
    year: 2011,
    title: 'Self-talk and sports performance: A meta-analysis',
    source: 'Perspectives on Psychological Science',
    editors: null,
    edition: null,
    volume: '6',
    issue: '4',
    pages: '348–356',
    articleNumber: null,
    publisher: null,
    doi: 'https://doi.org/10.1177/1745691611413136',
    doiStatus: 'verified-index',
    modules: [REFERENCE_MODULES.STOP_SWAP],
    conceptualRole: 'Meta-analisis efek self-talk instruksional dan motivasional terhadap performa olahraga dan tugas terfokus.',
  },
  {
    id: 'jacobson-1938-pmr',
    type: 'book',
    authors: 'Jacobson, E.',
    year: 1938,
    title: 'Progressive relaxation: A physiological and clinical investigation of muscular states and their significance in psychology and medical practice',
    source: 'University of Chicago Press',
    editors: null,
    edition: '2nd ed.',
    volume: null,
    issue: null,
    pages: null,
    articleNumber: null,
    publisher: 'University of Chicago Press',
    doi: null,
    doiStatus: 'no-doi-book',
    modules: [REFERENCE_MODULES.PMR],
    conceptualRole: 'Sumber historis primer teknik kontraksi-relaksasi otot bertahap untuk menurunkan ketegangan somatik.',
  },
  {
    id: 'latinjak-2019-selftalk',
    type: 'journal-article',
    authors: 'Latinjak, A. T., Hatzigeorgiadis, A., Comoutos, N., & Hardy, J.',
    year: 2019,
    title: 'Speaking clearly … 10 years on: The case for an integrative perspective of self-talk in sport',
    source: 'Sport, Exercise, and Performance Psychology',
    editors: null,
    edition: null,
    volume: '8',
    issue: '4',
    pages: '353–367',
    articleNumber: null,
    publisher: null,
    doi: 'https://doi.org/10.1037/spy0000160',
    doiStatus: 'verified-index',
    modules: [REFERENCE_MODULES.STOP_SWAP],
    conceptualRole: 'Kerangka integratif yang membedakan self-talk organik/refleksif dan goal-directed untuk langkah Stop–Identify–Swap–Apply.',
  },
  {
    id: 'muhammad-khir-2024-pmr',
    type: 'journal-article',
    authors: 'Muhammad Khir, S., Wan Mohd Yunus, W. M. A., Mahmud, N., Wang, R., Panatik, S. A., Mohd Sukor, M. S., & Nordin, N. A.',
    year: 2024,
    title: 'Efficacy of progressive muscle relaxation in adults for stress, anxiety, and depression: A systematic review',
    source: 'Psychology Research and Behavior Management',
    editors: null,
    edition: null,
    volume: '17',
    issue: null,
    pages: '345–365',
    articleNumber: null,
    publisher: null,
    doi: 'https://doi.org/10.2147/PRBM.S437277',
    doiStatus: 'verified-index',
    modules: [REFERENCE_MODULES.PMR],
    conceptualRole: 'Tinjauan sistematis mengenai efektivitas PMR pada orang dewasa untuk stres, kecemasan, dan suasana hati.',
  },
  {
    id: 'panadero-2017-srl',
    type: 'journal-article',
    authors: 'Panadero, E.',
    year: 2017,
    title: 'A review of self-regulated learning: Six models and four directions for research',
    source: 'Frontiers in Psychology',
    editors: null,
    edition: null,
    volume: '8',
    issue: null,
    pages: null,
    articleNumber: 'Article 422',
    publisher: null,
    doi: 'https://doi.org/10.3389/fpsyg.2017.00422',
    doiStatus: 'verified-index',
    modules: [REFERENCE_MODULES.SESSION_SHEET],
    conceptualRole: 'Tinjauan komparatif model regulasi diri yang memvalidasi posisi dan komponen model siklikal Zimmerman untuk penerapan edukatif.',
  },
  {
    id: 'zaccaro-2018-breathing',
    type: 'journal-article',
    authors: 'Zaccaro, A., Piarulli, A., Laurino, M., Garbella, E., Menicucci, D., Neri, B., & Gemignani, A.',
    year: 2018,
    title: 'How breath-control can change your life: A systematic review on psycho-physiological correlates of slow breathing',
    source: 'Frontiers in Human Neuroscience',
    editors: null,
    edition: null,
    volume: '12',
    issue: null,
    pages: null,
    articleNumber: 'Article 353',
    publisher: null,
    doi: 'https://doi.org/10.3389/fnhum.2018.00353',
    doiStatus: 'verified-index',
    modules: [REFERENCE_MODULES.PMR],
    conceptualRole: 'Tinjauan sistematis korelasi psiko-fisiologis teknik pernapasan lambat terhadap ketenangan dan regulasi otonom.',
  },
  {
    id: 'zimmerman-2000-self-regulation',
    type: 'book-chapter',
    authors: 'Zimmerman, B. J.',
    year: 2000,
    title: 'Attaining self-regulation: A social cognitive perspective',
    source: 'Handbook of self-regulation',
    editors: 'M. Boekaerts, P. R. Pintrich, & M. Zeidner',
    edition: null,
    volume: null,
    issue: null,
    pages: '13–39',
    articleNumber: null,
    publisher: 'Academic Press',
    doi: 'https://doi.org/10.1016/B978-012109890-2/50031-7',
    doiStatus: 'verified-index',
    modules: [REFERENCE_MODULES.SESSION_SHEET],
    conceptualRole: 'Sumber primer model siklikal regulasi diri tiga fase: Forethought, Performance, dan Self-Reflection.',
  },
  {
    id: 'zimmerman-2002-srl-overview',
    type: 'journal-article',
    authors: 'Zimmerman, B. J.',
    year: 2002,
    title: 'Becoming a self-regulated learner: An overview',
    source: 'Theory Into Practice',
    editors: null,
    edition: null,
    volume: '41',
    issue: '2',
    pages: '64–70',
    articleNumber: null,
    publisher: null,
    doi: 'https://doi.org/10.1207/s15430421tip4102_2',
    doiStatus: 'verified-index',
    modules: [REFERENCE_MODULES.SESSION_SHEET],
    conceptualRole: 'Rincian sub-proses tiap fase (penetapan tujuan, strategi, pemantauan diri, evaluasi diri) yang diadaptasi ke lembar kerja non-klinis.',
  },
]);

/**
 * Mengembalikan daftar referensi yang mendukung modul tertentu.
 *
 * @param {string} moduleId
 * @returns {ReadonlyArray<typeof SCIENTIFIC_REFERENCES[number]>}
 */
export function getReferencesByModule(moduleId) {
  if (typeof moduleId !== 'string') {
    return Object.freeze([]);
  }
  return Object.freeze(
    SCIENTIFIC_REFERENCES.filter((ref) => ref.modules.includes(moduleId)),
  );
}

/**
 * Mengambil satu referensi berdasarkan ID uniknya.
 *
 * @param {string} id
 * @returns {(typeof SCIENTIFIC_REFERENCES[number]) | null}
 */
export function getReferenceById(id) {
  if (typeof id !== 'string') {
    return null;
  }
  return SCIENTIFIC_REFERENCES.find((ref) => ref.id === id) || null;
}

/**
 * Memformat sitasi teks APA 7th Edition murni dari metadata referensi.
 *
 * @param {typeof SCIENTIFIC_REFERENCES[number]} ref
 * @returns {string}
 */
export function formatApa7Citation(ref) {
  if (!ref || typeof ref !== 'object') {
    return '';
  }

  if (ref.type === 'book') {
    const editionSuffix = ref.edition ? ` (${ref.edition})` : '';
    const doiSuffix = ref.doi ? ` ${ref.doi}` : '';
    return `${ref.authors} (${ref.year}). ${ref.title}${editionSuffix}. ${ref.publisher}.${doiSuffix}`;
  }

  if (ref.type === 'book-chapter') {
    const doiSuffix = ref.doi ? ` ${ref.doi}` : '';
    return `${ref.authors} (${ref.year}). ${ref.title}. In ${ref.editors} (Eds.), ${ref.source} (pp. ${ref.pages}). ${ref.publisher}.${doiSuffix}`;
  }

  const issuePart = ref.issue ? `(${ref.issue})` : '';
  const tailPart = ref.articleNumber ? ref.articleNumber : ref.pages;
  const doiSuffix = ref.doi ? ` ${ref.doi}` : '';
  return `${ref.authors} (${ref.year}). ${ref.title}. ${ref.source}, ${ref.volume}${issuePart}, ${tailPart}.${doiSuffix}`;
}
