# Panduan Anggota 1: Input Data (v2)

Nov 22, 2026 · @Karyazid

Kamu membuat bagian input data untuk 12 desa tetap. Nilai bisa diisi lewat upload CSV atau isi manual, dan kriteria bisa ditambah, dihapus, atau diubah jenisnya.

## 1. Tujuan dan software yang harus diinstal

Kamu mengerjakan bagian input data di halaman 1. Hasil akhirnya: tabel selalu berisi 12 desa tetap, nilai bisa diisi lewat upload CSV atau isi manual, dan kriteria bisa ditambah, dihapus, atau diubah jenisnya.

| Software | Versi | Cara cek sudah terinstal |
| --- | --- | --- |
| Git | Versi terbaru | Jalankan `git --version` di terminal |
| Node.js | LTS, disarankan 20 ke atas | Jalankan `node -v` dan `npm -v` |
| VS Code | Versi terbaru | Aplikasi bisa dibuka tanpa error |

Cara install singkat:

1. Git: unduh dari git-scm.com, lalu klik Next sampai selesai.
2. Node.js: unduh versi LTS dari nodejs.org, install dengan pengaturan default.
3. VS Code: unduh dari code.visualstudio.com.

Setelah Git terinstal, atur identitas kamu sekali saja:

```
git config --global user.name "Nama Kamu"
git config --global user.email "email-github-kamu@gmail.com"
```

Pastikan kamu sudah menerima undangan collaborator ke repo `dss-desa-jatinangor` dari lead.

## 2. Clone repo, buat branch, dan aturan kerja

Kamu bekerja di branch sendiri, jadi perubahanmu tidak bertabrakan dengan anggota lain.

1. Clone repo, install dependency, lalu buat branch dari `main` yang terbaru:

```
git clone https://github.com/YazidizaY/dss-desa-jatinangor.git
cd dss-desa-jatinangor
npm install
git checkout main
git pull origin main
git checkout -b fitur/input-data
```

2. Jalankan proyek saat mengerjakan: `npm run dev`, lalu buka `http://localhost:5173`.
3. Simpan dan dorong perubahanmu, hanya dari folder yang menjadi milikmu:

```
git add src/components/input src/utils/csvParser.js
git commit -m "feat(input): daftar desa tetap, upload CSV, dan tabel editable"
git push -u origin fitur/input-data
```

4. Di GitHub, buka Pull Request dari `fitur/input-data` ke `main`. Di deskripsinya, tulis bagian yang kamu kerjakan sendiri dan bagian yang dibantu AI.

Aturan supaya tidak tabrakan:

- Hanya ubah file di bagian 3. Jangan ubah `DataContext.jsx`, `dataStore.jsx`, `App.jsx`, `global.css`, atau file anggota lain.
- Jika butuh class CSS baru atau perubahan kontrak data, tulis ke lead, lalu lead yang menambahkannya.
- Sebelum mulai setiap hari, jalankan `git pull origin main` di branch kamu.
- Jalankan `npm run lint` sebelum commit.

## 3. Struktur folder dan file yang kamu kerjakan

Kamu hanya mengerjakan tiga file di bawah. Lead sudah membuat kerangka dan file lain, jadi jangan diubah.

```
dss-desa-jatinangor/
├── src/
│   ├── components/
│   │   └── input/
│   │       ├── EditableTable.jsx    ★ kamu
│   │       └── InputSection.jsx     ★ kamu
│   └── utils/
│       └── csvParser.js             ★ kamu
```

| File | Fungsi | Yang kamu kerjakan |
| --- | --- | --- |
| `src/utils/csvParser.js` | Daftar 12 desa tetap, template CSV, baca CSV, dan validasi | Isi semua fungsi di file ini |
| `src/components/input/EditableTable.jsx` | Tabel mirip Excel dengan kolom nama desa terkunci | Isi komponen tabel dan logika seleksi |
| `src/components/input/InputSection.jsx` | Bagian halaman 1: upload, unduh template, isi manual, tambah kriteria, dan cek data | Isi komponen dan hubungkan ke `useData()` |

