// Equal Weighting: setiap kriteria mendapat bobot yang sama, yaitu 1 / jumlah kriteria.
export function hitungEqualWeighting(criteria) {
  const bobot = {};
  criteria.forEach((c) => {
    bobot[c.id] = 1 / criteria.length;
  });
  return bobot;
}
