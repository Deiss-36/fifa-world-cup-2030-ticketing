import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import { User, Heart, Bell, Ticket } from 'lucide-react';
import { getFlagUrl } from '../utils/sportsUtils';
import { getMyBookings } from '../services/bookingService';

const Profile = () => {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    try {
      const res = await getMyBookings();
      setBookings(res.data.bookings || []);
    } catch (error) {
      console.error('Error fetching profile bookings:', error);
    } finally {
      setLoading(false);
    }
  };

  const favorites = [
    { name: 'Argentina' },
    { name: 'Morocco' },
    { name: 'Spain' }
  ];

  return (
    <>
      <div className="fp-page-header">
        <div className="fp-page-header__inner">
          <div>
            <h1>User Profile</h1>
            <p>Manage your account information, bookings, and alerts.</p>
          </div>
          <div className="fp-page-header__actions">
            <Link to="/my-tickets" className="fp-btn fp-btn--primary fp-btn--sm">
              <Ticket size={16} /> View Passes
            </Link>
          </div>
        </div>
      </div>

      <div className="fp-container fp-profile-layout">
        <div className="fp-profile-stack">
          <div className="fp-card fp-card-pad">
            <div className="fp-profile-user">
              <div className="fp-profile-avatar">
                {user?.first_name?.charAt(0)}{user?.last_name?.charAt(0)}
              </div>
              <div>
                <h2 className="fp-h3">{user?.first_name} {user?.last_name}</h2>
                <p className="fp-text-sm fp-text-muted">{user?.email}</p>
                <span className="fp-badge fp-badge--green" style={{ marginTop: 12 }}>
                  <User size={12} /> {user?.role === 'admin' ? 'Administrator' : 'Spectator'}
                </span>
              </div>
            </div>

            <div className="fp-profile-stats">
              <div className="fp-profile-stat">
                <span className="fp-profile-stat__label">Total Bookings</span>
                <p className="fp-profile-stat__val">{bookings.length}</p>
              </div>
              <div className="fp-profile-stat">
                <span className="fp-profile-stat__label">Favorite Teams</span>
                <p className="fp-profile-stat__val">{favorites.length}</p>
              </div>
            </div>
          </div>

          <div className="fp-card">
            <div className="fp-card__head">
              <h3>Recent Booking History</h3>
            </div>
            <div className="fp-card-pad">
              {loading ? (
                <div className="fp-loading" style={{ minHeight: 120 }}>
                  <div className="fp-spinner" />
                </div>
              ) : bookings.length === 0 ? (
                <div className="fp-empty-state" style={{ padding: '32px 16px' }}>
                  <p>You have no booking records yet.</p>
                </div>
              ) : (
                <>
                  {bookings.slice(0, 4).map((booking) => (
                    <div key={booking.id} className="fp-list-item">
                      <div>
                        <p className="fp-text-xs fp-text-muted" style={{ fontWeight: 700, textTransform: 'uppercase' }}>
                          {new Date(booking.match_date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}
                        </p>
                        <p className="fp-list-item__title">{booking.team_a} vs {booking.team_b}</p>
                        <p className="fp-list-item__sub">{booking.stadium_name}</p>
                      </div>
                      <div className="fp-list-item__meta">
                        <span className="fp-badge fp-badge--green">{booking.status}</span>
                        <p style={{ fontSize: 14, fontWeight: 800, color: 'var(--fp-green)', marginTop: 4 }}>
                          ${Number(booking.total_amount).toFixed(2)}
                        </p>
                      </div>
                    </div>
                  ))}
                </>
              )}
            </div>
          </div>
        </div>

        <aside className="fp-profile-stack">
          <div className="fp-card">
            <div className="fp-card__head">
              <h3 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Heart size={16} style={{ color: 'var(--fp-red)' }} /> Favorite Teams
              </h3>
            </div>
            <div className="fp-card-pad">
              {favorites.map((team) => (
                <div key={team.name} className="fp-list-item">
                  <span className="fp-list-item__title">{team.name}</span>
                  <div style={{ width: 32, height: 24, border: '1px solid var(--fp-border)', borderRadius: 4, overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--fp-surface)' }}>
                    <img src={getFlagUrl(team.name)} alt={team.name} style={{ maxHeight: '100%', objectFit: 'contain' }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="fp-card">
            <div className="fp-card__head">
              <h3 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Bell size={16} style={{ color: 'var(--fp-green)' }} /> Notifications
              </h3>
            </div>
            <div className="fp-card-pad">
              <div className="fp-list-item">
                <span className="fp-text-sm fp-text-muted" style={{ fontWeight: 600 }}>Match Day Reminders</span>
                <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--fp-green)' }}>Active</span>
              </div>
              <div className="fp-list-item">
                <span className="fp-text-sm fp-text-muted" style={{ fontWeight: 600 }}>Booking Updates</span>
                <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--fp-green)' }}>Active</span>
              </div>
            </div>
          </div>

          <div className="fp-tip-banner">
            <span className="fp-tip-banner__label">Pro Tip</span>
            <p>
              Check match alerts in your digital wallet prior to tournament kickoff to review transportation directions and entry regulations.
            </p>
          </div>
        </aside>
      </div>
    </>
  );
};

export default Profile;