Kedua komponen memakai `useData` dari `src/context/dataStore.jsx`. Kamu tidak perlu mengubah file itu.

## 4. Daftar 12 desa tetap dan aturan validasi

Alternatif tidak bisa ditambah atau dihapus. Tabel selalu berisi 12 desa dengan urutan yang sama, dan kamu hanya mengisi nilai kriterianya. Nama desa dikunci di tabel.

```
Daftar desa: Hegarmanah, Cikeruh, Sayang, Cibeusi, Jatiroke, Jatimukti,
Cipacing, Mekargalih, Cintamulya, Cisempur, Cileles, Cilayung
```

Nama itu harus sama persis dengan `NAMA_DESA` di file GeoJSON, karena peta mencocokkan desa lewat nama. Kalau lead menemukan nama yang berbeda, beri tahu lead, lalu ubah `DAFTAR_DESA` di `csvParser.js`.

Bentuk data yang kamu tulis mengikuti kontrak di `DataContext.jsx`:

```
alternatives: [{ id: 'a1', name: 'Hegarmanah', values: { c1: 80, c2: 3.5 } }]
criteria:     [{ id: 'c1', name: 'Luas', type: 'benefit' }]
```

Aturan validasi di `validateData`:

1. Jumlah desa harus 12, dan urutannya harus sama dengan `DAFTAR_DESA`.
2. Minimal ada 1 kriteria, dan nama kriteria tidak boleh kosong.
3. Setiap nilai harus angka. Sel kosong atau teks akan ditandai error.

Jika data berubah, `setAlternatives` dan `setCriteria` otomatis mereset hasil perhitungan. Itu sudah diatur lead.

## 5. `src/utils/csvParser.js`

File ini menyimpan daftar 12 desa, membuat alternatif kosong, membuat template CSV, membaca CSV, dan memvalidasi data.

Poin yang perlu kamu isi atau cek:

- `DAFTAR_DESA` harus sama dengan `NAMA_DESA` di GeoJSON. Cek bersama lead.
- CSV boleh berisi 12 desa dalam urutan apa pun. Fungsi baca akan mengurutkannya sesuai `DAFTAR_DESA`.

Alur logika file:

1. `buatAlternatifKosong` membuat 12 alternatif dengan nilai `null`. Dipakai oleh tombol Isi manual.
2. `buildTemplateCsv` membuat header dari kriteria yang sedang tampil, lalu 12 baris nama desa tanpa nilai. `unduhCsv` memicu unduhan file tersebut.
3. `parseCsvFile` membaca file dengan Papaparse, lalu `csvRowsToData` mencocokkan setiap baris dengan `DAFTAR_DESA`. Baris dengan nama yang tidak dikenal, nama ganda, atau desa yang hilang akan menghasilkan error.
4. `validateData` mengembalikan daftar pesan error. Daftar kosong berarti data valid.

Kode lengkap:

```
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

// Template CSV: header dari kriteria saat ini, lalu 12 baris nama desa tanpa nilai.
export function buildTemplateCsv(criteria) {
  const header = ['Desa', ...criteria.map((c) => c.name)];
  const baris = DAFTAR_DESA.map((nama) => [nama, ...criteria.map(() => '')]);
  return Papa.unparse([header, ...baris]);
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

  const [header, ...body] = rows;
  const criteria = header.slice(1).map((name, i) => ({
    id: `c${i + 1}`,
    name: (name ?? '').trim(),
    type: 'benefit',
  }));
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
```

## 6. `src/components/input/EditableTable.jsx`

File ini menampilkan tabel mirip Excel. Kolom pertama berisi nama desa yang terkunci. Kolom berikutnya adalah kriteria yang bisa diedit.

Poin yang perlu kamu isi atau cek:

