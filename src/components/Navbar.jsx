import React, { useState } from 'react';
import './Navbar.css';

export default function Navbar({ cartCount, onCartClick, currentView, onViewChange, user, onLogout }) {
  const [showUserMenu, setShowUserMenu] = useState(false);

  return (
    <header className="glassmorphism navbar">
      <div className="container nav-content flex-between">
        <div className="brand-logo" onClick={() => onViewChange('home')}>
          <span className="material-icons logo-icon">shopping_bag</span>
          <span className="logo-text">SWIFT SHOPPY</span>
        </div>

        <nav className="nav-links flex-center">
          <button 
            className={`nav-tab-btn ${currentView === 'home' ? 'active' : ''}`}
            onClick={() => onViewChange('home')}
          >
            Shop
          </button>
          <button 
            className={`nav-tab-btn ${currentView === 'orders' ? 'active' : ''}`}
            onClick={() => onViewChange('orders')}
          >
            Orders
          </button>
        </nav>

        <div className="nav-actions flex-center">
          {/* Cart Icon trigger */}
          <button className="cart-trigger flex-center" onClick={onCartClick}>
            <span className="material-icons">shopping_cart</span>
            {cartCount > 0 && <span className="cart-badge flex-center">{cartCount}</span>}
          </button>

          {/* User Profile dropdown */}
          {user && (
            <div className="user-profile-menu">
              <button 
                className="user-trigger flex-center"
                onClick={() => setShowUserMenu(!showUserMenu)}
              >
                <span className="material-icons">account_circle</span>
                <span className="user-name">{user.name.split(' ')[0]}</span>
                <span className="material-icons arrow-icon">
                  {showUserMenu ? 'keyboard_arrow_up' : 'keyboard_arrow_down'}
                </span>
              </button>

              {showUserMenu && (
                <div className="user-dropdown glassmorphism">
                  <div className="dropdown-user-info">
                    <p className="user-info-name">{user.name}</p>
                    <p className="user-info-email">{user.email}</p>
                  </div>
                  <hr className="dropdown-divider" />
                  <button 
                    className="dropdown-item flex-center logout-btn"
                    onClick={() => {
                      setShowUserMenu(false);
                      onLogout();
                    }}
                  >
                    <span className="material-icons dropdown-icon">logout</span>
                    Sign Out
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
