// Peringkat dengan nilai yang sama mendapat peringkat yang sama (1, 2, 2, 4, ...).
// lebihBaik(y, x) bernilai true jika y lebih baik dari x.
function beriPeringkat(nilai, lebihBaik) {
  return nilai.map((x) => 1 + nilai.filter((y) => lebihBaik(y, x)).length);
}

// Langkah 1: matriks keputusan X, baris = desa, kolom = kriteria.
export function buatMatriks(alternatives, criteria) {
  return alternatives.map((alt) => criteria.map((c) => alt.values[c.id]));
}

// Langkah 2: normalisasi R = x / akar jumlah kuadrat kolom.
export function normalisasi(matriks) {
  const jumlahKolom = matriks[0].length;
  const pembagi = Array.from({ length: jumlahKolom }, (_, j) =>
    Math.sqrt(matriks.reduce((s, baris) => s + baris[j] * baris[j], 0))
  );
  const R = matriks.map((baris) =>
    baris.map((x, j) => (pembagi[j] === 0 ? 0 : x / pembagi[j]))
  );
  return { R, pembagi };
}

// Langkah 3: matriks terbobot Y = bobot x R.
export function terbobot(R, bobot, criteria) {
  return R.map((baris) => baris.map((x, j) => x * bobot[criteria[j].id]));
}

// Langkah 4: solusi ideal. Benefit: A+ = maks, A- = min. Cost: sebaliknya.
export function solusiIdeal(Y, criteria) {
  const aPlus = [];
  const aMinus = [];
  criteria.forEach((c, j) => {
    const kolom = Y.map((baris) => baris[j]);
    const maks = Math.max(...kolom);
    const min = Math.min(...kolom);
    aPlus.push(c.type === 'benefit' ? maks : min);
    aMinus.push(c.type === 'benefit' ? min : maks);
  });
  return { aPlus, aMinus };
}

// Langkah 5: jarak Euclidean ke A+ (dPlus) dan ke A- (dMinus).
export function jarakIdeal(Y, aPlus, aMinus) {
  return Y.map((baris) => ({
    dPlus: Math.sqrt(baris.reduce((s, x, j) => s + (x - aPlus[j]) ** 2, 0)),
    dMinus: Math.sqrt(baris.reduce((s, x, j) => s + (x - aMinus[j]) ** 2, 0)),
  }));
}

// Jalankan TOPSIS: X -> R -> Y -> A+/A- -> D+/D- -> V -> peringkat.
export function hitungTopsis(alternatives, criteria, bobot) {
  const matriks = buatMatriks(alternatives, criteria);
  const { R, pembagi } = normalisasi(matriks);
  const Y = terbobot(R, bobot, criteria);
  const { aPlus, aMinus } = solusiIdeal(Y, criteria);
  const jarak = jarakIdeal(Y, aPlus, aMinus);
  const skor = jarak.map(({ dPlus, dMinus }) =>
    dPlus + dMinus === 0 ? 0 : dMinus / (dPlus + dMinus)
  );
  const rankSkor = beriPeringkat(skor, (y, x) => y > x);

  const ranking = alternatives
    .map((alt, i) => ({
      alternativeId: alt.id,
      name: alt.name,
      score: skor[i],
      rank: rankSkor[i],
    }))
    .sort((a, b) => a.rank - b.rank);

  return { matriks, R, pembagi, Y, aPlus, aMinus, jarak, skor, ranking };
}

// Peringkat per kriteria. Benefit: nilai besar lebih baik. Cost: nilai kecil lebih baik.
export function hitungPeringkatPerKriteria(alternatives, criteria) {
  const hasil = {};
  criteria.forEach((crit) => {
    const nilai = alternatives.map((alt) => alt.values[crit.id]);
    const lebihBaik = crit.type === 'benefit' ? (y, x) => y > x : (y, x) => y < x;
    const ranks = beriPeringkat(nilai, lebihBaik);
    hasil[crit.id] = Object.fromEntries(alternatives.map((alt, i) => [alt.id, ranks[i]]));
  });
  return hasil;
}
