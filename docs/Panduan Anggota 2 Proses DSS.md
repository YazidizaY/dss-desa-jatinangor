# Panduan Anggota 2: Proses DSS (Equal Weighting dan TOPSIS)

Nov 22, 2026 · @Karyazid

Kamu membuat bagian proses DSS. Bagian ini menghitung bobot dengan Equal Weighting, memberi peringkat dengan TOPSIS, dan menampilkan setiap langkah dari data yang diinput.

## 1. Tujuan dan software yang harus diinstal

Kamu mengerjakan bagian proses DSS di halaman 1. Hasil akhirnya: bobot Equal Weighting dihitung dari data yang diinput, peringkat TOPSIS dihitung dari bobot itu, dan setiap langkah perhitungan tampil di layar.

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
git checkout -b fitur/proses-dss
```

2. Jalankan proyek saat mengerjakan: `npm run dev`, lalu buka `http://localhost:5173`.
3. Simpan dan dorong perubahanmu, hanya dari file yang menjadi milikmu:

```
git add src/components/process src/utils/equalWeighting.js src/utils/topsis.js
git commit -m "feat(proses): equal weighting dan topsis"
git push -u origin fitur/proses-dss
```

4. Di GitHub, buka Pull Request dari `fitur/proses-dss` ke `main`. Di deskripsinya, tulis bagian yang kamu kerjakan sendiri dan bagian yang dibantu AI.

Aturan supaya tidak tabrakan:

- Hanya ubah file di bagian 3. Jangan ubah `DataContext.jsx`, `dataStore.jsx`, `App.jsx`, `global.css`, atau file anggota lain.
- Jika butuh perubahan kontrak hasil di bagian 4, tulis ke lead.
- Sebelum mulai setiap hari, jalankan `git pull origin main` di branch kamu.
- Jalankan `npm run lint` sebelum commit.

## 3. Struktur folder dan file yang kamu kerjakan

Kamu hanya mengerjakan empat file di bawah. Lead sudah membuat kerangka dan file lain, jadi jangan diubah.

```
dss-desa-jatinangor/
├── src/
│   ├── components/
│   │   └── process/
│   │       └── ProcessSection.jsx   ★ kamu
│   └── utils/
│       ├── equalWeighting.js        ★ kamu
│       └── topsis.js                ★ kamu
```

| File | Fungsi | Yang kamu kerjakan |
| --- | --- | --- |
| `src/utils/equalWeighting.js` | Menghitung bobot. Setiap kriteria mendapat 1 dibagi jumlah kriteria | Isi fungsi pembobotan |
| `src/utils/topsis.js` | Menjalankan TOPSIS, dari normalisasi sampai peringkat, dan peringkat per kriteria | Isi semua fungsi perhitungan |
| `src/components/process/ProcessSection.jsx` | Menampilkan setiap langkah dan menyimpan hasil ke context | Isi komponen dan hubungkan ke `useData()` |

Komponen memakai `useData` dari `src/context/dataStore.jsx`. Kamu tidak perlu mengubah file itu. Validasi data memakai `validateData` dari `csvParser.js` milik anggota 1.

## 4. Rumus dan kontrak hasil

Proses dijalankan berurutan. Setiap langkah memakai hasil langkah sebelumnya.

1. Bobot Equal Weighting, dengan n adalah jumlah kriteria:

```latex
w_j = \frac{1}{n}
```

2. Matriks keputusan X, dengan baris adalah desa dan kolom adalah kriteria, diambil dari `alternatives`.
3. Normalisasi tiap kolom:

```latex
r_{ij} = \frac{x_{ij}}{\sqrt{\sum_{i=1}^{m} x_{ij}^2}}
```

4. Matriks terbobot:

```latex
y_{ij} = w_j \cdot r_{ij}
```

5. Solusi ideal. Untuk benefit, A+ adalah nilai maksimum kolom dan A- adalah nilai minimum. Untuk cost, berlaku sebaliknya.
6. Jarak ke solusi ideal:

