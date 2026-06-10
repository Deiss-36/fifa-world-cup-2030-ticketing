import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  BarChart3, Users, Ticket, Trophy, FileText, Bell, Settings,
  LogOut, Home, Search, Menu, X, MapPin, Zap, ShoppingCart
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const NAV = [
  { section: 'Overview', items: [
    { path: '/admin', label: 'Dashboard', icon: BarChart3, exact: true },
    { path: '/admin/reports', label: 'Reports', icon: FileText },
  ]},
  { section: 'Tournament', items: [
    { path: '/admin/matches', label: 'Matches', icon: Trophy },
    { path: '/admin/teams', label: 'Teams', icon: Zap },
    { path: '/admin/stadiums', label: 'Stadiums', icon: MapPin },
  ]},
  { section: 'Commerce', items: [
    { path: '/admin/tickets', label: 'Tickets', icon: Ticket },
    { path: '/admin/bookings', label: 'Bookings', icon: ShoppingCart },
    { path: '/admin/seats', label: 'Seats', icon: FileText },
  ]},
  { section: 'Administration', items: [
    { path: '/admin/users', label: 'Users', icon: Users },
    { path: '/admin/news', label: 'News', icon: FileText },
    { path: '/admin/notifications', label: 'Notifications', icon: Bell },
    { path: '/admin/settings', label: 'Settings', icon: Settings },
  ]},
];

const AdminShell = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, logout } = useAuth();
  const location = useLocation();

  const isActive = (path, exact) => {
    if (exact) return location.pathname === path;
    return location.pathname === path || location.pathname.startsWith(`${path}/`);
  };

  return (
    <div className="fp-admin">
      <aside className={`fp-admin-sidebar ${sidebarOpen ? 'is-open' : ''}`}>
        <div className="fp-admin-sidebar__brand">
          <div className="fp-admin-sidebar__logo">
            <Trophy size={22} color="#D4A017" />
            FIFA <span>2030</span>
          </div>
          <div className="fp-admin-sidebar__tag">Tournament Management</div>
        </div>

        <nav className="fp-admin-nav">
          {NAV.map((group) => (
            <div key={group.section}>
              <div className="fp-admin-nav__section">{group.section}</div>
              {group.items.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.path, item.exact);
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={`fp-admin-nav__link ${active ? 'is-active' : ''}`}
                    onClick={() => setSidebarOpen(false)}
                  >
                    <Icon size={18} />
                    {item.label}
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>

        <div className="fp-admin-sidebar__foot">
          <Link to="/dashboard" className="fp-admin-nav__link" style={{ margin: 0 }}>
            <Home size={18} />
            Public Portal
          </Link>
          <button
            type="button"
            className="fp-btn fp-btn--outline fp-btn--sm"
            style={{ width: '100%', marginTop: '8px', color: '#94a3b8', borderColor: '#334155' }}
            onClick={logout}
          >
            <LogOut size={16} />
            Sign Out
          </button>
        </div>
      </aside>

      <div className="fp-admin-main">
        <div className="fp-admin-topbar">
          <button
            type="button"
            className="fp-btn fp-btn--ghost fp-btn--sm"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            aria-label="Toggle sidebar"
          >
            {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
          <div className="fp-admin-topbar__title">FIFA Admin Portal</div>
          <div className="fp-admin-topbar__search">
            <Search />
            <input type="text" placeholder="Search records..." aria-label="Search admin records" />
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginLeft: 'auto' }}>
            <button type="button" className="fp-btn fp-btn--ghost fp-btn--sm" aria-label="Notifications">
              <Bell size={18} />
            </button>
            <div className="fp-header__avatar" style={{ width: '32px', height: '32px', fontSize: '12px' }}>
              {user?.first_name?.charAt(0)}
            </div>
          </div>
        </div>
        <div className="fp-admin-content">{children}</div>
      </div>
    </div>
  );
};

export default AdminShell;
