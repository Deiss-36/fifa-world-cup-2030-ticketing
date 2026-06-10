import React from 'react';
import { Clock, CheckCircle, AlertTriangle, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

const notifications = [
  {
    title: 'Booking confirmed',
    description: 'Your World Cup ticket booking has been confirmed and your digital ticket is ready.',
    time: '2h ago',
    type: 'success'
  },
  {
    title: 'Match reminder',
    description: 'Your Argentina vs Spain match is tomorrow at 20:00 local time.',
    time: '5h ago',
    type: 'info'
  },
  {
    title: 'Schedule update',
    description: 'The kickoff time for Morocco vs Mexico has been moved by 30 minutes.',
    time: '1d ago',
    type: 'warning'
  },
  {
    title: 'Ticket update',
    description: 'Your VIP packages now include a premium lounge access pass.',
    time: '3d ago',
    type: 'success'
  }
];

const typeBadge = {
  success: 'fp-badge--green',
  info: 'fp-badge--muted',
  warning: 'fp-badge--gold'
};

const typeIcon = {
  success: { Icon: CheckCircle, color: 'var(--fp-green)' },
  info: { Icon: Clock, color: 'var(--fp-muted)' },
  warning: { Icon: AlertTriangle, color: 'var(--fp-gold)' }
};

const Notifications = () => {
  return (
    <>
      <div className="fp-page-header">
        <div className="fp-page-header__inner">
          <div>
            <h1>Alert Centre</h1>
            <p>Review matchday updates, scheduling alerts, and ticket transactions.</p>
          </div>
          <div className="fp-page-header__actions">
            <Link to="/dashboard" className="fp-btn fp-btn--outline fp-btn--sm">
              <ArrowLeft size={16} /> Back to Dashboard
            </Link>
          </div>
        </div>
      </div>

      <div className="fp-notifications-list">
        {notifications.map((notification) => {
          const { Icon, color } = typeIcon[notification.type] || typeIcon.info;
          return (
            <div key={notification.title} className="fp-notification-card">
              <div className="fp-notification-card__body">
                <div className="fp-icon-box">
                  <Icon size={20} style={{ color }} />
                </div>
                <div>
                  <h2 className="fp-h4">{notification.title}</h2>
                  <p className="fp-text-sm fp-text-muted" style={{ marginTop: 4 }}>{notification.description}</p>
                </div>
              </div>
              <div className="fp-notification-card__meta">
                <span className={`fp-badge ${typeBadge[notification.type] || typeBadge.info}`}>
                  {notification.type}
                </span>
                <span className="fp-notification-card__time">{notification.time}</span>
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
};

export default Notifications;
