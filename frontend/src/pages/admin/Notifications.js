import React, { useState } from 'react';
import { Send, Bell, Users, Calendar, Ticket } from 'lucide-react';
import AdminPageHeader from '../../components/admin/AdminPageHeader';

const notifTypes = [
  { id: 'all', label: 'All Users', icon: Users, desc: 'Send to all registered users' },
  { id: 'match', label: 'Match Reminder', icon: Calendar, desc: 'Remind users about upcoming matches' },
  { id: 'ticket', label: 'Ticket Update', icon: Ticket, desc: 'Notify users about ticket changes' },
];

const Notifications = () => {
  const [type, setType] = useState('all');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!subject || !message) return;
    setSending(true);
    try {
      await new Promise(res => setTimeout(res, 1200));
      setSent(true);
      setSubject('');
      setMessage('');
      setTimeout(() => setSent(false), 3000);
    } catch (error) {
      alert('Failed to send notification');
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      <AdminPageHeader
        title="Notifications"
        subtitle="Send announcements and reminders to platform users"
      />

      {sent && (
        <span className="fp-badge fp-badge--green">
          <Bell size={16} /> Notification sent successfully!
        </span>
      )}

      <div className="fp-admin-card">
        <div className="fp-admin-card__head">
          <h3>Notification Type</h3>
        </div>
        <div className="fp-admin-card__toolbar">
          {notifTypes.map(nt => {
            const Icon = nt.icon;
            return (
              <button
                key={nt.id}
                type="button"
                onClick={() => setType(nt.id)}
                className={`fp-btn fp-btn--sm ${type === nt.id ? 'fp-btn--primary' : 'fp-btn--outline'}`}
              >
                <Icon size={16} /> {nt.label}
              </button>
            );
          })}
        </div>
        <p className="fp-admin-table__cell-muted">
          {notifTypes.find(nt => nt.id === type)?.desc}
        </p>

        <form onSubmit={handleSend}>
          <div className="fp-form-group">
            <label className="fp-form-label" htmlFor="notif-subject">Subject</label>
            <input
              id="notif-subject"
              type="text"
              value={subject}
              onChange={e => setSubject(e.target.value)}
              placeholder="e.g. Important match reminder for FIFA World Cup 2030"
              className="fp-form-input"
              required
            />
          </div>
          <div className="fp-form-group">
            <label className="fp-form-label" htmlFor="notif-message">Message</label>
            <textarea
              id="notif-message"
              rows={5}
              value={message}
              onChange={e => setMessage(e.target.value)}
              placeholder="Write your notification message here..."
              className="fp-form-textarea"
              required
            />
          </div>
          <div className="fp-form-actions">
            <button
              type="submit"
              disabled={sending}
              className="fp-btn fp-btn--primary"
            >
              <Send size={16} />
              {sending ? 'Sending...' : 'Send Notification'}
            </button>
          </div>
        </form>
      </div>
    </>
  );
};

export default Notifications;
