import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Car, Package, User, ShoppingBag, LogOut, Menu, X } from 'lucide-react';

const Navbar: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const isLoggedIn = !!localStorage.getItem('yatra_token');
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('yatra_token');
    navigate('/login');
  };

  const NavLink = ({ to, icon: Icon, children }: any) => (
    <Link 
      to={to} 
      onClick={() => setIsOpen(false)}
      style={{ 
        display: 'flex', 
        alignItems: 'center', 
        gap: '0.5rem', 
        padding: '0.5rem 1rem',
        borderRadius: 'var(--radius)',
        transition: 'background 0.2s',
        fontSize: '0.95rem'
      }}
      className="nav-link-hover"
    >
      <Icon size={18} />
      <span>{children}</span>
    </Link>
  );

  return (
    <nav className="navbar" style={{ backgroundColor: 'var(--primary)', color: 'white', padding: '0.75rem 0' }}>
      <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Link to="/" style={{ fontSize: '1.5rem', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span style={{ color: 'var(--accent)' }}>🧞</span>
          <span style={{ letterSpacing: '1px' }}>YatraGenie</span>
        </Link>

        {/* Mobile Menu Button */}
        <button 
          onClick={() => setIsOpen(!isOpen)}
          style={{ display: 'none', background: 'transparent', color: 'white' }}
          className="mobile-menu-btn"
        >
          {isOpen ? <X size={24} /> : <Menu size={24} />}
        </button>

        {/* Desktop Menu */}
        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }} className="desktop-menu">
          <NavLink to="/" icon={Car}>Vehicles...</NavLink>
          <NavLink to="/packages" icon={Package}>Packages</NavLink>
          
          {isLoggedIn ? (
            <>
              <NavLink to="/my-bookings" icon={ShoppingBag}>My Bookings</NavLink>
              <NavLink to="/profile" icon={User}>Profile</NavLink>
              <button 
                onClick={handleLogout}
                style={{ 
                  background: 'rgba(255,255,255,0.1)', 
                  color: 'white', 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: '0.5rem',
                  padding: '0.5rem 1rem',
                  borderRadius: 'var(--radius)',
                  marginLeft: '1rem'
                }}
                className="logout-btn-hover"
              >
                <LogOut size={18} /> Logout
              </button>
            </>
          ) : (
            <Link 
              to="/login" 
              className="btn" 
              style={{ 
                backgroundColor: 'var(--accent)', 
                color: 'white',
                marginLeft: '1rem',
                padding: '0.6rem 1.5rem'
              }}
            >
              Login
            </Link>
          )}
        </div>
      </div>

      <style>{`
        .nav-link-hover:hover {
          background-color: rgba(255, 255, 255, 0.1);
        }
        .logout-btn-hover:hover {
          background-color: rgba(255, 255, 255, 0.2);
        }
        @media (max-width: 768px) {
          .desktop-menu { display: none !important; }
          .mobile-menu-btn { display: block !important; }
        }
      `}</style>
    </nav>
  );
};

export default Navbar;
