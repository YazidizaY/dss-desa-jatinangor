# Panduan Lead: Proyek DSS Desa Jatinangor

Nov 22, 2026 · @Karyazid

Dokumen ini khusus untuk lead. Isinya langkah membuat kerangka repo, menyiapkan data bersama, memakai ESLint, dan memeriksa hasil keempat anggota sebelum digabung.

## 1. Software yang harus diinstal

Semua software ini wajib ada di laptop kamu sebelum mulai koding.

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

Pastikan kamu juga punya akun GitHub dan sudah menerima undangan collaborator ke repo `dss-desa-jatinangor`.

## 2. Clone repo dan setup awal

Repo `dss-desa-jatinangor` sudah ada di GitHub, jadi kamu cukup meng-clone-nya. Kerangka di bagian 3 sudah kamu buat, jadi langkah ini hanya perlu dicek ulang.

1. Clone repo dan masuk ke folder proyek:

```
git clone https://github.com/YazidizaY/dss-desa-jatinangor.git
cd dss-desa-jatinangor
```

2. Install dependency proyek, lalu install library pendukung:

```
npm install
npm install react-router-dom leaflet react-leaflet papaparse
```

Fungsi library: `react-router-dom` untuk pindah halaman, `leaflet` dan `react-leaflet` untuk peta, dan `papaparse` untuk membaca CSV.

3. Hapus file contoh bawaan Vite: `src/App.css`, `src/index.css`, dan folder `src/assets/`. Ganti `main.jsx` dulu sebelum menghapus `index.css`, karena `main.jsx` masih mengimpornya.
4. Jalankan proyek dan buka `http://localhost:5173`:

```
npm run dev
```

5. Cek ESLint sesuai bagian 9:

```
npm run lint
```

6. Commit dan push kerangka ke `main` sesuai bagian 8. Anggota tidak boleh mulai sebelum kerangka ada di GitHub.

## 3. Struktur folder dan file

Kamu membuat seluruh kerangka ini. Setelah itu, anggota hanya mengisi file milik mereka dan tidak mengubah file lead.

```
dss-desa-jatinangor/
├── public/
│   └── data/
│       └── jatinangor-12-desa.geojson
├── src/
│   ├── components/
│   │   ├── input/
│   │   │   ├── EditableTable.jsx
│   │   │   └── InputSection.jsx
│   │   ├── peta/
│   │   │   ├── DesaDetailPanel.jsx
│   │   │   └── MapSection.jsx
│   │   ├── process/
│   │   │   └── ProcessSection.jsx
│   │   └── Navbar.jsx
│   ├── context/
│   │   ├── DataContext.jsx
│   │   └── dataStore.jsx
│   ├── pages/
│   │   ├── PageInputProses.jsx
│   │   └── PagePeta.jsx
│   ├── styles/
│   │   └── global.css
│   ├── utils/
│   │   ├── colorScale.js
│   │   ├── csvParser.js
│   │   ├── equalWeighting.js
│   │   └── topsis.js
│   ├── App.jsx
│   └── main.jsx
├── eslint.config.js
├── index.html
├── package.json
├── package-lock.json
├── vite.config.js
├── .gitignore
└── README.md
```

File yang kamu kerjakan sebagai lead:

| File | Fungsi | Bagian |
| --- | --- | --- |
| `README.md` | Panduan singkat menjalankan proyek | 7 |
| `public/data/jatinangor-12-desa.geojson` | Batas 12 desa untuk peta. Nama desa harus ada di properti | 4 |
| `src/main.jsx` | Titik masuk aplikasi, memasang CSS dan `DataProvider` | 6 |
| `src/App.jsx` | Rute halaman dan layout | 6 |
| `src/context/dataStore.jsx` | Context dan hook `useData` | 5 |
| `src/context/DataContext.jsx` | Provider yang menyimpan data alternatif, kriteria, dan hasil | 5 |
| `src/components/Navbar.jsx` | Menu navigasi antar halaman | 7 |
| `src/styles/global.css` | Sumber CSS seragam | 7 |
| `src/pages/PageInputProses.jsx` | Menyusun halaman 1 dari dua bagian | 6 |
| `src/pages/PagePeta.jsx` | Menyusun halaman 2 dari peta dan detail | 6 |
| `eslint.config.js` | Aturan ESLint untuk seluruh proyek | 9 |
| Stub di `components/` dan `utils/` | Kerangka kosong yang nanti diisi anggota | 6 |

