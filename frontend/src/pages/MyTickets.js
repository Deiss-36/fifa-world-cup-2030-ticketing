import React, { useState, useEffect } from 'react';
import QRCode from 'qrcode.react';
import { Calendar, Clock, MapPin, Download, X, QrCode, ShieldCheck, User, Info, Mail } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getFlagUrl } from '../utils/sportsUtils';
import {
  getMyBookings,
  cancelBooking as cancelBookingApi,
  resendTicket as resendTicketApi,
  downloadBookingPdf,
} from '../services/bookingService';
import { getTicketsByBooking } from '../services/ticketService';

const MyTickets = () => {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [resendingId, setResendingId] = useState(null);
  const [resendMessage, setResendMessage] = useState('');

  useEffect(() => {
    getMyBookings()
      .then((res) => setBookings(res.data.bookings || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const fetchTickets = async (bookingId) => {
    if (selectedBooking === bookingId) {
      setSelectedBooking(null);
      setTickets([]);
      return;
    }
    try {
      const res = await getTicketsByBooking(bookingId);
      setTickets(res.data.tickets || []);
      setSelectedBooking(bookingId);
    } catch (e) {
      console.error(e);
    }
  };

  const cancelBooking = async (id) => {
    if (!window.confirm('Cancel this booking?')) return;
    try {
      await cancelBookingApi(id);
      setBookings(bookings.filter((b) => b.id !== id));
      if (selectedBooking === id) {
        setSelectedBooking(null);
        setTickets([]);
      }
    } catch {
      alert('Failed to cancel booking');
    }
  };

  const handleResendTicket = async (id) => {
    setResendingId(id);
    setResendMessage('');
    try {
      const res = await resendTicketApi(id);
      setResendMessage(res.data.message || 'Ticket email resent successfully.');
      setTimeout(() => setResendMessage(''), 4000);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to resend ticket email.');
    } finally {
      setResendingId(null);
    }
  };

  const downloadPdf = async (id) => {
    try {
      const res = await downloadBookingPdf(id);
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.download = `FIFA_2030_Tickets_${id}.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch {
      alert('Download failed. Please try again.');
    }
  };

  if (loading) {
    return <div className="fp-loading"><div className="fp-spinner" /></div>;
  }

  return (
    <div className="fp-wallet-page">
      <div className="fp-page-banner">
        <div className="fp-page-banner__inner">
          <h1>Digital Wallet</h1>
          <p>Your official FIFA World Cup 2030™ entry passes.</p>
        </div>
      </div>

      <div className="fp-container" style={{ paddingTop: '24px' }}>
        {resendMessage && (
          <div className="fp-form-success" style={{ marginBottom: 16 }}>{resendMessage}</div>
        )}
        {bookings.length === 0 ? (
          <div className="fp-wallet-empty">
            <div className="fp-stat-box__icon fp-stat-box__icon--green" style={{ margin: '0 auto 16px', width: 56, height: 56 }}>
              <ShieldCheck size={28} />
            </div>
            <h2>No tickets yet</h2>
            <p>Book a match to receive your official digital entry passes here.</p>
            <Link to="/matches" className="fp-btn fp-btn--primary">Browse Matches</Link>
          </div>
        ) : (
          bookings.map((booking) => (
            <article key={booking.id} className="fp-booking-wallet-card">
              <div className="fp-booking-wallet-card__head">
                <div>
                  <div className="fp-eyebrow" style={{ marginBottom: '8px' }}>
                    {booking.booking_reference || `Ref #${String(booking.id).padStart(6, '0')}`}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <img src={getFlagUrl(booking.team_a)} alt="" style={{ width: 32, height: 24, borderRadius: 2 }} />
                    <h3 style={{ fontFamily: 'var(--fp-display)', fontSize: '20px', fontWeight: 700 }}>
                      {booking.team_a} vs {booking.team_b}
                    </h3>
                    <img src={getFlagUrl(booking.team_b)} alt="" style={{ width: 32, height: 24, borderRadius: 2 }} />
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontFamily: 'var(--fp-display)', fontSize: '24px', fontWeight: 800, color: 'var(--fp-green)' }}>
                    ${Number(booking.total_amount).toFixed(2)}
                  </div>
                  <span className={`fp-badge ${booking.status === 'cancelled' ? 'fp-badge--muted' : 'fp-badge--green'}`}>
                    <ShieldCheck size={12} /> {booking.status}
                  </span>
                </div>
              </div>

              <div style={{ padding: '16px 24px', display: 'flex', gap: '24px', flexWrap: 'wrap', borderBottom: '1px solid var(--fp-border)' }}>
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center', fontSize: '13px' }}>
                  <Calendar size={16} color="var(--fp-muted)" />
                  <span>{new Date(booking.match_date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}</span>
                </div>
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center', fontSize: '13px' }}>
                  <Clock size={16} color="var(--fp-muted)" />
                  <span>{booking.match_time?.substring(0, 5)}</span>
                </div>
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center', fontSize: '13px' }}>
                  <MapPin size={16} color="var(--fp-muted)" />
                  <span>{booking.stadium_name}</span>
                </div>
              </div>

              <div style={{ padding: '16px 24px', display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                <button type="button" className="fp-btn fp-btn--primary fp-btn--sm" onClick={() => fetchTickets(booking.id)}>
                  <QrCode size={16} />
                  {selectedBooking === booking.id ? 'Hide Passes' : 'View Passes'}
                </button>
                <button type="button" className="fp-btn fp-btn--outline fp-btn--sm" onClick={() => downloadPdf(booking.id)}>
                  <Download size={16} /> Download PDF
                </button>
                {booking.status === 'confirmed' && (
                  <button
                    type="button"
                    className="fp-btn fp-btn--outline fp-btn--sm"
                    onClick={() => handleResendTicket(booking.id)}
                    disabled={resendingId === booking.id}
                  >
                    <Mail size={16} /> {resendingId === booking.id ? 'Sending…' : 'Resend Ticket'}
                  </button>
                )}
                {booking.status === 'confirmed' && (
                  <button type="button" className="fp-btn fp-btn--outline fp-btn--sm" style={{ color: 'var(--fp-red)', borderColor: 'var(--fp-red)' }} onClick={() => cancelBooking(booking.id)}>
                    <X size={16} /> Cancel
                  </button>
                )}
              </div>

              {selectedBooking === booking.id && (
                <div className="fp-tickets-grid">
                  {tickets.map((ticket, index) => {
                    const seat = booking.seats?.[index] || {};
                    const isVip = seat.category_name?.toLowerCase().includes('vip');
                    return (
                      <div key={ticket.id} className="fp-digital-ticket">
                        <div className={`fp-digital-ticket__stripe ${isVip ? 'vip' : ''}`}>
                          <span>FIFA WORLD CUP 2030™</span>
                          <span>{seat.category_name || 'Standard'}</span>
                        </div>
                        <div className="fp-digital-ticket__body">
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: 'var(--fp-muted)', marginBottom: '12px' }}>
                            <User size={14} />
                            {user?.first_name} {user?.last_name}
                          </div>
                          <div className="fp-digital-ticket__match">
                            <div className="fp-digital-ticket__team">
                              <div className="fp-digital-ticket__team-flag">
                                <img src={getFlagUrl(booking.team_a)} alt="" />
                              </div>
                              <div className="fp-digital-ticket__abbr">{booking.team_a.substring(0, 3).toUpperCase()}</div>
                            </div>
                            <span className="fp-digital-ticket__vs">VS</span>
                            <div className="fp-digital-ticket__team">
                              <div className="fp-digital-ticket__team-flag">
                                <img src={getFlagUrl(booking.team_b)} alt="" />
                              </div>
                              <div className="fp-digital-ticket__abbr">{booking.team_b.substring(0, 3).toUpperCase()}</div>
                            </div>
                          </div>
                          <div style={{ fontSize: '12px', marginBottom: '12px' }}>
                            <span style={{ color: 'var(--fp-muted)' }}>Venue: </span>
                            <strong>{booking.stadium_name}</strong>
                          </div>
                          <div className="fp-digital-ticket__seats">
                            <div className="fp-digital-ticket__seat-cell">
                              <span className="lbl">Stand</span>
                              <span className="val">{seat.section_name || '—'}</span>
                            </div>
                            <div className="fp-digital-ticket__seat-cell">
                              <span className="lbl">Block</span>
                              <span className="val">{seat.block_name || '—'}</span>
                            </div>
                            <div className="fp-digital-ticket__seat-cell">
                              <span className="lbl">Row</span>
                              <span className="val">{seat.row_number || '—'}</span>
                            </div>
                            <div className="fp-digital-ticket__seat-cell highlight">
                              <span className="lbl">Seat</span>
                              <span className="val">{seat.seat_number || '—'}</span>
                            </div>
                          </div>
                        </div>
                        <div className="fp-digital-ticket__qr">
                          <QRCode value={ticket.ticket_id} size={110} level="H" fgColor="#1F2937" />
                          <div className="fp-digital-ticket__qr-id">{ticket.ticket_id.toUpperCase()}</div>
                          <div style={{ display: 'flex', gap: '6px', alignItems: 'flex-start', marginTop: '12px', fontSize: '11px', color: 'var(--fp-muted)', textAlign: 'left' }}>
                            <Info size={14} style={{ flexShrink: 0 }} />
                            <p>Official access pass. Photo ID required at entry.</p>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </article>
          ))
        )}
      </div>
    </div>
  );
};

export default MyTickets;
