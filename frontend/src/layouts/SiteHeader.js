import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Ticket, Home, Calendar, MapPin, LayoutDashboard, User, Menu } from 'lucide-react';

const NAV_ITEMS = [
  { path: '/dashboard', label: 'Home', icon: Home },
  { path: '/matches', label: 'Matches', icon: Calendar },
  { path: '/stadiums', label: 'Stadiums', icon: MapPin },
  { path: '/my-tickets', label: 'My Tickets', icon: Ticket },
];

const SiteHeader = () => {
  const { user, logout } = useAuth();
  const location = useLocation();

  const isActive = (path) =>
    location.pathname === path || location.pathname.startsWith(`${path}/`);

  return (
    <>
      <header className="fp-header">
        <div className="fp-header__inner">
          <Link to="/dashboard" className="fp-header__brand">
            <div className="fp-header__logo">
              <Ticket size={20} />
            </div>
            <div>
              <div className="fp-header__title">FIFA <span>2030</span></div>
              <div className="fp-header__subtitle">Official Ticketing</div>
            </div>
          </Link>

          <nav className="fp-header__nav">
            {NAV_ITEMS.map(({ path, label, icon: Icon }) => (
              <Link
                key={path}
                to={path}
                className={`fp-header__link ${isActive(path) ? 'is-active' : ''}`}
              >
                <Icon size={16} />
                {label}
              </Link>
            ))}
          </nav>

          <div className="fp-header__actions">
            {user ? (
              <>
                {user.role === 'admin' && (
                  <Link to="/admin" className="fp-btn fp-btn--outline fp-btn--sm">
                    <LayoutDashboard size={16} />
                    Admin
                  </Link>
                )}
                <button
                  type="button"
                  className="fp-header__avatar"
                  onClick={logout}
                  title={`${user.first_name} ${user.last_name} — Sign out`}
                >
                  {user.first_name?.charAt(0)}{user.last_name?.charAt(0)}
                </button>
              </>
            ) : (
              <Link to="/login" className="fp-btn fp-btn--primary fp-btn--sm">
                <User size={16} />
                Sign In
              </Link>
            )}
            <button type="button" className="fp-header__menu-btn" aria-label="Menu">
              <Menu size={24} />
            </button>
          </div>
        </div>
      </header>

      <nav className="fp-mobile-nav">
        {NAV_ITEMS.map(({ path, label, icon: Icon }) => (
          <Link
            key={path}
            to={path}
            className={isActive(path) ? 'is-active' : ''}
          >
            <Icon size={20} />
            {label}
          </Link>
        ))}
      </nav>
    </>
  );
};

export default SiteHeader;