```latex
D_i^{+} = \sqrt{\sum_{j} (y_{ij} - A_j^{+})^2}, \quad D_i^{-} = \sqrt{\sum_{j} (y_{ij} - A_j^{-})^2}
```

7. Nilai preferensi dan peringkat. Desa dengan V lebih besar mendapat peringkat lebih baik:

```latex
V_i = \frac{D_i^{-}}{D_i^{+} + D_i^{-}}
```

Peringkat yang sama diberikan untuk nilai yang sama, misalnya 1, 2, 2, 4.

Kontrak hasil yang kamu tulis ke `DataContext` lewat `setResults`:

```
results = {
  weights:        { c1: 0.142857, c2: 0.142857, ... },
  ranking:        [{ alternativeId: 'a1', name: 'Hegarmanah', score: 0.63, rank: 1 }, ...],
  criterionRanks: { c1: { a1: 3, a2: 1, ... }, ... }
}
```

`criterionRanks` dihitung per kriteria. Untuk benefit, nilai lebih besar mendapat peringkat lebih baik. Untuk cost, nilai lebih kecil mendapat peringkat lebih baik.

## 5. `src/utils/equalWeighting.js`

File ini menghitung bobot yang sama untuk setiap kriteria.

Poin yang perlu kamu isi atau cek:

- Fungsi ini hanya membaca jumlah kriteria, tidak membaca nilai desa.
- Bobot harus dijumlahkan menjadi 1. Cek ini di checklist bagian 8.

Alur logika file:

1. Hitung `1 / jumlah kriteria`.
2. Isi objek `bobot` dengan id kriteria sebagai kunci dan nilai bobot sebagai isi.
3. Kembalikan objek `bobot`. Objek ini dipakai oleh `topsis.js` dan ditampilkan di `ProcessSection`.

Kode lengkap:

```
// Equal Weighting: setiap kriteria mendapat bobot yang sama, yaitu 1 / jumlah kriteria.
export function hitungEqualWeighting(criteria) {
  const bobot = {};
  criteria.forEach((c) => {
    bobot[c.id] = 1 / criteria.length;
  });
  return bobot;
}
```

## 6. `src/utils/topsis.js`

File ini menjalankan TOPSIS dari matriks keputusan sampai peringkat, lalu menghitung peringkat per kriteria.

Poin yang perlu kamu isi atau cek:

- Fungsi di file ini tidak boleh mengubah data input. Semua fungsi hanya membaca dan mengembalikan nilai baru.
- Benefit dan cost harus ditangani di `solusiIdeal` dan `hitungPeringkatPerKriteria`.
- Jika ada nilai pembagi 0 pada normalisasi, hasilnya dibuat 0 agar tidak error.

Alur logika file:

1. `buatMatriks` membuat matriks X dengan baris desa dan kolom kriteria.
2. `normalisasi` membagi setiap nilai dengan akar jumlah kuadrat kolomnya, menghasilkan R.
3. `terbobot` mengalikan R dengan bobot, menghasilkan Y.
4. `solusiIdeal` menentukan A+ dan A- per kolom. Tipe benefit dan cost menentukan arahnya.
5. `jarakIdeal` menghitung D+ dan D- untuk setiap desa.
6. `hitungTopsis` menghitung V, lalu membuat `ranking` yang sudah diurutkan.
7. `hitungPeringkatPerKriteria` memberi peringkat per kriteria untuk setiap desa.

Kode lengkap:

```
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
```

## 7. `src/components/process/ProcessSection.jsx`

File ini menampilkan setiap langkah perhitungan dan menyimpan hasil ke context supaya halaman peta dan detail bisa membacanya. Semua perhitungan dilakukan di `utils`, bukan di komponen ini.

Poin yang perlu kamu isi atau cek:

