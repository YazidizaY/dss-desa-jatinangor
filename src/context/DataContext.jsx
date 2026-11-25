// src/context/DataContext.jsx (VERSI A: TES LOKAL)
import { useCallback, useMemo, useState } from 'react';
import { DataContext } from './dataStore';
import { mockCriteria, mockAlternatives, mockResults } from '../dev/mockResults';

export function DataProvider({ children }) {
  // Nilai awal diisi data mock supaya peta dan panel detail bisa dites
  const [alternatives, setAlternativesState] = useState(mockAlternatives);
  const [criteria, setCriteriaState] = useState(mockCriteria);
  const [results, setResults] = useState(mockResults);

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

// UNCOMMENT INI KALO LU ANGGOTA 1 atau ANGGOTA 2

// // src/context/DataContext.jsx (VERSI B: NORMAL)
// import { useCallback, useMemo, useState } from 'react';
// import { DataContext } from './dataStore';

// const JUMLAH_KRITERIA_DEFAULT = 7;

// function buatKriteriaDefault() {
//   return Array.from({ length: JUMLAH_KRITERIA_DEFAULT }, (_, i) => ({
//     id: `c${i + 1}`,
//     name: `C${i + 1}`,
//     type: 'benefit',
//   }));
// }

// export function DataProvider({ children }) {
//   const [alternatives, setAlternativesState] = useState([]);
//   const [criteria, setCriteriaState] = useState(buatKriteriaDefault);
//   const [results, setResults] = useState(null);

//   // Data input berubah berarti hasil lama tidak berlaku, jadi results di-reset.
//   const setAlternatives = useCallback((next) => {
//     setAlternativesState((prev) => (typeof next === 'function' ? next(prev) : next));
//     setResults(null);
//   }, []);

//   const setCriteria = useCallback((next) => {
//     setCriteriaState((prev) => (typeof next === 'function' ? next(prev) : next));
//     setResults(null);
//   }, []);

//   const value = useMemo(
//     () => ({ alternatives, setAlternatives, criteria, setCriteria, results, setResults }),
//     [alternatives, criteria, results, setAlternatives, setCriteria]
//   );

//   return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
// }