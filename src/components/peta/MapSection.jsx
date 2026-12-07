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