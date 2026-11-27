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