- Jika data belum valid, tampilkan daftar error dan jangan hitung apa pun.
- Setelah hitungan selesai, panggil `setResults` lewat `useEffect`. Hasilnya harus berisi `weights`, `ranking`, dan `criterionRanks`.
- Tampilkan angka dengan 4 desimal, supaya mudah dicek dengan hitungan manual.

Alur logika file:

1. `validateData` dijalankan pada `alternatives` dan `criteria`. Hasilnya disimpan di `errors`.
2. Jika valid, `proses` menghitung bobot, TOPSIS, dan peringkat per kriteria. `useMemo` menyimpan hasilnya selama data tidak berubah.
3. `useEffect` mengirim hasil ke `setResults`.
4. Tampilan menampilkan tujuh bagian: bobot, matriks X, R, Y, solusi ideal, jarak dan V, lalu peringkat.

Kode lengkap:

```
import { useEffect, useMemo } from 'react';
import { useData } from '../../context/dataStore';
import { validateData } from '../../utils/csvParser';
import { hitungEqualWeighting } from '../../utils/equalWeighting';
import { hitungPeringkatPerKriteria, hitungTopsis } from '../../utils/topsis';

const f = (x) => Number(x).toFixed(4);

// Tabel matriks: baris = desa, kolom = kriteria.
function TabelMatriks({ judul, alternatives, criteria, ambilNilai }) {
  return (
    <div style={{ marginBottom: 20 }}>
      <h3>{judul}</h3>
      <div className='data-table-wrapper'>
        <table className='data-table'>
          <thead>
            <tr>
              <th>Desa</th>
              {criteria.map((c) => (
                <th key={c.id}>{c.name}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {alternatives.map((alt, r) => (
              <tr key={alt.id}>
                <td>{alt.name}</td>
                {criteria.map((c, j) => (
                  <td key={c.id}>{ambilNilai(r, j)}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function ProcessSection() {
  const { alternatives, criteria, setResults } = useData();

  const errors = useMemo(() => validateData({ criteria, alternatives }), [criteria, alternatives]);
  const valid = errors.length === 0;

  const proses = useMemo(() => {
    if (!valid) return null;
    const bobot = hitungEqualWeighting(criteria);
    const topsis = hitungTopsis(alternatives, criteria, bobot);
    const criterionRanks = hitungPeringkatPerKriteria(alternatives, criteria);
    return { bobot, topsis, criterionRanks };
  }, [valid, alternatives, criteria]);

  // Simpan hasil ke context supaya halaman peta dan detail bisa membacanya.
  useEffect(() => {
    if (!proses) return;
    setResults({
      weights: proses.bobot,
      ranking: proses.topsis.ranking,
      criterionRanks: proses.criterionRanks,
    });
  }, [proses, setResults]);

  if (!valid) {
    return (
      <div>
        <h2>Proses DSS</h2>
        <p className='text-danger'>Data belum valid. Perbaiki dulu di bagian input:</p>
        <ul className='text-danger'>
          {errors.slice(0, 5).map((err, i) => (
            <li key={i}>{err}</li>
          ))}
        </ul>
      </div>
    );
  }

  const { bobot, topsis } = proses;

  return (
    <div>
      <h2>Proses DSS: Equal Weighting dan TOPSIS</h2>
      <p className='text-muted'>
        Bobot dihitung dengan Equal Weighting, lalu peringkat dihitung dengan TOPSIS.
      </p>

      <h3>1. Bobot Equal Weighting</h3>
      <div className='data-table-wrapper' style={{ marginBottom: 20 }}>
        <table className='data-table'>
          <thead>
            <tr>
              <th>Kriteria</th>
              <th>Tipe</th>
              <th>Bobot</th>
            </tr>
          </thead>
          <tbody>
            {criteria.map((c) => (
              <tr key={c.id}>
                <td>{c.name}</td>
                <td>{c.type}</td>
                <td>{f(bobot[c.id])}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <TabelMatriks
        judul='2. Matriks keputusan X'
        alternatives={alternatives}
        criteria={criteria}
        ambilNilai={(r, j) => topsis.matriks[r][j]}
      />
      <TabelMatriks
        judul='3. Matriks ternormalisasi R, dengan R = x / akar jumlah kuadrat kolom'
        alternatives={alternatives}
        criteria={criteria}
        ambilNilai={(r, j) => f(topsis.R[r][j])}
      />
      <TabelMatriks
        judul='4. Matriks terbobot Y, dengan Y = bobot x R'
        alternatives={alternatives}
        criteria={criteria}
        ambilNilai={(r, j) => f(topsis.Y[r][j])}
      />

      <h3>5. Solusi ideal positif (A+) dan negatif (A-)</h3>
      <div className='data-table-wrapper' style={{ marginBottom: 20 }}>
        <table className='data-table'>
          <thead>
            <tr>
              <th>Kriteria</th>
              <th>Tipe</th>
              <th>A+</th>
              <th>A-</th>
            </tr>
          </thead>
          <tbody>
            {criteria.map((c, j) => (
              <tr key={c.id}>
                <td>{c.name}</td>
                <td>{c.type}</td>
                <td>{f(topsis.aPlus[j])}</td>
                <td>{f(topsis.aMinus[j])}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h3>6. Jarak dan nilai preferensi V, dengan V = D- / (D+ + D-)</h3>
      <div className='data-table-wrapper' style={{ marginBottom: 20 }}>
        <table className='data-table'>
          <thead>
            <tr>
              <th>Desa</th>
              <th>D+</th>
              <th>D-</th>
              <th>V</th>
            </tr>
          </thead>
          <tbody>
            {alternatives.map((alt, r) => (
              <tr key={alt.id}>
                <td>{alt.name}</td>
                <td>{f(topsis.jarak[r].dPlus)}</td>
                <td>{f(topsis.jarak[r].dMinus)}</td>
                <td>{f(topsis.skor[r])}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h3>7. Hasil peringkat</h3>
      <div className='data-table-wrapper'>
        <table className='data-table'>
          <thead>
            <tr>
              <th>Peringkat</th>
              <th>Desa</th>
              <th>Nilai V</th>
            </tr>
          </thead>
          <tbody>
            {topsis.ranking.map((row) => (
              <tr key={row.alternativeId}>
                <td>{row.rank}</td>
                <td>{row.name}</td>
                <td>{f(row.score)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
```

