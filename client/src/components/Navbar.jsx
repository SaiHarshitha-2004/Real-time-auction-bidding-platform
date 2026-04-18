import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <Link to="/dashboard" className="navbar-brand">
        BidStream
      </Link>
      
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        {user ? (
          <>
            <span style={{ color: 'var(--text-muted)' }}>
              Welcome, <strong style={{ color: 'white' }}>{user.username}</strong>
            </span>
            <button onClick={handleLogout} className="btn" style={{ background: 'var(--surface-light)', color: 'white' }}>
              Logout
            </button>
          </>
        ) : (
          <Link to="/login" className="btn btn-primary">Login / Register</Link>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
