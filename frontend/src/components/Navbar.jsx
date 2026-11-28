import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import {
  UtensilsCrossed,
  ShoppingBag,
  LogOut,
  LogIn,
  ClipboardList,
  ShieldCheck,
  ChefHat,
  Menu as MenuIcon,
  X
} from 'lucide-react';

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const { totalCount, totalAmount } = useCart();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
    setMobileMenuOpen(false);
  };

  const isActive = (path) => location.pathname === path;
  const isStaff = user?.role === 'STAFF' || user?.role === 'ADMIN';
  const isAdmin = user?.role === 'ADMIN';

  return (
    <header className="navbar-container">
      <div className="navbar-content">
        {/* Brand */}
        <Link to="/menu" className="navbar-brand" onClick={() => setMobileMenuOpen(false)}>
          <div className="brand-icon-wrapper">
            <UtensilsCrossed className="brand-icon" size={20} />
          </div>
          <div className="brand-text">
            <span className="brand-title">
              Bistro<span className="brand-accent">Byte</span>
            </span>
            <span className="brand-tag">GOURMET MICROSERVICES</span>
          </div>
        </Link>

        {/* Desktop Navigation Links */}
        <nav className="navbar-links">
          <Link
            to="/menu"
            className={`nav-link ${isActive('/menu') ? 'nav-link-active' : ''}`}
          >
            Menu
          </Link>
          
          {isAuthenticated && (
            <Link
              to="/orders"
              className={`nav-link ${isActive('/orders') ? 'nav-link-active' : ''}`}
            >
              <ClipboardList size={16} />
              My Orders
            </Link>
          )}

          {isStaff && (
            <Link
              to="/staff"
              className={`nav-link ${isActive('/staff') ? 'nav-link-active' : ''}`}
            >
              <ChefHat size={16} />
              Staff Portal
            </Link>
          )}

          {isAdmin && (
            <Link
              to="/admin"
              className={`nav-link ${isActive('/admin') ? 'nav-link-active' : ''}`}
            >
              <ShieldCheck size={16} />
              Admin
            </Link>
          )}
        </nav>

        {/* Action Controls */}
        <div className="navbar-actions">
          <Link to="/cart" className="cart-btn" title="View Cart">
            <ShoppingBag size={18} />
            <span className="cart-label">Cart</span>
            {totalCount > 0 && <span className="cart-badge">{totalCount}</span>}
          </Link>

          {isAuthenticated ? (
            <div className="user-profile-menu">
              <div className="user-info">
                <span className="user-name">{user?.name}</span>
                <span className={`user-role-pill role-${user?.role?.toLowerCase()}`}>
                  {user?.role}
                </span>
              </div>
              <button
                onClick={handleLogout}
                className="btn-icon-subtle"
                title="Log out"
              >
                <LogOut size={16} />
              </button>
            </div>
          ) : (
            <div className="auth-buttons">
              <Link to="/login" className="btn btn-outline btn-sm">
                <LogIn size={15} style={{ marginRight: '5px' }} />
                Sign In
              </Link>
              <Link to="/register" className="btn btn-primary btn-sm">
                Sign Up
              </Link>
            </div>
          )}

          {/* Mobile menu toggle */}
          <button
            className="mobile-toggle-btn"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle navigation"
          >
            {mobileMenuOpen ? <X size={22} /> : <MenuIcon size={22} />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="mobile-nav-drawer">
          <Link
            to="/menu"
            className={`mobile-nav-link ${isActive('/menu') ? 'active' : ''}`}
            onClick={() => setMobileMenuOpen(false)}
          >
            Menu
          </Link>
          {isAuthenticated && (
            <Link
              to="/orders"
              className={`mobile-nav-link ${isActive('/orders') ? 'active' : ''}`}
              onClick={() => setMobileMenuOpen(false)}
            >
              My Orders
            </Link>
          )}
          {isStaff && (
            <Link
              to="/staff"
              className={`mobile-nav-link ${isActive('/staff') ? 'active' : ''}`}
              onClick={() => setMobileMenuOpen(false)}
            >
              Staff Portal
            </Link>
          )}
          {isAdmin && (
            <Link
              to="/admin"
              className={`mobile-nav-link ${isActive('/admin') ? 'active' : ''}`}
              onClick={() => setMobileMenuOpen(false)}
            >
              Admin Dashboard
            </Link>
          )}
          <Link
            to="/cart"
            className={`mobile-nav-link ${isActive('/cart') ? 'active' : ''}`}
            onClick={() => setMobileMenuOpen(false)}
          >
            Cart ({totalCount} items)
          </Link>
          {isAuthenticated ? (
            <button onClick={handleLogout} className="mobile-nav-link text-error">
              Log Out ({user?.name})
            </button>
          ) : (
            <div className="mobile-auth-row">
              <Link
                to="/login"
                className="btn btn-outline btn-block"
                onClick={() => setMobileMenuOpen(false)}
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className="btn btn-primary btn-block"
                onClick={() => setMobileMenuOpen(false)}
              >
                Sign Up
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
