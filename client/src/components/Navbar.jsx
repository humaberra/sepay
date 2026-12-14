import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import Avatar from './Avatar.jsx';
import './Navbar.css';

// Giriş gerektiren tüm sayfaların üstünde görünen menü.
export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/login');
  }

  return (
    <header className="navbar">
      <Link to="/dashboard" className="navbar-logo">$ePay</Link>

      <nav className="navbar-links">
        {/* NavLink, aktif sayfanın linkine otomatik "active" sınıfı ekler */}
        <NavLink to="/dashboard">Dashboard</NavLink>
        <NavLink to="/profile">Profile</NavLink>
      </nav>

      <div className="navbar-user">
        <Avatar name={user.name} color={user.avatarColor} size={32} />
        <span className="navbar-name">{user.name}</span>
        <button className="navbar-logout" onClick={handleLogout}>Log out</button>
      </div>
    </header>
  );
}
