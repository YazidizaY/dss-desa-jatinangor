import { NavLink } from 'react-router-dom';

export default function Navbar() {
  return (
    <header className='navbar'>
      <h1 className='navbar-title'>DSS Desa Jatinangor</h1>
      <nav className='navbar-links'>
        <NavLink to='/'>Input dan Proses</NavLink>
        <NavLink to='/peta'>Peta dan Detail</NavLink>
      </nav>
    </header>
  );
}