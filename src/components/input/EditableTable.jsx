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