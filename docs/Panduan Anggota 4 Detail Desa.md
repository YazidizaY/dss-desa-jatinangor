# Panduan Anggota 4: Detail Desa (Revisi)

## 1. Tujuan dan software

Kamu membuat panel detail desa, di sebelah peta. Panel ini punya dua keadaan:

- Belum ada desa dipilih: menampilkan daftar semua desa dengan peringkatnya.
- Desa dipilih: menampilkan nama desa, peringkat umum, skor V, dan peringkat tiap kriteria. Ada tombol "Kembali ke daftar" untuk kembali ke daftar.

Software yang harus sudah terpasang:

- Git
- Node.js (versi LTS)
- VS Code

Panduan instalasi ketiganya boleh dicari terpisah. Yang penting, `git --version` dan `node --version` sudah berjalan di terminal.

## 2. Clone repo dan branch

Kerjakan di branch sendiri supaya tidak bertabrakan dengan anggota lain.

```
git clone https://github.com/YazidizaY/dss-desa-jatinangor.git
cd dss-desa-jatinangor
npm install
git checkout main
git pull origin main
git checkout -b fitur/detail-desa
```

Jalankan `npm run dev` saat mengerjakan, lalu buka `http://localhost:5173/peta`.

Setelah selesai, dorong hanya file milikmu:

```
git add src/components/peta/DesaDetailPanel.jsx
git commit -m "feat(detail): daftar peringkat dan detail desa dengan tombol kembali"
git push -u origin fitur/detail-desa
```

Lalu buka Pull Request dari `fitur/detail-desa` ke `main`.

Aturan supaya tidak tabrakan:

- Hanya ubah `DesaDetailPanel.jsx`.
- Jangan ubah `MapSection.jsx` (anggota 3), `DataContext.jsx`, `dataStore.jsx`, `PagePeta.jsx`, atau `global.css`.
- Kalau butuh class CSS baru atau perubahan di `PagePeta.jsx`, bicarakan dengan lead.
- Jalankan `git pull origin main` setiap mulai kerja, dan `npm run lint` sebelum commit.

## 3. Struktur folder dan tabel file

Folder yang relevan untuk kamu (tanda `<-- kamu`):

```
src/
├── components/
│   └── peta/
│       ├── MapSection.jsx        
│       └── DesaDetailPanel.jsx   ★ kamu
├── context/
│   ├── DataContext.jsx           
│   └── dataStore.jsx             
└── pages/
    └── PagePeta.jsx              
```

| File | Fungsi |
| --- | --- |
| `src/components/peta/DesaDetailPanel.jsx` | Menampilkan daftar semua peringkat saat belum ada desa dipilih, dan detail desa saat sudah dipilih. |

File yang tidak boleh kamu ubah: `MapSection.jsx`, `DataContext.jsx`, `dataStore.jsx`, `PagePeta.jsx`, dan `global.css`.

Catatan untuk lead: `PagePeta.jsx` harus meneruskan `onBack={() => setSelectedId(null)}` ke `DesaDetailPanel`. Prop ini dipakai tombol "Kembali ke daftar".

## 4. Data dari context dan props

Panel ini tidak menyimpan data sendiri.

**Dari `useData()`:**

- `criteria`: daftar kriteria, bentuknya `[{ id, name, type }]`. Dipakai untuk baris tabel per kriteria.
- `results`: hasil DSS, atau `null` jika proses belum dijalankan.
  - `results.ranking`: `[{ alternativeId, name, score, rank }]`. Dipakai untuk daftar semua desa dan detail desa.
  - `results.criterionRanks`: `{ [idKriteria]: { [idAlternatif]: rank } }`. Dipakai untuk peringkat tiap kriteria.

**Dari props:**

- `selectedId`: id desa yang dipilih di peta, atau `null` jika belum ada yang dipilih.
- `onBack`: fungsi untuk mengosongkan pilihan. Dipanggil oleh tombol "Kembali ke daftar".

## 5. File `DesaDetailPanel.jsx`: poin dan alur

Poin yang harus diisi:

1. Ambil `criteria` dan `results` dari `useData()`.
2. Urutkan `results.ranking` dari peringkat 1 untuk daftar semua desa.
3. Cari desa yang dipilih dengan `selectedId`.
4. Tampilkan kondisi belum ada hasil: pesan untuk menjalankan proses DSS.
5. Jika `selectedId` kosong, tampilkan tabel semua peringkat: peringkat, nama desa, dan skor V.
6. Jika desa dipilih, tampilkan tombol "Kembali ke daftar" yang memanggil `onBack`, lalu nama, peringkat umum, skor V, dan tabel peringkat per kriteria.

