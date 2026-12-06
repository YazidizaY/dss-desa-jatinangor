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
