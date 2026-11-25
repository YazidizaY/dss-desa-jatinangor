// src/utils/colorScale.js

/**
 * Warna gradien berdasarkan skor TOPSIS.
 * Skor terendah = merah (hue 0), skor tertinggi = hijau (hue 120).
 */
export function warnaSkor(skor, minSkor, maksSkor) {
  const selisih = maksSkor - minSkor;
  const t = selisih <= 0 ? 1 : (skor - minSkor) / selisih;
  const hue = 120 * Math.min(1, Math.max(0, t));
  return `hsl(${hue.toFixed(0)} 75% 45%)`;
}

// Dipakai untuk bar legenda (merah → kuning → hijau)
export const GRADASI_LEGENDA =
  'linear-gradient(to right, hsl(0 75% 45%), hsl(60 75% 45%), hsl(120 75% 45%))';