Alur logika:

```
results == null ?
   → "Belum ada hasil. Jalankan proses DSS di halaman 1."
desa = results.ranking yang alternativeId-nya = selectedId (atau null)
desa == null ?
   → tampilkan "Peringkat Semua Desa":
        tabel: peringkat | desa | skor V (diurutkan dari peringkat 1)
selain itu
   → tombol "Kembali ke daftar" (memanggil onBack)
   → nama desa, peringkat umum (rank dari total), skor V
   → tabel per kriteria:
        nama | benefit/cost | criterionRanks[c.id][desa.alternativeId]
```

Catatan: semua hook (`useMemo`) harus dipanggil sebelum `return` pertama. Jangan memanggil hook di dalam `if`.

## 6. Kode lengkap `src/components/peta/DesaDetailPanel.jsx`

```jsx
// src/components/peta/DesaDetailPanel.jsx
import { useMemo } from 'react';
import { useData } from '../../context/dataStore';

export default function DesaDetailPanel({ selectedId, onBack }) {
  const { criteria, results } = useData();

  // 1. Semua desa diurutkan dari peringkat 1
  const urutan = useMemo(() => {
    if (!results) return [];
    return [...results.ranking].sort((a, b) => a.rank - b.rank);
  }, [results]);

  // 2. Desa yang dipilih
  const desa = useMemo(() => {
    if (!results || !selectedId) return null;
    return results.ranking.find((item) => item.alternativeId === selectedId) ?? null;
  }, [results, selectedId]);

  // 3. Belum ada hasil
  if (!results) {
    return (
      <div>
        <h2>Detail Desa</h2>
        <p className='text-muted'>
          Belum ada hasil. Jalankan proses DSS di halaman 1 terlebih dahulu.
        </p>
      </div>
    );
  }

  // 4. Belum ada desa dipilih: tampilkan semua peringkat
  if (!desa) {
    return (
      <div>
        <h2>Peringkat Semua Desa</h2>
        <p className='text-muted'>Klik sebuah desa di peta untuk melihat detailnya.</p>
        <div className='data-table-wrapper'>
          <table className='data-table'>
            <thead>
              <tr>
                <th>Peringkat</th>
                <th>Desa</th>
                <th>Skor V</th>
              </tr>
            </thead>
            <tbody>
              {urutan.map((item) => (
                <tr key={item.alternativeId}>
                  <td>{item.rank}</td>
                  <td>{item.name}</td>
                  <td>{Number(item.score).toFixed(4)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  // 5. Desa dipilih: tampilkan detail
  const total = results.ranking.length;

  return (
    <div>
      <button className='btn' onClick={onBack}>
        ← Kembali ke daftar
      </button>

      <h2>{desa.name}</h2>
      <p>
        Peringkat umum: <span className='badge'>{desa.rank} dari {total}</span>
      </p>
      <p>Skor TOPSIS (V): {Number(desa.score).toFixed(4)}</p>

      <h3>Peringkat tiap kriteria</h3>
      <div className='data-table-wrapper'>
        <table className='data-table'>
          <thead>
            <tr>
              <th>Kriteria</th>
              <th>Jenis</th>
              <th>Peringkat</th>
            </tr>
          </thead>
          <tbody>
            {criteria.map((c) => {
              const rank = results.criterionRanks?.[c.id]?.[desa.alternativeId];
              return (
                <tr key={c.id}>
                  <td>{c.name}</td>
                  <td>{c.type === 'benefit' ? 'Benefit' : 'Cost'}</td>
                  <td>{rank ?? '-'}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
```

## 7. Checklist sebelum push

- [ ] Branch kamu adalah `fitur/detail-desa`.
- [ ] Sebelum proses DSS dijalankan, panel menampilkan "Belum ada hasil".
- [ ] Setelah proses DSS dijalankan, panel menampilkan tabel "Peringkat Semua Desa" dengan peringkat 1 di atas.
- [ ] Klik desa di peta menampilkan nama, peringkat umum, skor V, dan tabel per kriteria.
- [ ] Tombol "Kembali ke daftar" mengembalikan panel ke tabel semua peringkat.
- [ ] Peringkat per kriteria cocok dengan halaman Proses DSS.
- [ ] `npm run lint` tidak menampilkan error.
- [ ] `git status` hanya menampilkan `DesaDetailPanel.jsx`.
- [ ] Commit, push, lalu buat Pull Request ke `main`.
