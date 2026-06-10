import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Search, Ticket, Filter, XCircle } from 'lucide-react';
import AdminPageHeader from '../../components/admin/AdminPageHeader';

const statusBadge = {
  paid: 'fp-badge--green',
  reserved: 'fp-badge--gold',
  used: 'fp-badge--muted',
  cancelled: 'fp-badge--stage',
  available: 'fp-badge--muted',
};

const statusLabel = {
  paid: 'Paid',
  reserved: 'Reserved',
  used: 'Used',
  cancelled: 'Cancelled',
  available: 'Available',
};

const TicketManagement = () => {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetchTickets();
  }, []);

  const fetchTickets = async () => {
    try {
      const response = await axios.get('/api/admin/tickets');
      setTickets(response.data.tickets);
    } catch (error) {
      console.error('Error fetching tickets:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async (id) => {
    if (!confirm('Cancel this ticket?')) return;
    try {
      await axios.put(`/api/admin/tickets/${id}/cancel`);
      fetchTickets();
    } catch (error) {
      alert('Failed to cancel ticket');
    }
  };

  const filteredTickets = tickets.filter((t) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return [t.ticket_id, t.first_name, t.last_name, t.email, t.team_a, t.team_b]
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
        title="Ticket Management"
        subtitle="View, validate, and manage all issued tickets"
        actions={
          <div className="fp-admin-page-head__actions">
            {['paid', 'reserved', 'used', 'cancelled'].map(s => (
              <div key={s} className="fp-admin-kpi">
                <div className="fp-admin-kpi__label">{s}</div>
                <div className="fp-admin-kpi__val">{tickets.filter(t => t.status === s).length}</div>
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
              placeholder="Search by ticket ID, name, or match..."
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
                <th>Ticket ID</th>
                <th>Customer</th>
                <th>Match</th>
                <th>Stadium</th>
                <th>Status</th>
                <th>Issued</th>
                <th className="fp-admin-table__actions">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredTickets.map(ticket => (
                <tr key={ticket.id}>
                  <td>
                    <span className="fp-badge fp-badge--green">
                      {ticket.ticket_id?.substring(0, 20)}...
                    </span>
                  </td>
                  <td>
                    <div className="fp-admin-table__cell-main">
                      <div className="fp-icon-box">
                        <Ticket size={16} />
                      </div>
                      <div>
                        <div className="fp-admin-table__cell-title">{ticket.first_name} {ticket.last_name}</div>
                        <div className="fp-admin-table__cell-muted">{ticket.email}</div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <div className="fp-admin-table__cell-title">{ticket.team_a} vs {ticket.team_b}</div>
                    <div className="fp-admin-table__cell-muted">{new Date(ticket.match_date).toLocaleDateString()}</div>
                  </td>
                  <td className="fp-admin-table__cell-muted">{ticket.stadium_name}</td>
                  <td>
                    <span className={`fp-badge ${statusBadge[ticket.status] || statusBadge.reserved}`}>
                      {statusLabel[ticket.status] || ticket.status}
                    </span>
                  </td>
                  <td className="fp-admin-table__cell-muted">
                    {new Date(ticket.issued_at).toLocaleDateString()}
                  </td>
                  <td className="fp-admin-table__actions">
                    {ticket.status !== 'cancelled' && (
                      <div className="fp-admin-table__actions-group">
                        <button
                          type="button"
                          onClick={() => handleCancel(ticket.id)}
                          className="fp-btn fp-btn--icon fp-btn--sm fp-btn--red-outline"
                          aria-label="Cancel ticket"
                        >
                          <XCircle size={16} />
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredTickets.length === 0 && (
          <div className="fp-empty-state">
            <Ticket size={48} />
            <p>{searchQuery ? 'No tickets match your search' : 'No tickets found'}</p>
          </div>
        )}

        <div className="fp-admin-card__foot">
          <span>Showing {filteredTickets.length} of {tickets.length} tickets</span>
        </div>
      </div>
    </>
  );
};

export default TicketManagement;
