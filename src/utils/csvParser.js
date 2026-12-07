import Papa from 'papaparse';

// Daftar 12 desa tetap. Nama harus sama persis dengan NAMA_DESA di GeoJSON.
export const DAFTAR_DESA = [
  'Hegarmanah', 'Cikeruh', 'Sayang', 'Cibeusi', 'Jatiroke', 'Jatimukti',
  'Cipacing', 'Mekargalih', 'Cintamulya', 'Cisempur', 'Cileles', 'Cilayung',
];

// Alternatif kosong untuk Isi manual: 12 desa dengan nilai null.
export function buatAlternatifKosong(criteria) {
  return DAFTAR_DESA.map((nama, i) => ({
    id: `a${i + 1}`,
    name: nama,
    values: Object.fromEntries(criteria.map((c) => [c.id, null])),
  }));
}

// Data dummy untuk testing: nilai tetap (deterministik) antara 1.0 dan 100.0.
export function buatDataDummy(criteria) {
  return DAFTAR_DESA.map((nama, i) => ({
    id: `a${i + 1}`,
    name: nama,
    values: Object.fromEntries(
      criteria.map((c, j) => {
        const v = (((i + 1) * (j + 3) * 37) % 100) + 1 + ((i + j) % 10) / 10;
        return [c.id, Number(v.toFixed(1))];
      })
    ),
  }));
}

// Template CSV: baris 1 header kriteria, baris 2 tipe (benefit/cost), lalu 12 baris desa.
export function buildTemplateCsv(criteria) {
  const header = ['Desa', ...criteria.map((c) => c.name)];
  const tipe = ['Tipe', ...criteria.map((c) => c.type)];
  const baris = DAFTAR_DESA.map((nama) => [nama, ...criteria.map(() => '')]);
  return Papa.unparse([header, tipe, ...baris]);
}

export function unduhCsv(namaFile, isi) {
  const blob = new Blob([isi], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = namaFile;
  a.click();
  URL.revokeObjectURL(url);
}

// Membaca file CSV menjadi { criteria, alternatives }.
export function parseCsvFile(file) {
  return new Promise((resolve, reject) => {
    Papa.parse(file, {
      skipEmptyLines: true,
      complete: (result) => {
        try {
          resolve(csvRowsToData(result.data));
        } catch (err) {
          reject(err);
        }
      },
      error: (err) => reject(err),
    });
  });
}

export function csvRowsToData(rows) {
  if (rows.length < 2) {
    throw new Error('CSV harus berisi header dan 12 baris desa.');
  }

  const [header, ...rest] = rows;

  // Cek apakah baris ke-2 adalah baris Tipe (opsional agar CSV lama tetap kompatibel)
  const labelBaris2 = (rest[0]?.[0] ?? '').trim().toLowerCase();
  const adaBarisTipe = labelBaris2 === 'tipe' || labelBaris2 === 'type';
  const tipeRow = adaBarisTipe ? rest[0] : null;
  const body = adaBarisTipe ? rest.slice(1) : rest;

  const criteria = header.slice(1).map((name, i) => {
    let type = 'benefit';
    if (tipeRow) {
      const rawType = (tipeRow[i + 1] ?? '').trim().toLowerCase();
      if (rawType !== 'benefit' && rawType !== 'cost') {
        throw new Error(
          `Tipe kriteria "${(name ?? '').trim()}" harus "benefit" atau "cost", bukan "${tipeRow[i + 1] ?? ''}".`
        );
      }
      type = rawType;
    }
    return {
      id: `c${i + 1}`,
      name: (name ?? '').trim(),
      type,
    };
  });

  const alternatives = buatAlternatifKosong(criteria);
  const ditemukan = new Set();

  for (const row of body) {
    const nama = (row[0] ?? '').trim();
    const idx = DAFTAR_DESA.indexOf(nama);
    if (idx === -1) {
      throw new Error(`Nama "${nama}" tidak ada di daftar 12 desa.`);
    }
    if (ditemukan.has(nama)) {
      throw new Error(`Desa "${nama}" muncul lebih dari sekali.`);
    }
    ditemukan.add(nama);

    criteria.forEach((crit, j) => {
      const raw = (row[j + 1] ?? '').trim();
      const num = raw === '' ? null : Number(raw);
      alternatives[idx].values[crit.id] = num === null || Number.isNaN(num) ? raw : num;
    });
  }

  if (ditemukan.size !== DAFTAR_DESA.length) {
    const kurang = DAFTAR_DESA.filter((n) => !ditemukan.has(n));
    throw new Error(`Desa berikut belum ada di CSV: ${kurang.join(', ')}.`);
  }

  return { criteria, alternatives };
}

// Mengembalikan daftar pesan error. Daftar kosong berarti data valid.
export function validateData({ criteria, alternatives }) {
  const errors = [];

  if (alternatives.length !== DAFTAR_DESA.length) {
    errors.push(`Jumlah desa harus ${DAFTAR_DESA.length}, sekarang ${alternatives.length}.`);
  }
  if (criteria.length < 1) {
    errors.push('Minimal harus ada 1 kriteria.');
  }
  if (criteria.some((c) => c.name.trim() === '')) {
    errors.push('Nama kriteria tidak boleh kosong.');
  }

  alternatives.forEach((alt, r) => {
    if (alt.name !== DAFTAR_DESA[r]) {
      errors.push(`Baris ${r + 1} harus ${DAFTAR_DESA[r]}.`);
    }
    criteria.forEach((crit) => {
      if (typeof alt.values[crit.id] !== 'number') {
        errors.push(`${alt.name}, ${crit.name}: nilai harus angka.`);
      }
    });
  });

  return errors;
}
