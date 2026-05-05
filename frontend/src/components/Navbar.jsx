import { Link, useLocation } from 'react-router-dom';
import { Bot, LogOut } from 'lucide-react';

function Navbar() {
  const location = useLocation();
  const isAuthenticated = localStorage.getItem('authToken');

  const handleLogout = () => {
    localStorage.removeItem('authToken');
    window.location.href = '/login';
  };

  return (
    <nav className="navbar">
      <Link to="/" className="nav-brand">
        <Bot size={28} className="icon-bot" style={{ padding: '6px', height: '36px', width: '36px' }}/>
        AI Study Tutor
      </Link>
      
      <div className="nav-links">
        <Link to="/" className={`nav-link ${location.pathname === '/' ? 'active' : ''}`}>Dashboard</Link>
        <Link to="/about" className={`nav-link ${location.pathname === '/about' ? 'active' : ''}`}>About</Link>
        <Link to="/contact" className={`nav-link ${location.pathname === '/contact' ? 'active' : ''}`}>Contact Us</Link>
        
        {isAuthenticated ? (
          <button onClick={handleLogout} className="logout-btn" style={{ marginLeft: '12px' }}>
            <LogOut size={16} /> Logout
          </button>
        ) : (
          <Link to="/login" className="login-link-btn" style={{ marginLeft: '12px', textDecoration: 'none' }}>
            Log In
          </Link>
        )}
      </div>
    </nav>
  );
}

export default Navbar;
