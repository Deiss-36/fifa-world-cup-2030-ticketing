import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Search, CheckCircle, XCircle, CreditCard, AlertCircle, Filter } from 'lucide-react';
import AdminPageHeader from '../../components/admin/AdminPageHeader';

const statusBadge = {
  confirmed: 'fp-badge--green',
  pending: 'fp-badge--gold',
  cancelled: 'fp-badge--stage',
};

const statusIcon = {
  confirmed: CheckCircle,
  pending: AlertCircle,
  cancelled: XCircle,
};

const BookingManagement = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    try {
      const response = await axios.get('/api/admin/bookings');
      setBookings(response.data.bookings);
    } catch (error) {
      console.error('Error fetching bookings:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (id, status) => {
    try {
      await axios.put(`/api/bookings/${id}/status`, { status });
      fetchBookings();
    } catch (error) {
      alert('Failed to update booking status');
    }
  };

  const filteredBookings = bookings.filter((b) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return [b.first_name, b.last_name, b.email, b.team_a, b.team_b]
      .filter(Boolean)
      .join(' ')
      .toLowerCase()
      .includes(q);
  });

  if (loading) {
    return <div className="fp-loading"><div className="fp-spinner" /></div>;
  }

  return (
    <>
      <AdminPageHeader
        title="Booking Management"
        subtitle="Confirm, cancel, or refund customer bookings"
        actions={
          <div className="fp-admin-page-head__actions">
            {['confirmed', 'pending', 'cancelled'].map(s => (
              <div key={s} className="fp-admin-kpi">
                <div className="fp-admin-kpi__label">{s}</div>
                <div className="fp-admin-kpi__val">{bookings.filter(b => b.status === s).length}</div>
              </div>
            ))}
          </div>
        }
      />

      <div className="fp-admin-card">
        <div className="fp-admin-card__toolbar">
          <div className="fp-search-wrap">
            <Search size={16} />
            <input
              type="text"
              placeholder="Search bookings..."
              className="fp-search-input"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
            />
          </div>
          <button type="button" className="fp-btn fp-btn--outline fp-btn--icon fp-btn--sm" aria-label="Filter">
            <Filter size={16} />
          </button>
        </div>

        <div className="fp-admin-table-wrap">
          <table className="fp-admin-table">
            <thead>
              <tr>
                <th>Booking ID</th>
                <th>Customer</th>
                <th>Match</th>
                <th>Amount</th>
                <th>Status</th>
                <th>Date</th>
                <th className="fp-admin-table__actions">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredBookings.map(booking => {
                const Icon = statusIcon[booking.status] || AlertCircle;
                return (
                  <tr key={booking.id}>
                    <td>
                      <span className="fp-badge fp-badge--muted">
                        #{String(booking.id).padStart(6, '0')}
                      </span>
                    </td>
                    <td>
                      <div className="fp-admin-table__cell-main">
                        <div className="fp-icon-box">
                          <CreditCard size={16} />
                        </div>
                        <div>
                          <div className="fp-admin-table__cell-title">{booking.first_name} {booking.last_name}</div>
                          <div className="fp-admin-table__cell-muted">{booking.email}</div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div className="fp-admin-table__cell-title">{booking.team_a} vs {booking.team_b}</div>
                      <div className="fp-admin-table__cell-muted">{new Date(booking.match_date).toLocaleDateString()}</div>
                    </td>
                    <td className="fp-admin-table__cell-title">${Number(booking.total_amount).toFixed(2)}</td>
                    <td>
                      <span className={`fp-badge ${statusBadge[booking.status] || statusBadge.pending}`}>
                        <Icon size={16} /> {booking.status}
                      </span>
                    </td>
                    <td className="fp-admin-table__cell-muted">
                      {new Date(booking.created_at).toLocaleDateString()}
                    </td>
                    <td className="fp-admin-table__actions">
                      <div className="fp-admin-table__actions-group">
                        {booking.status !== 'confirmed' && (
                          <button
                            type="button"
                            onClick={() => handleStatusChange(booking.id, 'confirmed')}
                            className="fp-btn fp-btn--outline fp-btn--sm"
                          >
                            <CheckCircle size={16} /> Confirm
                          </button>
                        )}
                        {booking.status !== 'cancelled' && (
                          <button
                            type="button"
                            onClick={() => handleStatusChange(booking.id, 'cancelled')}
                            className="fp-btn fp-btn--icon fp-btn--sm fp-btn--red-outline"
                            aria-label="Cancel booking"
                          >
                            <XCircle size={16} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {filteredBookings.length === 0 && (
          <div className="fp-empty-state">
            <CreditCard size={48} />
            <p>{searchQuery ? 'No bookings match your search' : 'No bookings found'}</p>
          </div>
        )}

        <div className="fp-admin-card__foot">
          <span>Showing {filteredBookings.length} of {bookings.length} bookings</span>
        </div>
      </div>
    </>
  );
};

export default BookingManagement;