Anggota 1 mengisi `input/InputSection.jsx`, `input/EditableTable.jsx`, dan `utils/csvParser.js`. Anggota 2 mengisi `process/ProcessSection.jsx`, `utils/equalWeighting.js`, dan `utils/topsis.js`. Anggota 3 mengisi `peta/MapSection.jsx` dan `utils/colorScale.js`. Anggota 4 mengisi `peta/DesaDetailPanel.jsx`.

## 4. Kontrak data

Semua data bersama disimpan di `DataContext.jsx`, supaya semua halaman membaca data yang sama. Bentuk data berikut tidak boleh berubah tanpa persetujuan lead.

| Data | Bentuk | Ditulis oleh | Dibaca oleh |
| --- | --- | --- | --- |
| `alternatives` | Array 12 objek `{ id, name, values }`. `values` berisi `{ [idKriteria]: angka }` | Anggota 1 | Anggota 2 |
| `criteria` | Array objek `{ id, name, type }`. `type` berisi `'benefit'` atau `'cost'`. Default 7 kriteria | Anggota 1 | Anggota 2 |
| `results.weights` | Objek bobot per kriteria dari Equal Weighting | Anggota 2 | Anggota 3 dan 4 |
| `results.ranking` | Array `{ alternativeId, name, score, rank }`, diurutkan dari rank 1 | Anggota 2 | Anggota 3 dan 4 |
| `results.criterionRanks` | Objek `{ [idKriteria]: { [idAlternatif]: rank } }` untuk peringkat per kriteria | Anggota 2 | Anggota 4 |
| `feature.properties.NAMA_DESA` di GeoJSON | Harus cocok dengan `alternatives[].name` | Lead | Anggota 3 |

Cara mengakses data: selalu impor `useData` dari `context/dataStore.jsx`, bukan dari `DataContext.jsx`.

```
import { useData } from '../context/dataStore';
```

Nama desa di CSV harus sama persis dengan nama di GeoJSON, misalnya `Cibeusi` bukan `Desa Cibeusi`. Nama inilah yang dipakai untuk mencocokkan peta dengan data.

Alur data antar halaman:

1. Anggota 1 mengisi `alternatives` dan `criteria` dari file CSV.
2. Anggota 2 membaca keduanya, menghitung bobot dan peringkat, lalu menyimpan `results`.
3. Anggota 3 membaca `results.ranking` untuk mewarnai peta.
4. Saat sebuah desa dipilih, anggota 4 membaca `results` untuk menampilkan detailnya.

## 5. Context: `dataStore.jsx` dan `DataContext.jsx`

Data bersama dipisah menjadi dua file. Alasannya, ESLint (`react-refresh/only-export-components`) hanya mengizinkan file komponen mengekspor komponen. `dataStore.jsx` berisi context dan hook, sedangkan `DataContext.jsx` berisi komponen provider.

Poin yang perlu dicek:

- Jangan ubah nama `alternatives`, `criteria`, `results`, dan `useData`.
- Jumlah kriteria default adalah 7. Ubah konstanta `JUMLAH_KRITERIA_DEFAULT` jika perlu.

Alur logika:

1. `dataStore.jsx` membuat context dan `useData`, yaitu hook yang dipakai anggota untuk membaca atau menulis data.
2. `DataContext.jsx` membuat state awal: `alternatives` kosong, `criteria` berisi 7 kriteria default, dan `results` bernilai `null`.
3. `setAlternatives` dan `setCriteria` menerima nilai baru atau fungsi updater, lalu mereset `results` menjadi `null`.
4. `main.jsx` membungkus aplikasi dengan `DataProvider`, sehingga semua halaman bisa memakai `useData`.

Kode lengkap `src/context/dataStore.jsx`:

```
import { createContext, useContext } from 'react';

// Context dan hook saja, tanpa komponen, agar aturan ESLint terpenuhi.
export const DataContext = createContext(null);

export function useData() {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error('useData harus dipakai di dalam DataProvider');
  return ctx;
}
```

Kode lengkap `src/context/DataContext.jsx`:

```
import { useCallback, useMemo, useState } from 'react';
import { DataContext } from './dataStore';

// ===== KONTRAK DATA: ubah bentuknya hanya dengan persetujuan lead =====
// alternatives : [{ id: 'a1', name: 'Cibeusi', values: { c1: 80, c2: 3.5 } }]
// criteria     : [{ id: 'c1', name: 'C1', type: 'benefit' }]  // type: 'benefit' | 'cost'
// results      : null | {
//   weights:        { c1: 0.142857, c2: 0.142857 },
//   ranking:        [{ alternativeId: 'a1', name: 'Cibeusi', score: 0.63, rank: 1 }],
//   criterionRanks: { c1: { a1: 3, a2: 1 } }
// }

const JUMLAH_KRITERIA_DEFAULT = 7;

function buatKriteriaDefault() {
  return Array.from({ length: JUMLAH_KRITERIA_DEFAULT }, (_, i) => ({
    id: `c${i + 1}`,
    name: `C${i + 1}`,
    type: 'benefit',
  }));
}

export function DataProvider({ children }) {
  const [alternatives, setAlternativesState] = useState([]);
  const [criteria, setCriteriaState] = useState(buatKriteriaDefault);
  const [results, setResults] = useState(null);

  // Data input berubah berarti hasil lama tidak berlaku, jadi results di-reset.
  const setAlternatives = useCallback((next) => {
    setAlternativesState((prev) => (typeof next === 'function' ? next(prev) : next));
    setResults(null);
  }, []);

  const setCriteria = useCallback((next) => {
    setCriteriaState((prev) => (typeof next === 'function' ? next(prev) : next));
    setResults(null);
  }, []);

  const value = useMemo(
    () => ({ alternatives, setAlternatives, criteria, setCriteria, results, setResults }),
    [alternatives, criteria, results, setAlternatives, setCriteria]
  );

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}
```

## 6. Titik masuk, halaman, dan stub komponen

Aplikasi terdiri dari dua halaman. Halaman 1 berisi input data dan proses DSS, sedangkan halaman 2 berisi peta dan detail desa. Ini asumsi dari kata "page 1" dan "page 2", jadi koreksi jika maksudnya berbeda.

Poin yang perlu dicek:

- Buat stub untuk setiap file anggota (contohnya di bawah) agar aplikasi tetap bisa jalan sebelum anggota mengisinya.
- Nama props `selectedId` dan `onSelect` tidak boleh berubah tanpa memberi tahu anggota 3 dan 4.

Alur logika file:

1. `main.jsx` memuat CSS Leaflet dan `global.css`, lalu membungkus `App` dengan `DataProvider`.
2. `App.jsx` mengaktifkan router dan menampilkan `Navbar` di atas.
3. Rute `/` menampilkan `PageInputProses`, dan rute `/peta` menampilkan `PagePeta`.
4. `PagePeta` menyimpan `selectedId`. `MapSection` mengirim id desa lewat `onSelect`, lalu `DesaDetailPanel` membaca `selectedId`.

Kode lengkap `src/main.jsx`:

```
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import 'leaflet/dist/leaflet.css';
import './styles/global.css';
import App from './App.jsx';
import { DataProvider } from './context/DataContext.jsx';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <DataProvider>
      <App />
    </DataProvider>
  </StrictMode>
);
```

Kode lengkap `src/App.jsx`:

```
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar.jsx';
import PageInputProses from './pages/PageInputProses.jsx';
import PagePeta from './pages/PagePeta.jsx';

export default function App() {
  return (
    <BrowserRouter>
      <Navbar />
      <main className='container'>
        <Routes>
          <Route path='/' element={<PageInputProses />} />
          <Route path='/peta' element={<PagePeta />} />
          <Route path='*' element={<Navigate to='/' replace />} />
        </Routes>
      </main>
    </BrowserRouter>
  );
}
```

Kode lengkap `src/pages/PageInputProses.jsx`:

```
import InputSection from '../components/input/InputSection.jsx';
import ProcessSection from '../components/process/ProcessSection.jsx';

export default function PageInputProses() {
  return (
    <>
      <section className='card'>
        <InputSection />
      </section>
      <section className='card'>
        <ProcessSection />
      </section>
    </>
  );
}
```

Kode lengkap `src/pages/PagePeta.jsx`:

```
import { useState } from 'react';
import MapSection from '../components/peta/MapSection.jsx';
import DesaDetailPanel from '../components/peta/DesaDetailPanel.jsx';

export default function PagePeta() {
  const [selectedId, setSelectedId] = useState(null);

  return (
    <div className='peta-layout'>
      <section className='card'>
        <MapSection selectedId={selectedId} onSelect={setSelectedId} />
      </section>
      <aside className='card'>
        <DesaDetailPanel selectedId={selectedId} />
      </aside>
    </div>
  );
}
```

Contoh stub untuk file anggota. Buat file dengan isi seperti ini, lalu ganti nama komponennya:

```
export default function InputSection() {
  return <p className='text-muted'>Bagian ini belum dikerjakan.</p>;
}
```