## 8. Checklist sebelum Pull Request

Siapkan 2 desa dan 2 kriteria dengan nilai sederhana, lalu hitung TOPSIS di kertas. Bandingkan hasilnya dengan tabel di aplikasi. Jika berbeda, cek dulu rumus di `topsis.js`.

Sebelum membuka Pull Request, cek semua poin ini:

- [ ] Jika data belum valid, daftar error tampil dan tidak ada tabel hitungan.
- [ ] Bobot setiap kriteria sama, yaitu 1 dibagi jumlah kriteria, dan totalnya 1.
- [ ] Matriks R dan Y sesuai contoh hitungan manual.
- [ ] A+ dan A- benar untuk kriteria benefit dan cost. Coba ubah satu kriteria ke cost dan lihat A+ dan A- berpindah.
- [ ] Peringkat sudah diurutkan dari rank 1, dan desa dengan nilai sama mendapat peringkat sama.
- [ ] `criterionRanks` benar untuk kriteria benefit dan cost.
- [ ] Setelah data berubah, hasil di context ikut berubah. Cek di halaman peta bila sudah tersambung.
- [ ] `npm run lint` tidak menampilkan error.
- [ ] Deskripsi Pull Request sudah memuat bagian yang kamu kerjakan sendiri dan bagian yang dibantu AI.

Saat presentasi, kamu harus bisa menjelaskan alur normalisasi, pembobotan, solusi ideal, dan perhitungan V tanpa membuka kode.
