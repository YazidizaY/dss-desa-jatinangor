import { useState } from 'react';
import MapSection from '../components/peta/MapSection.jsx';
import DesaDetailPanel from '../components/peta/DesaDetailPanel.jsx';

export default function PagePeta() {
  const [selectedId, setSelectedId] = useState(null);

  return (
    <div className='peta-layout'>
      <section className='card'>
        <MapSection selectedId={selectedId} onSelect={setSelectedId} />
      </section>
      <aside className='card'>
        <DesaDetailPanel selectedId={selectedId} />
      </aside>
    </div>
  );
}