File `utils/*.js` cukup dibuat kosong, lalu diisi anggota.

## 7. Navbar, global.css, dan README

Semua CSS berasal dari `global.css`, sehingga anggota cukup memakai class yang sudah ada. Dengan begitu tampilan 4 anggota tetap seragam.

Poin yang perlu dicek:

- Setelah semua anggota selesai, cek apakah ada class yang dibuat sendiri dan belum ada di `global.css`. Pindahkan ke file ini jika perlu.
- Isi `README.md` dengan teks di bawah.

Alur logika file:

1. `Navbar` memakai `NavLink` agar menu aktif otomatis diberi class `active`.
2. `global.css` mendefinisikan variabel warna di `:root`, lalu class layout, card, tombol, tabel, dan peta.
3. Anggota memakai variabel dan class ini, bukan menulis warna baru.

Kode lengkap `src/components/Navbar.jsx`:

```
import { NavLink } from 'react-router-dom';

export default function Navbar() {
  return (
    <header className='navbar'>
      <h1 className='navbar-title'>DSS Desa Jatinangor</h1>
      <nav className='navbar-links'>
        <NavLink to='/'>Input dan Proses</NavLink>
        <NavLink to='/peta'>Peta dan Detail</NavLink>
      </nav>
    </header>
  );
}
```

Kode lengkap `src/styles/global.css`:

```
:root {
  --color-primary: #2563eb;
  --color-primary-dark: #1d4ed8;
  --color-bg: #f5f7fb;
  --color-surface: #ffffff;
  --color-text: #1f2937;
  --color-muted: #6b7280;
  --color-border: #e5e7eb;
  --color-danger: #dc2626;
  --color-success: #16a34a;
  --radius: 10px;
  --shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
  --font: system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif;
}

* { box-sizing: border-box; }

body {
  margin: 0;
  font-family: var(--font);
  background: var(--color-bg);
  color: var(--color-text);
  line-height: 1.5;
}

h1, h2, h3 { margin: 0 0 12px; }
h2 { font-size: 1.25rem; }

.navbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
  padding: 14px 24px;
  background: var(--color-surface);
  border-bottom: 1px solid var(--color-border);
  position: sticky;
  top: 0;
  z-index: 1000;
}
.navbar-title { margin: 0; font-size: 1.1rem; color: var(--color-primary); }
.navbar-links { display: flex; gap: 8px; }
.navbar-links a {
  padding: 8px 14px;
  border-radius: 8px;
  text-decoration: none;
  color: var(--color-text);
}
.navbar-links a:hover { background: var(--color-bg); }
.navbar-links a.active { background: var(--color-primary); color: #fff; }

.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 24px;
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.card {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius);
  box-shadow: var(--shadow);
  padding: 20px;
}

.text-muted { color: var(--color-muted); font-size: 0.9rem; }
.text-danger { color: var(--color-danger); }
.text-success { color: var(--color-success); }

.btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 14px;
  border: 1px solid var(--color-border);
  border-radius: 8px;
  background: var(--color-surface);
  color: var(--color-text);
  font: inherit;
  cursor: pointer;
}
.btn:disabled { opacity: 0.5; cursor: not-allowed; }
.btn-primary { background: var(--color-primary); border-color: var(--color-primary); color: #fff; }
.btn-primary:hover:not(:disabled) { background: var(--color-primary-dark); }
.btn-danger { color: var(--color-danger); }

.data-table-wrapper {
  overflow-x: auto;
  border: 1px solid var(--color-border);
  border-radius: var(--radius);
}
.data-table { border-collapse: collapse; width: 100%; font-size: 0.9rem; }
.data-table th,
.data-table td {
  border: 1px solid var(--color-border);
  padding: 6px 10px;
  text-align: left;
  white-space: nowrap;
}
.data-table th { background: #f9fafb; position: sticky; top: 0; }
.data-table td.selected { outline: 2px solid var(--color-primary); outline-offset: -2px; background: #eff6ff; }

.peta-layout {
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 24px;
  align-items: start;
}
.map-container {
  height: 560px;
  border-radius: var(--radius);
  overflow: hidden;
}

.badge {
  display: inline-block;
  padding: 2px 8px;
  border: 1px solid var(--color-border);
  border-radius: 999px;
  background: var(--color-bg);
  font-size: 0.8rem;
}

@media (max-width: 800px) {
  .peta-layout { grid-template-columns: 1fr; }
  .container { padding: 16px; }
}
```

Isi `README.md`:

```
# DSS Desa Jatinangor

Aplikasi pemeringkatan 12 desa di Kecamatan Jatinangor memakai Equal Weighting dan TOPSIS.

## Cara menjalankan
1. git clone https://github.com/YazidizaY/dss-desa-jatinangor.git
2. cd dss-desa-jatinangor
3. npm install
4. npm run dev

## Aturan kerja
- Jangan langsung push ke main. Buat branch sendiri, lalu buka Pull Request.
```

## 8. Alur Git supaya tidak tabrakan

Kamu mendorong kerangka ke `main` lebih dulu. Setelah itu, anggota bekerja di branch masing-masing dan menggabungkan hasilnya lewat Pull Request.

Langkah kamu:

1. Setelah bagian 2 sampai 7 selesai dan `npm run lint` bersih, simpan dan dorong kerangka:

```
git add .
git commit -m "chore: kerangka proyek dan kontrak data"
git push origin main
```

2. Undang keempat anggota sebagai collaborator lewat Settings, lalu Collaborators, jika belum.
3. Disarankan: aktifkan proteksi branch `main` lewat Settings, lalu Branches, lalu Add rule. Centang Require a pull request before merging.
4. Bagikan ke anggota: link repo, bagian 4 dan 5 dokumen ini, dan aturan penamaan branch.

Aturan penamaan branch: `fitur/input-data`, `fitur/proses-dss`, `fitur/peta`, dan `fitur/detail-desa`.

Saat menerima Pull Request dari anggota, kamu:

- Membuka tab Files changed dan memastikan hanya file milik anggota itu yang berubah.
- Mengecek apakah ada perubahan di `DataContext.jsx`, `dataStore.jsx`, `App.jsx`, atau `global.css`. Perubahan di file ini harus kamu setujui secara khusus.
- Menjalankan `npm run lint` dan `npm run dev` dari branch tersebut sebelum merge.
- Menggabungkan dengan Squash and merge, lalu meminta anggota menjalankan `git pull origin main` sebelum mulai fitur berikutnya.

Jika ada konflik di file milikmu, selesaikan sendiri lalu beri tahu anggota yang bersangkutan.

## 9. ESLint, checklist akhir, dan saran

Proyek ini memakai ESLint. Template Vite sudah menyiapkan `eslint.config.js`, sehingga kamu tidak perlu install apa pun lagi.

Cara pakai:

1. Pastikan `package.json` punya script ini. Template Vite biasanya sudah ada:

```
"scripts": {
  "dev": "vite",
  "build": "vite build",
  "lint": "eslint ."
}
```

2. Jalankan `npm run lint` setiap selesai menulis fitur. Perbaiki error sebelum membuka Pull Request.
3. Aturan `react-refresh/only-export-components` memastikan file komponen hanya mengekspor komponen. Kalau muncul error ini, pindahkan hook atau konstanta ke file lain, seperti `dataStore.jsx`. Jangan matikan aturannya.
4. Aturan `react-hooks` membantu mencegah bug umum, seperti `useEffect` dengan dependency yang kurang. Jangan matikan aturan ini hanya untuk menghilangkan error.

Checklist sebelum menggabungkan semua fitur ke `main`:

- [ ] Keempat anggota sudah menggabungkan fitur mereka ke `main`.
- [ ] `npm run lint` tidak menampilkan error.
- [ ] `npm run dev` berjalan tanpa error di terminal maupun console browser.
- [ ] Upload CSV 12 desa berhasil, dan kolom bisa ditambah, dikurangi, serta diubah antara benefit dan cost.
- [ ] Hasil TOPSIS dicek manual dengan contoh kecil, misalnya 2 alternatif dan 2 kriteria.
- [ ] Warna peta berubah dari merah ke hijau sesuai peringkat.
- [ ] Klik sebuah desa menampilkan detail yang sama dengan tabel hasil.
- [ ] Tampilan tetap rapi saat jendela browser diperkecil.
- [ ] Font, warna, tombol, dan spasi memakai class dari `global.css`.

Saran tambahan:

- Minta setiap anggota menulis di deskripsi Pull Request bagian mana yang mereka kerjakan sendiri dan bagian mana yang dibantu AI. Ini membantu kamu menilai keterlibatan tiap anggota sesuai aturan dosen.
- Minta setiap anggota menjelaskan alur file miliknya secara lisan. Ini memastikan mereka benar-benar paham kodenya.
- Catat keputusan penting di `README.md`, misalnya alasan memakai TOPSIS dan sumber file GeoJSON.
- Setiap perubahan pada kontrak data di bagian 4 harus disebut di deskripsi Pull Request.