- Komponen ini hanya boleh mengekspor komponen, karena ESLint akan error jika ada fungsi atau konstanta yang diekspor.
- Kolom 0 (nama desa) tidak bisa diubah. Pastikan paste dan Delete tidak pernah menulis ke kolom ini.
- Semua perubahan dikirim ke parent lewat `onApply` sebagai daftar `{ r, c, text }`.
- Teks yang sedang diketik disimpan sebagai `draft` dulu, dan baru dikirim saat input kehilangan fokus atau ditekan Enter. Dengan begitu `0.5` bisa diketik utuh.

Alur logika file:

1. Klik sel menandai `anchor`. Menarik mouse sambil menekan tombol mengubah `end`, sehingga semua sel di antaranya ter-highlight.
2. Mengetik menyimpan teks di `draft`. Saat fokus pindah, `commitDraft` mengirim nilainya ke `onApply`.
3. Ctrl+C menyalin satu atau beberapa sel dalam format TSV, sehingga bisa ditempel ke Excel.
4. Ctrl+V menulis data TSV mulai dari sel aktif, tetapi tidak pernah menulis ke kolom nama desa. Delete atau Backspace pada banyak sel mengosongkan nilai kriteria.
5. Enter dan Tab memindahkan sel aktif, sedangkan panah memindahkannya saat kursor ada di ujung teks. Header berisi input nama kriteria, pilihan benefit atau cost, dan tombol hapus. Ketiganya memanggil callback dari parent.

Kode lengkap:

```
import { useRef, useState } from 'react';

// Kolom 0 = nama desa (terkunci), kolom 1 dan seterusnya = kriteria.
// Semua perubahan nilai dikirim ke parent lewat onApply([{ r, c, text }]).
export default function EditableTable({
  alternatives,
  criteria,
  onApply,
  onRenameCriterion,
  onToggleType,
  onRemoveCriterion,
}) {
  const [anchor, setAnchor] = useState(null); // sel aktif
  const [end, setEnd] = useState(null); // ujung seleksi
  const [dragging, setDragging] = useState(false);
  const [draft, setDraft] = useState(null); // { r, c, text } teks yang sedang diketik
  const inputRefs = useRef({}); // simpan referensi input tiap sel untuk fokus

  const jumlahKolom = criteria.length + 1;
  const jumlahBaris = alternatives.length;

  function clamp(n, min, max) {
    return Math.min(Math.max(n, min), max);
  }

  function getRange() {
    if (!anchor || !end) return null;
    return {
      r1: Math.min(anchor.r, end.r),
      r2: Math.max(anchor.r, end.r),
      c1: Math.min(anchor.c, end.c),
      c2: Math.max(anchor.c, end.c),
    };
  }

  function isSelected(r, c) {
    const range = getRange();
    return !!range && r >= range.r1 && r <= range.r2 && c >= range.c1 && c <= range.c2;
  }

  function getText(r, c) {
    const alt = alternatives[r];
    if (c === 0) return alt.name;
    const value = alt.values[criteria[c - 1].id];
    return value === null || value === undefined ? '' : String(value);
  }

  function getDisplay(r, c) {
    if (draft && draft.r === r && draft.c === c) return draft.text;
    return getText(r, c);
  }

  function commitDraft() {
    if (!draft) return;
    onApply([{ r: draft.r, c: draft.c, text: draft.text }]);
    setDraft(null);
  }

  // Pindahkan sel aktif dan fokus ke input sel tujuan.
  function pindahKe(r, c) {
    setAnchor({ r, c });
    setEnd({ r, c });
    inputRefs.current[`${r}-${c}`]?.focus();
  }

  // Isi seleksi sebagai teks TSV, supaya bisa ditempel ke Excel dan kembali ke tabel.
  function toTsv(range) {
    const baris = [];
    for (let r = range.r1; r <= range.r2; r++) {
      const kolom = [];
      for (let c = range.c1; c <= range.c2; c++) kolom.push(getText(r, c));
      baris.push(kolom.join('\t'));
    }
    return baris.join('\n');
  }

  // Tempel TSV atau teks tunggal mulai dari sel aktif. Kolom nama desa dilewati.
  function handlePaste(e) {
    if (!anchor || e.target.closest('thead')) return;
    const teks = e.clipboardData.getData('text/plain').replace(/\r/g, '').replace(/\n$/, '');
    const perubahan = [];
    teks.split('\n').forEach((isiBaris, i) => {
      isiBaris.split('\t').forEach((text, j) => {
        const r = anchor.r + i;
        const c = anchor.c + j;
        if (r < jumlahBaris && c >= 1 && c < jumlahKolom) {
          perubahan.push({ r, c, text });
        }
      });
    });
    setDraft(null);
    onApply(perubahan);
    e.preventDefault();
  }

  function handleKeyDown(e) {
    if (e.target.closest('thead')) return; // tombol di header tidak ikut navigasi tabel

    const el = e.target;
    const range = getRange();
    const banyakSel = !!range && (range.r1 !== range.r2 || range.c1 !== range.c2);
    const adaTeksDipilih = el.tagName === 'INPUT' && el.selectionStart !== el.selectionEnd;
    const tombolSalin = (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'c';

    // Salin sel (satu atau banyak) ke clipboard. Jika user menyeleksi teks di dalam sel, biarkan salin teks biasa.
    if (tombolSalin && range && !(adaTeksDipilih && !banyakSel)) {
      e.preventDefault();
      navigator.clipboard.writeText(toTsv(range)).catch(() => {});
      return;
    }

    // Hapus nilai beberapa sel. Kolom nama desa tidak ikut terhapus.
    if (banyakSel && (e.key === 'Delete' || e.key === 'Backspace')) {
      const perubahan = [];
      for (let r = range.r1; r <= range.r2; r++) {
        for (let c = Math.max(range.c1, 1); c <= range.c2; c++) {
          perubahan.push({ r, c, text: '' });
        }
      }
      setDraft(null);
      onApply(perubahan);
      e.preventDefault();
      return;
    }

    if (!anchor) return;

    // Tentukan arah. Panah kiri dan kanan hanya pindah sel jika kursor ada di ujung teks.
    let dr = 0;
    let dc = 0;
    if (e.key === 'Enter') dr = e.shiftKey ? -1 : 1;
    else if (e.key === 'ArrowDown') dr = 1;
    else if (e.key === 'ArrowUp') dr = -1;
    else if (e.key === 'ArrowLeft' && el.selectionStart === 0 && !adaTeksDipilih) dc = -1;
    else if (e.key === 'ArrowRight' && el.selectionEnd === el.value.length && !adaTeksDipilih) dc = 1;
    else return;

    e.preventDefault();

    // Shift + panah memperluas seleksi tanpa memindahkan sel aktif.
    if (e.shiftKey && e.key.startsWith('Arrow')) {
      setEnd({
        r: clamp(end.r + dr, 0, jumlahBaris - 1),
        c: clamp(end.c + dc, 0, jumlahKolom - 1),
      });
      return;
    }

    commitDraft();
    pindahKe(clamp(anchor.r + dr, 0, jumlahBaris - 1), clamp(anchor.c + dc, 0, jumlahKolom - 1));
  }

  return (
    <div
      className='data-table-wrapper'
      onMouseUp={() => setDragging(false)}
      onPaste={handlePaste}
      onKeyDown={handleKeyDown}
    >
      <table className='data-table'>
        <thead>
          <tr>
            <th style={{ position: 'sticky', left: 0, top: 0, zIndex: 3, background: '#f9fafb', minWidth: 160 }}>
              Desa
            </th>
            {criteria.map((crit) => (
              <th key={crit.id}>
                <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                  <input
                    value={crit.name}
                    onChange={(e) => onRenameCriterion(crit.id, e.target.value)}
                    style={{ width: 90 }}
                  />
                  <select value={crit.type} onChange={(e) => onToggleType(crit.id, e.target.value)}>
                    <option value='benefit'>Benefit</option>
                    <option value='cost'>Cost</option>
                  </select>
                  <button
                    type='button'
                    className='btn btn-danger'
                    onClick={() => onRemoveCriterion(crit.id)}
                    title='Hapus kriteria'
                  >
                    ×
                  </button>
                </div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {alternatives.map((alt, r) => (
            <tr key={alt.id}>
              {Array.from({ length: jumlahKolom }, (_, c) => (
                <td
                  key={c}
                  className={isSelected(r, c) ? 'selected' : ''}
                  style={{
                    userSelect: 'none',
                    padding: 0,
                    ...(c === 0 && {
                      position: 'sticky',
                      left: 0,
                      zIndex: 1,
                      minWidth: 160,
                      background: isSelected(r, c) ? '#eff6ff' : '#fff',
                    }),
                  }}
                  onMouseDown={() => {
                    setAnchor({ r, c });
                    setEnd({ r, c });
                    setDragging(true);
                  }}
                  onMouseEnter={() => {
                    if (dragging) setEnd({ r, c });
                  }}
                >
                  <input
                    ref={(el) => {
                      inputRefs.current[`${r}-${c}`] = el;
                    }}
                    value={getDisplay(r, c)}
                    readOnly={c === 0}
                    onFocus={() => {
                      setAnchor({ r, c });
                      setEnd({ r, c });
                    }}
                    onChange={(e) => setDraft({ r, c, text: e.target.value })}
                    onBlur={commitDraft}
                    style={{
                      width: '100%',
                      border: 'none',
                      background: 'transparent',
                      font: 'inherit',
                      fontWeight: c === 0 ? 600 : 400,
                      padding: '6px 10px',
                    }}
                  />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
```

