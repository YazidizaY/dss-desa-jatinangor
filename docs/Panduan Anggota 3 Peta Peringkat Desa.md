# Panduan Anggota 3: Peta Peringkat Desa (Revisi 2)

## 1. Tujuan dan software

Kamu membuat peta peringkat desa. Setiap desa diwarnai sesuai skor TOPSIS, dengan gradien dari merah (peringkat bawah) ke hijau (peringkat atas). Setiap desa juga diberi label angka peringkat di tengahnya. Peta dibuat hitam putih supaya warna desa mudah dibedakan dari latar.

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
git checkout -b fitur/peta
```

Jalankan `npm run dev` saat mengerjakan, lalu buka `http://localhost:5173/peta`.

Setelah selesai, dorong hanya file milikmu:

```
git add src/components/peta/MapSection.jsx src/utils/colorScale.js
git commit -m "feat(peta): peta peringkat desa dengan gradien, label, dan grayscale"
git push -u origin fitur/peta
```

Lalu buka Pull Request dari `fitur/peta` ke `main`.

Aturan supaya tidak tabrakan:

- Hanya ubah `MapSection.jsx` dan `colorScale.js`.
- Jangan ubah `DesaDetailPanel.jsx` (anggota 4), `DataContext.jsx`, `dataStore.jsx`, `PagePeta.jsx`, atau `global.css`.
- Kalau butuh class CSS baru, bicarakan dengan lead.
- Jalankan `git pull origin main` setiap mulai kerja, dan `npm run lint` sebelum commit.

## 3. Struktur folder dan tabel file

Folder yang relevan untuk kamu (tanda `<-- kamu`):

```
src/
├── components/
│   └── peta/
│       ├── MapSection.jsx        <-- kamu
│       └── DesaDetailPanel.jsx   (anggota 4)
├── context/
│   ├── DataContext.jsx           (lead)
│   └── dataStore.jsx             (lead)
├── pages/
│   └── PagePeta.jsx              (lead)
└── utils/
    └── colorScale.js             <-- kamu
public/
└── data/
    └── jatinangor-12-desa.geojson (lead)
```

| File | Fungsi |
| --- | --- |
| `src/utils/colorScale.js` | Mengubah skor TOPSIS menjadi warna gradien dari merah ke hijau, serta menyediakan gradien untuk legenda. |
| `src/components/peta/MapSection.jsx` | Menampilkan peta hitam putih, memuat GeoJSON 12 desa, mewarnai tiap desa, memberi label peringkat di tengah desa, menampilkan nama dan skor saat hover, dan mengirim desa yang diklik ke halaman. |

File yang tidak boleh kamu ubah: `DataContext.jsx`, `dataStore.jsx`, `PagePeta.jsx`, `DesaDetailPanel.jsx`, dan `global.css`. Kalau ada yang perlu diubah, bicarakan dengan lead.

## 4. Data dari context dan GeoJSON

**Dari `useData()`:**

- `results`: hasil DSS, atau `null` jika proses belum dijalankan.
  - `results.ranking`: `[{ alternativeId, name, score, rank }]`. Dipakai untuk warna, label, dan tooltip.

**Dari file GeoJSON (`public/data/jatinangor-12-desa.geojson`):**

- Berisi 12 `Feature` berbentuk poligon, satu per desa.
- Nama desa ada di `properties.ori_name`, misalnya `"Jatiroke"`. Nilainya harus sama persis dengan `alternatives[].name` (lihat `DAFTAR_DESA` di `csvParser.js`).
- Properti `nama` berisi "Desa Jatiroke" dan tidak dipakai.

Poin yang harus diisi di `MapSection.jsx`:

1. Ambil `results` dari `useData()`.
2. Muat GeoJSON dengan `fetch` di `useEffect`.
3. Bangun `peringkatPerNama` dari `results.ranking`, plus skor minimum dan maksimum untuk gradien.
4. Cek nama di GeoJSON yang tidak cocok dengan hasil, dan tulis peringatan di console.
5. Gunakan `selectedId` dan `onSelect` dari props.

Alur logika:

```
results == null ?
   → desa biru (fallback), pesan "Belum ada hasil", legenda disembunyikan
results ada
   → minSkor, maksSkor dari results.ranking
   → untuk tiap feature:
        nama = properties.ori_name
        info = peringkatPerNama[nama]
        warna = warnaSkor(info.score, minSkor, maksSkor)
        label tengah = info.rank
   → nama yang tidak cocok: console.warn
```

## 5. File `src/utils/colorScale.js`

Poin yang harus diisi:

- `warnaSkor(skor, minSkor, maksSkor)` mengembalikan warna CSS. Skor terendah berwarna merah, skor tertinggi hijau, dan nilai di antaranya berpindah secara halus.
- `GRADASI_LEGENDA` berisi string gradien CSS untuk bar legenda.
- Jika semua skor sama, semua desa berwarna hijau supaya tidak terjadi pembagian nol.

Alur logika:

```
selisih = maksSkor - minSkor
selisih <= 0 ?
   → t = 1 (hijau)
selain itu
   → t = (skor - minSkor) / selisih     // 0 untuk skor terendah, 1 untuk tertinggi
hue = 120 * t                           // 0 = merah, 120 = hijau
kembalikan "hsl(hue 75% 45%)"
```

Kode lengkap:

```js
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
```

## 6. File `src/components/peta/MapSection.jsx`

Poin yang harus diisi:

- Props `selectedId` dan `onSelect`, dikirim dari `PagePeta.jsx`.
- Ambil `results` dari `useData()`.
- Nama desa diambil dari `properties.ori_name` lewat `ambilNama`.
- Peta dasar OSM dibuat hitam putih lewat `Pane` dengan `filter: grayscale(100%)`. Poligon desa ada di pane di atasnya, jadi tetap berwarna.
- Label tengah berisi angka peringkat (permanen). Saat hover, label berubah menjadi nama, peringkat, dan skor, lalu kembali saat kursor keluar.
- Klik desa memanggil `onSelect` dengan `alternativeId`.
- Legenda gradien merah ke hijau, dengan label skor minimum dan maksimum.
- Pesan jika `results` masih `null`.

Alur logika:

```
Mount → fetch GeoJSON → simpan ke state geojson
results berubah → bangun peringkatPerNama dan minSkor, maksSkor
results berubah dan GeoJSON sudah ada → cek nama yang tidak cocok (console.warn)
Render:
   peta hitam putih (Pane grayscale)
   untuk tiap feature:
      nama = ambilNama(feature)           // ori_name
      info = peringkatPerNama[nama]
      warna = info ? warnaSkor(info.score, minSkor, maksSkor) : biru
      label tengah = info.rank (atau nama jika belum ada hasil)
      hover  → label = nama + peringkat + skor
      keluar → label kembali ke angka peringkat
      klik   → onSelect(info.alternativeId)
```

Catatan: `react-leaflet` tidak otomatis memperbarui warna saat data berubah. Karena itu `key` pada `<GeoJSON>` dibuat dari isi hasil dan `selectedId`, sehingga layer digambar ulang.

Kode lengkap:

```jsx
// src/components/peta/MapSection.jsx
import { useEffect, useMemo, useState } from 'react';
import { MapContainer, Pane, TileLayer, GeoJSON } from 'react-leaflet';
import { useData } from '../../context/dataStore';
import { warnaSkor, GRADASI_LEGENDA } from '../../utils/colorScale';

// Perkiraan pusat Jatinangor. Cek di browser dan sesuaikan jika perlu.
const PUSAT_JATINANGOR = [-6.928, 107.768];

// Ambil nama desa dari properti GeoJSON 'ori_name' (sama dengan DAFTAR_DESA).
function ambilNama(feature) {
  return String(feature.properties?.ori_name ?? '').trim();
}

export default function MapSection({ selectedId, onSelect }) {
  const { results } = useData();
  const [geojson, setGeojson] = useState(null);
  const [errorPeta, setErrorPeta] = useState('');

  // 1. Muat GeoJSON 12 desa dari folder public
  useEffect(() => {
    fetch('/data/jatinangor-12-desa.geojson')
      .then((res) => {
        if (!res.ok) throw new Error('File GeoJSON tidak ditemukan');
        return res.json();
      })
      .then(setGeojson)
      .catch((err) => setErrorPeta(err.message));
  }, []);

  // 2. Peta nama desa → { alternativeId, rank, score }, plus skor min dan max
  const { peringkatPerNama, minSkor, maxSkor } = useMemo(() => {
    const map = {};
    if (!results) return { peringkatPerNama: map, minSkor: 0, maxSkor: 1 };

    const skor = results.ranking.map((item) => item.score);
    results.ranking.forEach((item) => {
      map[item.name] = {
        alternativeId: item.alternativeId,
        rank: item.rank,
        score: item.score,
      };
    });
    return {
      peringkatPerNama: map,
      minSkor: Math.min(...skor),
      maxSkor: Math.max(...skor),
    };
  }, [results]);

  // 3. Cek: nama di GeoJSON yang tidak cocok dengan hasil DSS
  useEffect(() => {
    if (!geojson || !results) return;
    geojson.features.forEach((f) => {
      const nama = ambilNama(f);
      if (!peringkatPerNama[nama]) {
        console.warn('Nama di GeoJSON tidak cocok dengan hasil:', JSON.stringify(nama), 'properti:', f.properties);
      }
    });
  }, [geojson, results, peringkatPerNama]);

  // 4. Gaya tiap desa
  function gayaDesa(feature) {
    const info = peringkatPerNama[ambilNama(feature)];
    const terpilih = info && info.alternativeId === selectedId;
    return {
      fillColor: info ? warnaSkor(info.score, minSkor, maxSkor) : '#3b82f6',
      fillOpacity: 0.85,
      color: terpilih ? '#000000' : '#ffffff',
      weight: terpilih ? 4 : 1,
    };
  }

  // 5. Label di tengah tiap desa, hover menampilkan detail
  function setiapDesa(feature, layer) {
    const nama = ambilNama(feature);
    const info = peringkatPerNama[nama];

    layer.bindTooltip(info ? `${info.rank}` : nama, {
      permanent: true,
      direction: 'center',
      className: 'label-desa',
    });

    layer.on({
      mouseover: (e) => {
        e.target.setStyle({ fillOpacity: 1 });
        e.target.setTooltipContent(
          info
            ? `${nama}: peringkat ${info.rank}, skor ${info.score.toFixed(4)}`
            : `${nama || '(nama tidak terbaca)'}: belum ada hasil`
        );
      },
      mouseout: (e) => {
        e.target.setStyle({ fillOpacity: 0.85 });
        e.target.setTooltipContent(info ? `${info.rank}` : nama);
      },
      click: () => {
        if (info) onSelect(info.alternativeId);
      },
    });
  }

  return (
    <div>
      <h2>Peta Peringkat Desa</h2>

      {!results && (
        <p className='text-muted'>
          Belum ada hasil. Jalankan proses DSS di halaman 1 terlebih dahulu.
        </p>
      )}
      {errorPeta && <p className='text-danger'>{errorPeta}</p>}

      <MapContainer center={PUSAT_JATINANGOR} zoom={13} className='map-container'>
        {/* Layer latar: tile OSM dibuat hitam putih. Poligon desa ada di pane di atasnya. */}
        <Pane name='latar-abu' style={{ filter: 'grayscale(100%)', zIndex: 150 }}>
          <TileLayer
            pane='latar-abu'
            attribution='&copy; OpenStreetMap contributors'
            url='https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png'
          />
        </Pane>

        {geojson && (
          <GeoJSON
            key={`${JSON.stringify(peringkatPerNama)}-${selectedId}`}
            data={geojson}
            style={gayaDesa}
            onEachFeature={setiapDesa}
          />
        )}
      </MapContainer>

      {/* Legenda gradien */}
      {results && (
        <div style={{ marginTop: '0.75rem' }}>
          <div
            style={{
              height: '14px',
              borderRadius: '6px',
              background: GRADASI_LEGENDA,
            }}
          />
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              fontSize: '0.85rem',
              marginTop: '0.25rem',
            }}
          >
            <span>Peringkat bawah (skor {minSkor.toFixed(4)})</span>
            <span>Peringkat atas (skor {maxSkor.toFixed(4)})</span>
          </div>
        </div>
      )}
    </div>
  );
}
```

## 7. Checklist sebelum push

- [ ] Branch kamu adalah `fitur/peta`.
- [ ] `npm run dev` berjalan, dan halaman `/peta` terbuka tanpa error di console.
- [ ] Sebelum proses DSS dijalankan, peta tampil dengan warna biru dan pesan "Belum ada hasil" muncul.
- [ ] Setelah proses DSS dijalankan, peta hitam putih dan desa berwarna dari merah (bawah) ke hijau (atas).
- [ ] Setiap desa menampilkan angka peringkatnya di tengah.
- [ ] Hover menampilkan nama, peringkat, dan skor. Saat kursor keluar, label kembali ke angka.
- [ ] Klik desa mengubah panel detail di sebelahnya (anggota 4).
- [ ] Legenda gradien menampilkan skor minimum dan maksimum yang benar.
- [ ] Console tidak menampilkan peringatan "Nama di GeoJSON tidak cocok".
- [ ] `npm run lint` tidak menampilkan error.
- [ ] `git status` hanya menampilkan `MapSection.jsx` dan `colorScale.js`.
- [ ] Commit, push, lalu buat Pull Request ke `main`.
