import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import {
  formatApa7Citation,
  getReferenceById,
  getReferencesByModule,
  REFERENCE_MODULES,
  SCIENTIFIC_REFERENCES,
} from '../data/references.js';

describe('Data Referensi Ilmiah APA 7th Edition', () => {
  it('memuat tepat 11 referensi sesuai RENCANA.md dengan ID unik dan struktur metadata konsisten', () => {
    assert.equal(SCIENTIFIC_REFERENCES.length, 11);

    const ids = SCIENTIFIC_REFERENCES.map((ref) => ref.id);
    assert.equal(new Set(ids).size, 11);

    for (const ref of SCIENTIFIC_REFERENCES) {
      assert.ok(typeof ref.id === 'string' && ref.id.length > 0);
      assert.ok(['book', 'book-chapter', 'journal-article'].includes(ref.type));
      assert.ok(typeof ref.authors === 'string' && ref.authors.length > 0);
      assert.equal(typeof ref.year, 'number');
      assert.ok(typeof ref.title === 'string' && ref.title.length > 0);
      assert.ok(typeof ref.source === 'string' && ref.source.length > 0);
      assert.ok(Array.isArray(ref.modules) && ref.modules.length >= 1);
      assert.ok(typeof ref.conceptualRole === 'string' && ref.conceptualRole.length > 0);
    }
  });

  it('mempertahankan 9 DOI terverifikasi dari RENCANA.md dan doi: null untuk 2 buku primer tanpa DOI fiktif', () => {
    const expectedDoisById = {
      'bernstein-2000-pmr': null,
      'fincham-2023-breathwork': 'https://doi.org/10.1038/s41598-022-27247-y',
      'gross-2015-emotion-regulation': 'https://doi.org/10.1080/1047840X.2014.940781',
      'hatzigeorgiadis-2011-selftalk': 'https://doi.org/10.1177/1745691611413136',
      'jacobson-1938-pmr': null,
      'latinjak-2019-selftalk': 'https://doi.org/10.1037/spy0000160',
      'muhammad-khir-2024-pmr': 'https://doi.org/10.2147/PRBM.S437277',
      'panadero-2017-srl': 'https://doi.org/10.3389/fpsyg.2017.00422',
      'zaccaro-2018-breathing': 'https://doi.org/10.3389/fnhum.2018.00353',
      'zimmerman-2000-self-regulation': 'https://doi.org/10.1016/B978-012109890-2/50031-7',
      'zimmerman-2002-srl-overview': 'https://doi.org/10.1207/s15430421tip4102_2',
    };

    for (const ref of SCIENTIFIC_REFERENCES) {
      assert.equal(ref.doi, expectedDoisById[ref.id]);
      if (ref.doi !== null) {
        assert.match(ref.doi, /^https:\/\/doi\.org\/10\./);
        assert.equal(ref.doiStatus, 'verified-index');
      } else {
        assert.equal(ref.doiStatus, 'no-doi-book');
      }
    }
  });

  it('getReferencesByModule memetakan referensi secara akurat ke Modul 1, Modul 2, dan Modul 3', () => {
    const pmrRefs = getReferencesByModule(REFERENCE_MODULES.PMR);
    const stopSwapRefs = getReferencesByModule(REFERENCE_MODULES.STOP_SWAP);
    const sessionRefs = getReferencesByModule(REFERENCE_MODULES.SESSION_SHEET);

    assert.equal(pmrRefs.length, 5);
    assert.equal(stopSwapRefs.length, 3);
    assert.equal(sessionRefs.length, 3);
    assert.deepEqual(getReferencesByModule('modul-asing'), []);

    assert.ok(pmrRefs.some((r) => r.id === 'jacobson-1938-pmr'));
    assert.ok(pmrRefs.some((r) => r.id === 'zaccaro-2018-breathing'));
    assert.ok(stopSwapRefs.some((r) => r.id === 'latinjak-2019-selftalk'));
    assert.ok(sessionRefs.some((r) => r.id === 'zimmerman-2000-self-regulation'));
  });

  it('getReferenceById dan formatApa7Citation menghasilkan sitasi akurat tanpa mutasi data', () => {
    const zimmermanChapter = getReferenceById('zimmerman-2000-self-regulation');
    assert.ok(zimmermanChapter);
    assert.equal(getReferenceById('tidak-ada'), null);

    const apaChapter = formatApa7Citation(zimmermanChapter);
    assert.ok(apaChapter.includes('Zimmerman, B. J. (2000).'));
    assert.ok(apaChapter.includes('In M. Boekaerts, P. R. Pintrich, & M. Zeidner (Eds.)'));
    assert.ok(apaChapter.includes('https://doi.org/10.1016/B978-012109890-2/50031-7'));

    const jacobsonBook = getReferenceById('jacobson-1938-pmr');
    const apaBook = formatApa7Citation(jacobsonBook);
    assert.ok(apaBook.includes('(2nd ed.). University of Chicago Press.'));
    assert.equal(apaBook.includes('doi.org'), false);

    assert.equal(Object.isFrozen(SCIENTIFIC_REFERENCES), true);
    assert.equal(Object.isFrozen(SCIENTIFIC_REFERENCES[0]), true);
  });

  it('seluruh referenceIds yang dipakai pada kartu Stop & Swap merujuk ID valid di references.js', async () => {
    const { STOP_SWAP_CARDS } = await import('../data/stopSwapCards.js');
    for (const card of STOP_SWAP_CARDS) {
      for (const refId of card.referenceIds) {
        const found = getReferenceById(refId);
        assert.ok(found, `Referensi ${refId} pada kartu ${card.id} harus ditemukan`);
        assert.ok(found.modules.includes(REFERENCE_MODULES.STOP_SWAP));
      }
    }
  });

  it('formatApa7Citation memformat artikel jurnal ber-issue, artikel dengan articleNumber, dan input invalid', () => {
    const gross = getReferenceById('gross-2015-emotion-regulation');
    const fincham = getReferenceById('fincham-2023-breathwork');

    assert.ok(formatApa7Citation(gross).includes('Psychological Inquiry, 26(1), 1–26.'));
    assert.ok(formatApa7Citation(fincham).includes('Scientific Reports, 13, Article 432.'));
    assert.equal(formatApa7Citation(null), '');
  });

  it('tidak memuat placeholder [VERIFIKASI DOI] atau URL skema http non-aman pada daftar referensi', () => {
    for (const ref of SCIENTIFIC_REFERENCES) {
      const serialized = JSON.stringify(ref);
      assert.equal(serialized.includes('[VERIFIKASI DOI]'), false);
      if (ref.doi !== null) {
        assert.equal(ref.doi.startsWith('http://'), false);
      }
    }
  });
});