## 7. `src/components/input/InputSection.jsx`

File ini adalah bagian pertama di halaman 1. Ia menyediakan upload CSV, unduh template, isi manual, tambah kriteria, cek data, dan menampilkan `EditableTable`.

Poin yang perlu kamu isi atau cek:

- Komponen ini memakai `useData` dari `src/context/dataStore.jsx`.
- Isi manual akan mengosongkan tabel yang sudah ada, jadi tampilkan konfirmasi sebelum itu terjadi.
- Kriteria tidak boleh tersisa nol. Fungsi hapus sudah menolaknya.

Alur logika file:

1. Upload CSV: file dibaca dengan `parseCsvFile`, lalu dicek dengan `validateData`. Jika ada error, data lama tidak diganti.
2. Unduh template: `buildTemplateCsv` membuat CSV dari kriteria yang sedang tampil, lalu `unduhCsv` mengunduhnya.
3. Isi manual: `buatAlternatifKosong` membuat 12 desa dengan nilai kosong. Jika tabel sudah berisi data, pengguna diminta konfirmasi dulu.
4. `applyChanges` menerima perubahan dari tabel dan menulis nilainya. Kolom nama desa diabaikan.
5. Tambah dan hapus kriteria mengubah daftar kriteria dan nilai di setiap desa.
6. Cek data memanggil `validateData` pada data yang sedang tampil.

Kode lengkap:

