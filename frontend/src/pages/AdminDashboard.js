import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import {
  DollarSign, Ticket, Users, Calendar, ArrowUpRight,
  RefreshCw, ShoppingCart, Search, ChevronLeft, ChevronRight
} from 'lucide-react';

const fmt = (n) => Number(n || 0).toLocaleString();
const fmtUSD = (n) => `$${Number(n || 0).toLocaleString()}`;

const RevenueChart = ({ data, type = 'revenue' }) => {
  if (!data?.length) return <div className="fp-empty-state"><p>No chart data</p></div>;
  const values = data.slice(0, 8).map((d) => Number(type === 'tickets' ? d.tickets_sold || 0 : d.revenue || 0));
  const max = Math.max(...values, 1);
  return (
    <div style={{ display: 'flex', alignItems: 'flex-end', height: 200, gap: 8, padding: '20px' }}>
      {data.slice(0, 8).map((d, i) => {
        const val = Number(type === 'tickets' ? d.tickets_sold || 0 : d.revenue || 0);
        const pct = Math.round((val / max) * 100);
        return (
          <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
            <span style={{ fontSize: '11px', fontWeight: 600, color: 'var(--fp-muted)' }}>
              {type === 'tickets' ? fmt(val) : `$${Math.round(val / 1000)}k`}
            </span>
            <div style={{ width: '100%', height: 120, background: 'var(--fp-surface-alt)', borderRadius: 6, display: 'flex', alignItems: 'flex-end' }}>
              <div style={{ width: '100%', height: `${pct}%`, background: 'var(--fp-green)', borderRadius: 6, transition: 'height 0.3s' }} />
            </div>
            <span style={{ fontSize: '10px', color: 'var(--fp-muted)', textAlign: 'center' }}>
              {d.team_a?.substring(0, 3)} vs {d.team_b?.substring(0, 3)}
            </span>
          </div>
        );
      })}
    </div>
  );
};

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [chartTab, setChartTab] = useState('revenue');
  const [bookingQuery, setBookingQuery] = useState('');
  const [bookingStatus, setBookingStatus] = useState('all');
  const [bookingPage, setBookingPage] = useState(1);
  const pageSize = 5;

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [sRes, bRes, tRes] = await Promise.allSettled([
        axios.get('/api/admin/stats'),
        axios.get('/api/admin/bookings'),
        axios.get('/api/admin/tickets'),
      ]);
      if (sRes.status === 'fulfilled') setStats(sRes.value.data.stats);
      if (bRes.status === 'fulfilled') setBookings(bRes.value.data.bookings || []);
      if (tRes.status === 'fulfilled') setTickets(tRes.value.data.tickets || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const filteredBookings = bookings.filter((b) => {
    const q = bookingQuery.trim().toLowerCase();
    const match = !q || [b.first_name, b.last_name, b.email, b.team_a, b.team_b, b.status].filter(Boolean).join(' ').toLowerCase().includes(q);
    const statusOk = bookingStatus === 'all' || b.status === bookingStatus;
    return match && statusOk;
  });

  const pageBookings = filteredBookings.slice((bookingPage - 1) * pageSize, bookingPage * pageSize);
  const totalPages = Math.ceil(filteredBookings.length / pageSize) || 1;

  if (loading) {
    return <div className="fp-loading"><div className="fp-spinner" /></div>;
  }

  const kpis = [
    { icon: DollarSign, label: 'Total Revenue', value: fmtUSD(stats?.total_revenue), sub: 'All bookings', trend: '+12.5%' },
    { icon: Ticket, label: 'Tickets Sold', value: fmt(stats?.total_tickets_sold), sub: 'This month', trend: '+8.2%' },
    { icon: Users, label: 'Total Users', value: fmt(stats?.total_users), sub: 'Active accounts', trend: '+5.1%' },
    { icon: Calendar, label: 'Matches', value: fmt(stats?.total_matches), sub: 'Scheduled' },
  ];

  return (
    <>
      <div className="fp-admin-page-head">
        <div>
          <h1>Tournament Dashboard</h1>
          <p>Performance overview for FIFA World Cup 2030™ operations</p>
        </div>
        <button type="button" className="fp-btn fp-btn--outline fp-btn--sm" onClick={load}>
          <RefreshCw size={16} /> Refresh
        </button>
      </div>

      <div className="fp-admin-kpi-grid">
        {kpis.map((k) => (
          <div key={k.label} className="fp-admin-kpi">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16 }}>
              <div>
                <div className="fp-admin-kpi__label">{k.label}</div>
                <div className="fp-admin-kpi__val">{k.value}</div>
                <div className="fp-admin-kpi__sub">{k.sub}</div>
                {k.trend && (
                  <div className="fp-admin-kpi__trend">
                    <ArrowUpRight size={16} /> {k.trend}
                  </div>
                )}
              </div>
              <div className="fp-stat-box__icon fp-stat-box__icon--green">
                <k.icon size={20} />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="fp-admin-grid-2">
        <div className="fp-admin-card">
          <div className="fp-admin-card__head">
            <h3>Revenue Performance</h3>
            <div className="fp-admin-page-head__actions">
              {['revenue', 'tickets'].map((tab) => (
                <button
                  key={tab}
                  type="button"
                  className={`fp-btn fp-btn--sm ${chartTab === tab ? 'fp-btn--primary' : 'fp-btn--ghost'}`}
                  onClick={() => setChartTab(tab)}
                >
                  {tab === 'revenue' ? 'Revenue' : 'Tickets'}
                </button>
              ))}
            </div>
          </div>
          <RevenueChart data={stats?.matches || []} type={chartTab} />
        </div>
        <div className="fp-admin-card">
          <div className="fp-admin-card__head"><h3>Recent Activity</h3></div>
          <div style={{ padding: '16px' }}>
            {bookings.slice(0, 5).map((b) => (
              <div key={b.id} style={{ display: 'flex', gap: 12, padding: '10px 0', borderBottom: '1px solid var(--fp-border)' }}>
                <div className="fp-stat-box__icon fp-stat-box__icon--green" style={{ width: 36, height: 36 }}>
                  <ShoppingCart size={16} />
                </div>
                <div>
                  <div style={{ fontSize: '13px' }}>{b.first_name} {b.last_name} booked {b.team_a} vs {b.team_b}</div>
                  <div style={{ fontSize: '11px', color: 'var(--fp-muted)' }}>
                    {b.created_at ? new Date(b.created_at).toLocaleString() : 'Recently'}
                  </div>
                </div>
              </div>
            ))}
            {!bookings.length && <p style={{ color: 'var(--fp-muted)', textAlign: 'center', padding: '24px' }}>No recent activity</p>}
          </div>
        </div>
      </div>

      <div className="fp-admin-card">
        <div className="fp-admin-card__head">
          <h3>Recent Bookings</h3>
          <div className="fp-admin-page-head__actions">
            <div className="fp-search-wrap" style={{ minWidth: 200 }}>
              <Search />
              <input className="fp-search-input" placeholder="Search…" value={bookingQuery} onChange={(e) => { setBookingQuery(e.target.value); setBookingPage(1); }} />
            </div>
            <select className="fp-select" value={bookingStatus} onChange={(e) => { setBookingStatus(e.target.value); setBookingPage(1); }}>
              <option value="all">All Status</option>
              <option value="confirmed">Confirmed</option>
              <option value="pending">Pending</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>
        </div>
        <div className="fp-admin-table-wrap">
          <table className="fp-admin-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Match</th>
                <th>Status</th>
                <th>Amount</th>
              </tr>
            </thead>
            <tbody>
              {pageBookings.map((b) => (
                <tr key={b.id}>
                  <td>{b.first_name} {b.last_name}</td>
                  <td>{b.email}</td>
                  <td>{b.team_a} vs {b.team_b}</td>
                  <td><span className={`fp-badge ${b.status === 'confirmed' ? 'fp-badge--green' : b.status === 'cancelled' ? 'fp-badge--muted' : 'fp-badge--gold'}`}>{b.status}</span></td>
                  <td>{fmtUSD(b.amount || b.total_amount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {totalPages > 1 && (
          <div className="fp-admin-card__foot">
            <span className="fp-text-sm fp-text-muted">Page {bookingPage} of {totalPages}</span>
            <div className="fp-admin-page-head__actions">
              <button type="button" className="fp-btn fp-btn--outline fp-btn--icon fp-btn--sm" disabled={bookingPage === 1} onClick={() => setBookingPage(bookingPage - 1)} aria-label="Previous page"><ChevronLeft size={16} /></button>
              <button type="button" className="fp-btn fp-btn--outline fp-btn--icon fp-btn--sm" disabled={bookingPage === totalPages} onClick={() => setBookingPage(bookingPage + 1)} aria-label="Next page"><ChevronRight size={16} /></button>
            </div>
          </div>
        )}
      </div>

      <div className="fp-admin-card">
        <div className="fp-admin-card__head"><h3>All Tickets ({tickets.length})</h3></div>
        <div className="fp-admin-table-wrap">
          <table className="fp-admin-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Ticket ID</th>
                <th>Match</th>
                <th>Stadium</th>
                <th>Seat</th>
              </tr>
            </thead>
            <tbody>
              {tickets.slice(0, 10).map((t) => (
                <tr key={t.id}>
                  <td>{t.first_name} {t.last_name}</td>
                  <td style={{ fontFamily: 'monospace', fontSize: '12px' }}>{t.ticket_id}</td>
                  <td>{t.team_a} vs {t.team_b}</td>
                  <td>{t.stadium_name}</td>
                  <td>{t.seat_number || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
};

export default AdminDashboard;
