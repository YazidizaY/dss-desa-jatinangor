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

  // 3. Belum ada hasil DSS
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

      <h2 style={{ marginTop: 12 }}>{desa.name}</h2>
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