```
import { useState } from 'react';
import { useData } from '../../context/dataStore';
import EditableTable from './EditableTable';
import {
  parseCsvFile,
  validateData,
  buatAlternatifKosong,
  buatDataDummy,
  buildTemplateCsv,
  unduhCsv,
} from '../../utils/csvParser';

// Teks dari sel jadi angka. Kosong jadi null, supaya validasi menandainya.
function toNilaiCell(text) {
  const t = text.trim();
  if (t === '') return null;
  const n = Number(t);
  return Number.isNaN(n) ? text : n;
}

export default function InputSection() {
  const { alternatives, setAlternatives, criteria, setCriteria } = useData();
  const [pesan, setPesan] = useState(null); // { tipe: 'error' | 'sukses', teks }

  async function handleUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const data = await parseCsvFile(file);
      const errors = validateData(data);
      if (errors.length > 0) {
        setPesan({ tipe: 'error', teks: errors.slice(0, 5).join(' ') });
        return;
      }
      setCriteria(data.criteria);
      setAlternatives(data.alternatives);
      setPesan({
        tipe: 'sukses',
        teks: `Berhasil memuat ${data.alternatives.length} desa dan ${data.criteria.length} kriteria.`,
      });
    } catch (err) {
      setPesan({ tipe: 'error', teks: `Gagal membaca CSV: ${err.message}` });
    } finally {
      e.target.value = '';
    }
  }

  function unduhTemplate() {
    unduhCsv('template-desa-jatinangor.csv', buildTemplateCsv(criteria));
  }

  function isiManual() {
    if (alternatives.length > 0 && !window.confirm('Tabel yang sekarang akan dikosongkan. Lanjutkan?')) {
      return;
    }
    setAlternatives(buatAlternatifKosong(criteria));
    setPesan({ tipe: 'sukses', teks: 'Tabel 12 desa siap diisi manual.' });
  }

  function isiDummy() {
    if (alternatives.length > 0 && !window.confirm('Tabel yang sekarang akan diganti data dummy. Lanjutkan?')) {
      return;
    }
    setAlternatives(buatDataDummy(criteria));
    setPesan({ tipe: 'sukses', teks: 'Data dummy untuk 12 desa sudah dimuat.' });
  }

  function applyChanges(perubahan) {
    setAlternatives((prev) => {
      const next = prev.map((alt) => ({ ...alt, values: { ...alt.values } }));
      for (const { r, c, text } of perubahan) {
        if (!next[r] || c === 0) continue; // kolom 0 adalah nama desa, tidak boleh diubah
        next[r].values[criteria[c - 1].id] = toNilaiCell(text);
      }
      return next;
    });
  }

  function tambahKriteria() {
    const maxNomor = criteria.reduce((m, c) => Math.max(m, Number(c.id.slice(1)) || 0), 0);
    const id = `c${maxNomor + 1}`;
    setCriteria([...criteria, { id, name: `C${maxNomor + 1}`, type: 'benefit' }]);
    setAlternatives(alternatives.map((alt) => ({ ...alt, values: { ...alt.values, [id]: null } })));
  }

  function hapusKriteria(id) {
    if (criteria.length <= 1) {
      setPesan({ tipe: 'error', teks: 'Minimal harus ada 1 kriteria.' });
      return;
    }
    setCriteria(criteria.filter((c) => c.id !== id));
    setAlternatives(
      alternatives.map((alt) => {
        const values = { ...alt.values };
        delete values[id];
        return { ...alt, values };
      })
    );
  }

  function ubahKriteria(id, perubahan) {
    setCriteria(criteria.map((c) => (c.id === id ? { ...c, ...perubahan } : c)));
  }

  function cekData() {
    const errors = validateData({ criteria, alternatives });
    setPesan(
      errors.length === 0
        ? { tipe: 'sukses', teks: 'Data valid.' }
        : { tipe: 'error', teks: errors.slice(0, 5).join(' ') }
    );
  }

  return (
    <div>
      <h2>Input Data</h2>
      <p className='text-muted'>
        Ada 12 desa tetap. Isi nilainya lewat upload CSV, unduh template lalu isi, isi manual, atau
        pakai data dummy untuk testing. Nama desa tidak bisa diubah.
      </p>

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', margin: '12px 0' }}>
        <label className='btn btn-primary'>
          Upload CSV
          <input type='file' accept='.csv' onChange={handleUpload} hidden />
        </label>
        <button type='button' className='btn' onClick={unduhTemplate}>
          Unduh template CSV
        </button>
        <button type='button' className='btn' onClick={isiManual}>
          Isi manual
        </button>
        <button type='button' className='btn' onClick={isiDummy}>
          Testing Data Dummy
        </button>
        <button type='button' className='btn' onClick={tambahKriteria}>
          + Kriteria
        </button>
        <button type='button' className='btn' onClick={cekData} disabled={alternatives.length === 0}>
          Cek data
        </button>
      </div>

      {pesan && (
        <p className={pesan.tipe === 'error' ? 'text-danger' : 'text-success'}>{pesan.teks}</p>
      )}

      {alternatives.length === 0 ? (
        <p className='text-muted'>Belum ada data. Pilih Upload CSV, Isi manual, atau Testing Data Dummy.</p>
      ) : (
        <EditableTable
          alternatives={alternatives}
          criteria={criteria}
          onApply={applyChanges}
          onRenameCriterion={(id, name) => ubahKriteria(id, { name })}
          onToggleType={(id, type) => ubahKriteria(id, { type })}
          onRemoveCriterion={hapusKriteria}
        />
      )}
    </div>
  );
}
```

