import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar.jsx';
import PageInputProses from './pages/PageInputProses.jsx';
import PagePeta from './pages/PagePeta.jsx';

export default function App() {
  return (
    <BrowserRouter>
      <Navbar />
      <main className='container'>
        <Routes>
          <Route path='/' element={<PageInputProses />} />
          <Route path='/peta' element={<PagePeta />} />
          <Route path='*' element={<Navigate to='/' replace />} />
        </Routes>
      </main>
    </BrowserRouter>
  );
}