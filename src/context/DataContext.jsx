import { useCallback, useMemo, useState } from 'react';
import { DataContext } from './dataStore';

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