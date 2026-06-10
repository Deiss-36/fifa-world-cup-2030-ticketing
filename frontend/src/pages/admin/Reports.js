import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Download, DollarSign, Ticket, Users, Calendar, MapPin } from 'lucide-react';
import AdminPageHeader from '../../components/admin/AdminPageHeader';

const Reports = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get('/api/admin/stats')
      .then(res => setStats(res.data.stats))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const handleExport = (type, format) => {
    alert(`Exporting ${type} as ${format}... (feature coming soon)`);
  };

  if (loading) {
    return <div className="fp-loading"><div className="fp-spinner" /></div>;
  }

  const reportCards = [
    {
      title: 'Financial Report',
      desc: 'Total revenue, bookings, and payment summary',
      icon: DollarSign,
      iconCls: 'fp-stat-box__icon--green',
      value: `$${Number(stats?.totalRevenue || 0).toLocaleString()}`,
      label: 'Total Revenue',
    },
    {
      title: 'Ticket Sales Report',
      desc: 'Breakdown of tickets sold by match and category',
      icon: Ticket,
      iconCls: 'fp-stat-box__icon--gold',
      value: (stats?.totalTicketsSold || 0).toLocaleString(),
      label: 'Tickets Sold',
    },
    {
      title: 'User Report',
      desc: 'User registrations and demographics overview',
      icon: Users,
      iconCls: 'fp-stat-box__icon--blue',
      value: (stats?.userStats?.total_users || 0).toLocaleString(),
      label: 'Registered Users',
    },
    {
      title: 'Booking Report',
      desc: 'Confirmed, pending, and cancelled bookings',
      icon: Calendar,
      iconCls: 'fp-stat-box__icon--red',
      value: (stats?.bookingStats?.total_bookings || 0).toLocaleString(),
      label: 'Total Bookings',
    },
  ];

  return (
    <>
      <AdminPageHeader
        title="System Reports"
        subtitle="Generate and export analytics reports"
        actions={
          <button
            type="button"
            onClick={() => handleExport('all', 'PDF')}
            className="fp-btn fp-btn--primary fp-btn--sm"
          >
            <Download size={16} /> Export All
          </button>
        }
      />

      <div className="fp-admin-grid-2">
        {reportCards.map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.title} className="fp-admin-card">
              <div className="fp-admin-card__head">
                <div className="fp-admin-table__cell-main">
                  <div className={`fp-stat-box__icon ${card.iconCls}`}>
                    <Icon size={16} />
                  </div>
                  <div>
                    <h3>{card.title}</h3>
                    <p className="fp-admin-table__cell-muted">{card.desc}</p>
                  </div>
                </div>
                <div>
                  <div className="fp-admin-kpi__val">{card.value}</div>
                  <div className="fp-admin-kpi__label">{card.label}</div>
                </div>
              </div>
              <div className="fp-modal__actions">
                <button
                  type="button"
                  onClick={() => handleExport(card.title, 'PDF')}
                  className="fp-btn fp-btn--outline fp-btn--sm"
                >
                  <Download size={16} /> PDF
                </button>
                <button
                  type="button"
                  onClick={() => handleExport(card.title, 'Excel')}
                  className="fp-btn fp-btn--outline fp-btn--sm"
                >
                  <Download size={16} /> Excel
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {stats?.revenueByStadium?.length > 0 && (
        <div className="fp-admin-card">
          <div className="fp-admin-card__head">
            <h3>Revenue by Stadium</h3>
          </div>
          <div className="fp-admin-table-wrap">
            <table className="fp-admin-table">
              <thead>
                <tr>
                  <th>Stadium</th>
                  <th>City</th>
                  <th className="fp-admin-table__actions">Revenue</th>
                </tr>
              </thead>
              <tbody>
                {stats.revenueByStadium.map(s => (
                  <tr key={s.id}>
                    <td>
                      <div className="fp-admin-table__cell-main">
                        <div className="fp-icon-box">
                          <MapPin size={16} />
                        </div>
                        <span className="fp-admin-table__cell-title">{s.name}</span>
                      </div>
                    </td>
                    <td className="fp-admin-table__cell-muted">{s.city}</td>
                    <td className="fp-admin-table__actions fp-admin-table__cell-title">
                      ${Number(s.revenue || 0).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </>
  );
};

export default Reports;
