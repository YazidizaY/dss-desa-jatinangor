// src/dev/mockResults.js
// File ini HANYA untuk tes lokal. Jangan di-commit ke main.
import { DAFTAR_DESA } from '../utils/csvParser';

export const mockCriteria = [
  { id: 'c1', name: 'PJU', type: 'benefit' },
  { id: 'c2', name: 'Trotoar', type: 'benefit' },
  { id: 'c3', name: 'Faskes', type: 'benefit' },
  { id: 'c4', name: 'Kecepatan', type: 'cost' },
  { id: 'c5', name: 'Genangan', type: 'cost' },
];

// Nilai dummy per kriteria, supaya Proses DSS (anggota 2) bisa dihitung
export const mockAlternatives = DAFTAR_DESA.map((name, i) => {
  const values = {};
  mockCriteria.forEach((c, j) => {
    values[c.id] = Math.round((((i + 1) * (j + 3) * 37) % 100 + 1 + ((i + j) % 10) / 10) * 10) / 10;
  });
  return { id: `alt-${i}`, name, values };
});

// Skor dummy, urut sesuai DAFTAR_DESA
const skorDummy = [0.7406, 0.6812, 0.623, 0.5714, 0.512, 0.4633, 0.4201, 0.3788, 0.3512, 0.334, 0.319, 0.307];

// Peringkat competition: 1, 2, 2, 4 (sama seperti topsis.js)
function rankingDari(nilai) {
  return nilai.map((v) => 1 + nilai.filter((w) => w > v).length);
}

const rankSkor = rankingDari(skorDummy);

export const mockResults = {
  weights: { c1: 0.2, c2: 0.2, c3: 0.2, c4: 0.2, c5: 0.2 },
  ranking: DAFTAR_DESA.map((name, i) => ({
    alternativeId: `alt-${i}`,
    name,
    score: skorDummy[i],
    rank: rankSkor[i],
  })),
  criterionRanks: {},
};

// Peringkat per kriteria dibuat dari nilai dummy yang berbeda-beda
mockCriteria.forEach((c, j) => {
  const nilai = DAFTAR_DESA.map((_, i) => ((i + 1) * (j + 3) * 37) % 100);
  const rankNya = rankingDari(nilai);
  mockResults.criterionRanks[c.id] = {};
  DAFTAR_DESA.forEach((_, i) => {
    mockResults.criterionRanks[c.id][`alt-${i}`] = rankNya[i];
  });
});