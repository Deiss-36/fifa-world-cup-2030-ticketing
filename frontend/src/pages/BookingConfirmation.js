import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation, useParams } from 'react-router-dom';
import axios from 'axios';
import {
  CheckCircle, ArrowLeft, Calendar, Clock, MapPin, Ticket,
  CreditCard, Wallet, Smartphone, ShieldCheck
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getFlagUrl, getStageLabel } from '../utils/sportsUtils';
import { createBooking, createGuestBooking } from '../services/bookingService';

const PAYMENT_METHODS = [
  { id: 'card', label: 'Credit / Debit Card', desc: 'Visa, Mastercard, Amex', icon: CreditCard },
  { id: 'paypal', label: 'PayPal', desc: 'Pay with your PayPal account', icon: Wallet },
  { id: 'wallet', label: 'Digital Wallet', desc: 'Apple Pay, Google Pay', icon: Smartphone },
];

const formatCardNumber = (value) => {
  const digits = value.replace(/\D/g, '').slice(0, 16);
  return digits.replace(/(\d{4})(?=\d)/g, '$1 ').trim();
};

const formatExpiry = (value) => {
  const digits = value.replace(/\D/g, '').slice(0, 4);
  if (digits.length <= 2) return digits;
  return `${digits.slice(0, 2)}/${digits.slice(2)}`;
};

