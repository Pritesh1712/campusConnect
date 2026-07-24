import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import ThemeToggle from './ThemeToggle';

const Navbar = () => {
  const { user, logout } = useAuth();
  const { totalItems } = useCart();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
    setMenuOpen(false);
  };

  const closeMenu = () => setMenuOpen(false);

  const roleLinks = {
    admin: [
      { to: '/admin', label: 'Dashboard', end: true },
      { to: '/admin/users', label: 'Users' },
      { to: '/admin/shops', label: 'Shops' },
      { to: '/admin/orders', label: 'Orders' },
    ],
    shopkeeper: [
      { to: '/shop', label: 'My Shop', end: true },
      { to: '/shop/products', label: 'Products' },
      { to: '/shop/orders', label: 'Orders' },
    ],
    delivery: [
      { to: '/delivery', label: 'Deliveries' },
    ],
    user: [
      { to: '/', label: 'Home' },
      { to: '/shops', label: 'Shops' },
    ],
  };

  const links = user ? (roleLinks[user.role] || roleLinks.user) : [
    { to: '/', label: 'Home' },
    { to: '/shops', label: 'Shops' },
  ];

  return (
    <nav className="navbar">
      <div className="container nav-content">
        {/* Logo */}
        <Link to="/" className="nav-logo" onClick={closeMenu}>
          Campus Connect
        </Link>

        {/* Desktop Links */}
        <ul className={`nav-links ${menuOpen ? 'open' : ''}`}>
          {links.map((link) => (
            <li key={link.to}>
              <NavLink
                to={link.to}
                end={link.end || link.to === '/'}
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                onClick={closeMenu}
              >
                {link.label}
              </NavLink>
            </li>
          ))}

          {/* Mobile: show auth links inside menu */}
          {menuOpen && (
            <>
              {!user ? (
                <>
                  <li><NavLink to="/login" className="nav-link" onClick={closeMenu}>Login</NavLink></li>
                  <li><NavLink to="/register" className="nav-link" onClick={closeMenu}>Register</NavLink></li>
                </>
              ) : (
                <li>
                  <button className="nav-link btn-ghost w-full" style={{ textAlign: 'left' }} onClick={handleLogout}>
                    Logout
                  </button>
                </li>
              )}
            </>
          )}
        </ul>

        {/* Right Actions */}
        <div className="nav-actions">
          <ThemeToggle />

          {/* Cart icon (only for regular users) */}
          {user?.role === 'user' && (
            <Link
              to="/cart"
              id="nav-cart-btn"
              style={{ position: 'relative', display: 'flex', alignItems: 'center' }}
              className="btn btn-ghost"
            >
              Cart
              {totalItems > 0 && (
                <span style={{
                  position: 'absolute',
                  top: '-4px',
                  right: '-4px',
                  background: 'var(--accent)',
                  color: 'white',
                  borderRadius: '50%',
                  width: '18px',
                  height: '18px',
                  fontSize: '0.65rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: '700',
                }}>
                  {totalItems}
                </span>
              )}
            </Link>
          )}

          {/* Desktop: auth buttons */}
          {!user ? (
            <div className="flex gap-1" style={{ display: 'flex' }}>
              <Link to="/register" className="btn btn-secondary btn-sm" id="nav-register-btn" style={{ background: 'transparent', border: '1px solid var(--primary)', color: 'var(--primary-dark)' }}>Sign Up</Link>
              <Link to="/login" className="btn btn-primary btn-sm" id="nav-login-btn">Sign In</Link>
            </div>
          ) : (
            <div className="flex" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Hi, {user.name?.split(' ')[0]}</span>
              {user?.role === 'user' && (
                <Link to="/orders" className="btn btn-ghost btn-sm">Orders</Link>
              )}
              <button onClick={handleLogout} className="btn btn-ghost btn-sm" id="nav-logout-btn">
                Logout
              </button>
            </div>
          )}

          {/* Mobile hamburger */}
          <button
            className="mobile-menu-btn"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle mobile menu"
            id="mobile-menu-btn"
          >
            <span className="hamburger-line"></span>
            <span className="hamburger-line"></span>
            <span className="hamburger-line"></span>
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