## 8. Checklist sebelum Pull Request

Simpan contoh CSV ini sebagai `contoh-input.csv` di luar folder proyek, lalu pakai untuk uji upload. Nilainya hanya contoh.

```
Desa,Luas,Penduduk,Jarak
Hegarmanah,80,3.5,12
Cikeruh,65,2.1,8
Sayang,92,4.0,15
Cibeusi,58,1.8,6
Jatiroke,74,3.2,10
Jatimukti,88,2.9,14
Cipacing,61,2.4,7
Mekargalih,79,3.8,11
Cintamulya,70,2.6,9
Cisempur,95,4.2,16
Cileles,66,2.2,8
Cilayung,83,3.1,13
```

Sebelum membuka Pull Request, cek semua poin ini:

- [ ] Tabel selalu menampilkan 12 desa dengan nama yang sama, dan kolom nama tidak bisa diedit.
- [ ] Tombol Testing Data Dummy mengisi 12 desa dengan nilai angka, sehingga bisa langsung dipakai untuk tes bagian lain.
- [ ] Unduh template CSV berhasil. Header-nya sesuai kriteria yang sedang tampil, dan 12 nama desa sudah terisi.
- [ ] Isi template, lalu upload ulang. Data masuk tanpa error.
- [ ] CSV dengan nama desa yang salah atau kurang dari 12 desa menampilkan pesan error dan tidak mengganti data.
- [ ] Isi manual membuat 12 desa dengan nilai kosong. Jika tabel sudah berisi data, muncul konfirmasi terlebih dulu.
- [ ] Klik satu sel, tekan Ctrl+C, lalu klik sel lain dan tekan Ctrl+V. Nilainya ikut tersalin.
- [ ] Pilih beberapa sel, tekan Ctrl+C, lalu tempel ke Excel. Hasilnya sama dengan tabel.
- [ ] Copy beberapa sel dari Excel, lalu Ctrl+V di sel aktif. Nilainya masuk dengan benar, dan kolom nama tidak berubah.
- [ ] Enter pindah ke baris di bawah, dan Shift+Enter pindah ke baris di atas.
- [ ] Panah atas dan bawah memindahkan sel. Panah kiri dan kanan memindahkan sel saat kursor ada di ujung teks.
- [ ] Tab pindah ke sel berikutnya, dan Shift+panah memperluas seleksi.
- [ ] Delete pada beberapa sel mengosongkan nilai, dan nama desa tidak ikut terhapus.
- [ ] Mengetik `0.5` di sel bisa dilakukan utuh.
- [ ] Tambah kriteria berfungsi. Hapus kriteria berfungsi, tetapi tidak bisa jika tinggal satu.
- [ ] `npm run lint` tidak menampilkan error.
- [ ] Deskripsi Pull Request sudah memuat bagian yang kamu kerjakan sendiri dan bagian yang dibantu AI.

Saat presentasi, kamu harus bisa menjelaskan alur `csvParser.js`, `EditableTable.jsx`, dan `InputSection.jsx` tanpa membuka kode.
