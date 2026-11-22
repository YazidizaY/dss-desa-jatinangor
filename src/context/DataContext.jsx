import { createContext, useCallback, useContext, useMemo, useState } from 'react';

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

const DataContext = createContext(null);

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

export function useData() {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error('useData harus dipakai di dalam DataProvider');
  return ctx;
}