const BookingConfirmation = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();

  const [loading, setLoading] = useState(false);
  const [booking, setBooking] = useState(null);
  const [match, setMatch] = useState(null);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({ firstName: '', lastName: '', email: '' });
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [cardData, setCardData] = useState({ number: '', expiry: '', cvv: '', name: '' });

  const seatIds = location.state?.seatIds;
  const selectedSeats = location.state?.selectedSeats || [];
  const totalAmount = location.state?.totalAmount || 0;

  useEffect(() => {
    if (!seatIds?.length) {
      navigate('/dashboard');
      return;
    }
    axios.get(`/api/matches/${id || location.state?.matchId}`)
      .then((res) => setMatch(res.data.match))
      .catch(console.error);
  }, [id, seatIds, navigate, location.state?.matchId]);

  useEffect(() => {
    if (user) {
      setFormData({
        firstName: user.first_name || '',
        lastName: user.last_name || '',
        email: user.email || '',
      });
    }
  }, [user]);

  useEffect(() => {
    if (formData.firstName || formData.lastName) {
      setCardData((prev) => ({
        ...prev,
        name: prev.name || `${formData.firstName} ${formData.lastName}`.trim(),
      }));
    }
  }, [formData.firstName, formData.lastName]);

  const validatePayment = () => {
    if (paymentMethod === 'card') {
      const digits = cardData.number.replace(/\s/g, '');
      if (digits.length < 16) return 'Please enter a valid 16-digit card number.';
      if (!/^\d{2}\/\d{2}$/.test(cardData.expiry)) return 'Please enter expiry as MM/YY.';
      if (cardData.cvv.length < 3) return 'Please enter a valid CVV.';
      if (!cardData.name.trim()) return 'Please enter the name on card.';
    }
    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.firstName || !formData.lastName || !formData.email) {
      setError('Please fill in all contact details.');
      return;
    }
    const paymentError = validatePayment();
    if (paymentError) {
      setError(paymentError);
      return;
    }

    setLoading(true);
    setError('');
    try {
      const token = localStorage.getItem('token');
      const matchId = parseInt(id || location.state?.matchId);
      const paymentPayload = {
        match_id: matchId,
        seat_ids: seatIds,
        payment_method: paymentMethod,
        total_amount: totalAmount,
        card_data: paymentMethod === 'card' ? {
          number: cardData.number,
          expiry: cardData.expiry,
          cvv: cardData.cvv,
          name: cardData.name,
        } : null,
      };
      const response = token
        ? await createBooking(paymentPayload)
        : await createGuestBooking({
            ...paymentPayload,
            email: formData.email,
            first_name: formData.firstName,
            last_name: formData.lastName,
          });
      setBooking(response.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Booking failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const baseTotal = selectedSeats.reduce((s, seat) => s + parseFloat(seat.price || 0), 0);
  const totalFees = selectedSeats.length * 10;

  if (loading) {
    return (
      <div className="fp-loading" style={{ minHeight: '60vh' }}>
        <div className="fp-spinner" />
        Processing payment and securing your tickets…
      </div>
    );
  }

  if (booking) {
    return (
      <div className="fp-checkout-success">
        <div className="fp-card fp-card-pad">
          <CheckCircle size={56} className="fp-checkout-success__icon" />
          <h2 className="fp-h2">Payment Confirmed</h2>
          <p className="fp-text-muted" style={{ marginTop: 8 }}>
            {booking.message || 'Payment completed successfully. Your ticket has been sent to your email.'}
          </p>
          <div className="fp-checkout-success__box">
            <div className="fp-checkout-totals__row">
              <span>Booking Reference</span>
              <strong>{booking.booking_reference || `#${booking.booking_id}`}</strong>
            </div>
            {booking.tickets?.length > 0 && (
              <div className="fp-checkout-totals__row fp-checkout-totals__row--muted" style={{ marginTop: 8 }}>
                <span>Ticket ID{booking.tickets.length > 1 ? 's' : ''}</span>
                <span style={{ textAlign: 'right', fontSize: 12 }}>
                  {booking.tickets.map((t) => t.ticket_id).join(', ')}
                </span>
              </div>
            )}
            <div className="fp-checkout-totals__row fp-checkout-totals__row--muted" style={{ marginTop: 8 }}>
              <span>Payment method</span>
              <span>{PAYMENT_METHODS.find((m) => m.id === paymentMethod)?.label}</span>
            </div>
            {match && (
              <p className="fp-text-sm fp-text-muted" style={{ marginTop: 12 }}>
                {match.team_a} vs {match.team_b} · {match.stadium_name}
              </p>
            )}
            <div className="fp-checkout-totals__grand" style={{ marginTop: 12, fontSize: 18 }}>
              <span>Amount paid</span>
              <span>${Number(booking.total_amount || totalAmount).toFixed(2)}</span>
            </div>
          </div>
          <div className="fp-checkout-success__actions">
            <Link to="/my-tickets" className="fp-btn fp-btn--primary">My Tickets</Link>
            <Link to="/matches" className="fp-btn fp-btn--outline">More Matches</Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fp-container fp-checkout-page">
      <Link to={`/match/${id}/seats`} className="fp-btn fp-btn--ghost fp-btn--sm" style={{ marginBottom: 16 }}>
        <ArrowLeft size={16} /> Back to seats
      </Link>

      <div className="fp-checkout-grid">
        <div className="fp-checkout-summary-stack">
          {match && (
            <div className="fp-card fp-card-pad">
              <div className="fp-checkout-match">
                <img src={getFlagUrl(match.team_a)} alt="" className="fp-checkout-match__flag" />
                <h3>{match.team_a} vs {match.team_b}</h3>
                <img src={getFlagUrl(match.team_b)} alt="" className="fp-checkout-match__flag" />
              </div>
              <span className="fp-badge fp-badge--stage">{getStageLabel(match.stage)}</span>
              <div className="fp-checkout-meta">
                <span><MapPin size={14} /> {match.stadium_name}</span>
                <span><Calendar size={14} /> {new Date(match.match_date).toLocaleDateString()}</span>
                <span><Clock size={14} /> {match.match_time?.substring(0, 5)}</span>
              </div>
            </div>
          )}

          <div className="fp-card fp-card-pad">
            <div className="fp-checkout-tickets__head">
              <Ticket size={18} /> Tickets ({selectedSeats.length})
            </div>
            {selectedSeats.map((seat) => (
              <div key={seat.id} className="fp-checkout-ticket-row">
                <span>Row {seat.row_number} · Seat {seat.seat_number}</span>
                <strong>${parseFloat(seat.price || 0).toFixed(2)}</strong>
              </div>
            ))}
            <div className="fp-checkout-totals">
              <div className="fp-checkout-totals__row">
                <span>Subtotal</span>
                <span>${baseTotal.toFixed(2)}</span>
              </div>
              <div className="fp-checkout-totals__row fp-checkout-totals__row--muted">
                <span>Service fee</span>
                <span>${totalFees.toFixed(2)}</span>
              </div>
              <div className="fp-checkout-totals__grand">
                <span>Total</span>
                <span>${Number(totalAmount).toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>

        <form className="fp-card fp-card-pad fp-checkout-form-stack" onSubmit={handleSubmit}>
          <div>
            <h3 className="fp-checkout-section__title">Customer Details</h3>
            <p className="fp-checkout-section__sub">Tickets will be sent to this email address.</p>
            <div className="fp-form-row-2">
              <div className="fp-form-group">
                <label className="fp-form-label" htmlFor="firstName">First Name</label>
                <input
                  id="firstName"
                  className="fp-form-input"
                  name="firstName"
                  value={formData.firstName}
                  onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                  required
                />
              </div>
              <div className="fp-form-group">
                <label className="fp-form-label" htmlFor="lastName">Last Name</label>
                <input
                  id="lastName"
                  className="fp-form-input"
                  name="lastName"
                  value={formData.lastName}
                  onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                  required
                />
              </div>
            </div>
            <div className="fp-form-group">
              <label className="fp-form-label" htmlFor="email">Email</label>
              <input
                id="email"
                type="email"
                className="fp-form-input"
                name="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                required
              />
            </div>
          </div>

          <div>
            <h3 className="fp-checkout-section__title">Payment Method</h3>
            <p className="fp-checkout-section__sub">Choose how you would like to pay.</p>

            <div className="fp-payment-methods">
              {PAYMENT_METHODS.map((method) => {
                const Icon = method.icon;
                return (
                  <button
                    key={method.id}
                    type="button"
                    className={`fp-payment-method ${paymentMethod === method.id ? 'is-selected' : ''}`}
                    onClick={() => setPaymentMethod(method.id)}
                  >
                    <div className="fp-payment-method__icon">
                      <Icon size={20} />
                    </div>
                    <div className="fp-payment-method__info">
                      <div className="fp-payment-method__label">{method.label}</div>
                      <div className="fp-payment-method__desc">{method.desc}</div>
                    </div>
                    <span className="fp-payment-method__radio" aria-hidden="true" />
                  </button>
                );
              })}
            </div>

            {paymentMethod === 'card' && (
              <div className="fp-card-form">
                <div className="fp-card-form__head">
                  <span className="fp-text-sm" style={{ fontWeight: 600 }}>Card details</span>
                  <div className="fp-card-form__brands">
                    <span className="fp-card-brand">VISA</span>
                    <span className="fp-card-brand">MC</span>
                    <span className="fp-card-brand">AMEX</span>
                  </div>
                </div>
                <div className="fp-form-group">
                  <label className="fp-form-label" htmlFor="cardNumber">Card Number</label>
                  <input
                    id="cardNumber"
                    className="fp-form-input"
                    inputMode="numeric"
                    placeholder="1234 5678 9012 3456"
                    value={cardData.number}
                    onChange={(e) => setCardData({ ...cardData, number: formatCardNumber(e.target.value) })}
                    required
                  />
                </div>
                <div className="fp-form-row-2">
                  <div className="fp-form-group">
                    <label className="fp-form-label" htmlFor="expiry">Expiry</label>
                    <input
                      id="expiry"
                      className="fp-form-input"
                      inputMode="numeric"
                      placeholder="MM/YY"
                      value={cardData.expiry}
                      onChange={(e) => setCardData({ ...cardData, expiry: formatExpiry(e.target.value) })}
                      required
                    />
                  </div>
                  <div className="fp-form-group">
                    <label className="fp-form-label" htmlFor="cvv">CVV</label>
                    <input
                      id="cvv"
                      className="fp-form-input"
                      inputMode="numeric"
                      placeholder="123"
                      maxLength={4}
                      value={cardData.cvv}
                      onChange={(e) => setCardData({ ...cardData, cvv: e.target.value.replace(/\D/g, '').slice(0, 4) })}
                      required
                    />
                  </div>
                </div>
                <div className="fp-form-group" style={{ marginBottom: 0 }}>
                  <label className="fp-form-label" htmlFor="cardName">Name on Card</label>
                  <input
                    id="cardName"
                    className="fp-form-input"
                    placeholder="As shown on card"
                    value={cardData.name}
                    onChange={(e) => setCardData({ ...cardData, name: e.target.value })}
                    required
                  />
                </div>
              </div>
            )}

            {paymentMethod === 'paypal' && (
              <div className="fp-demo-notice">
                <Wallet size={16} style={{ flexShrink: 0, marginTop: 2 }} />
                <span>You will be redirected to PayPal to complete payment securely.</span>
              </div>
            )}

            {paymentMethod === 'wallet' && (
              <div className="fp-demo-notice">
                <Smartphone size={16} style={{ flexShrink: 0, marginTop: 2 }} />
                <span>Confirm payment using your device&apos;s digital wallet (Apple Pay / Google Pay).</span>
              </div>
            )}
          </div>

          {error && <div className="fp-form-error">{error}</div>}

          <div className="fp-demo-notice">
            <ShieldCheck size={16} style={{ flexShrink: 0, marginTop: 2, color: 'var(--fp-green)' }} />
            <span>Your payment will be processed securely. Tickets and confirmation will be emailed immediately after payment.</span>
          </div>

          <button type="submit" className="fp-btn fp-btn--primary" style={{ width: '100%' }}>
            Pay ${Number(totalAmount).toFixed(2)} & Confirm Booking
          </button>
        </form>
      </div>
    </div>
  );
};

export default BookingConfirmation;
