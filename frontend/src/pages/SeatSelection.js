import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import {
  Check, Accessibility, MapPin, X, Info, Calendar, Clock,
  ChevronRight, Ticket, ChevronLeft
} from 'lucide-react';
import { getFlagUrl, getStageLabel } from '../utils/sportsUtils';
import StadiumMap from '../components/booking/StadiumMap';

const SERVICE_FEE = 10;

const SeatSelection = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [loadingRows, setLoadingRows] = useState(false);
  const [loadingSeats, setLoadingSeats] = useState(false);
  const [match, setMatch] = useState(null);
  const [sections, setSections] = useState([]);
  const [rows, setRows] = useState([]);
  const [seats, setSeats] = useState([]);
  const [selectedSection, setSelectedSection] = useState(null);
  const [selectedRow, setSelectedRow] = useState(null);
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [step, setStep] = useState(1);
  const [hoveredSection, setHoveredSection] = useState(null);

  useEffect(() => {
    const init = async () => {
      try {
        const [matchRes, secRes] = await Promise.all([
          axios.get(`/api/matches/${id}`),
          axios.get(`/api/seats/match/${id}/sections`),
        ]);
        setMatch(matchRes.data.match);
        setSections(secRes.data.sections || []);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    init();
  }, [id]);

  const handleSelectSection = async (section) => {
    setSelectedSection(section);
    setSelectedRow(null);
    setSelectedSeats([]);
    setRows([]);
    setSeats([]);
    setLoadingRows(true);
    setStep(2);
    try {
      const res = await axios.get(`/api/seats/match/${id}/section/${section.section_id}/rows`);
      setRows(res.data.rows || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingRows(false);
    }
  };

  const handleSelectRow = async (row) => {
    if (!selectedSection) return;
    setSelectedRow(row);
    setSelectedSeats([]);
    setStep(3);
    setLoadingSeats(true);
    try {
      const res = await axios.get(
        `/api/seats/match/${id}/section/${selectedSection.section_id}/row/${row.row_number}`,
        { params: { blockName: row.block_name } }
      );
      setSeats(res.data.seats || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingSeats(false);
    }
  };

  const toggleSeat = (seat) => {
    if (selectedSeats.some((s) => s.id === seat.id)) {
      setSelectedSeats(selectedSeats.filter((s) => s.id !== seat.id));
    } else {
      setSelectedSeats([...selectedSeats, seat]);
    }
  };

  const subtotal = selectedSeats.reduce((t, s) => t + parseFloat(s.price || 0), 0);
  const fees = selectedSeats.length * SERVICE_FEE;
  const total = subtotal + fees;

  const handleBooking = () => {
    if (!selectedSeats.length) return;
    navigate(`/booking/${id}`, {
      state: { matchId: id, seatIds: selectedSeats.map((s) => s.id), selectedSeats, totalAmount: total },
    });
  };

  const renderStandBtn = (content, onClick, options = {}) => {
    const { selected, disabled, key } = options;
    return (
      <button
        key={key}
        type="button"
        disabled={disabled}
        className={`fp-stand-btn ${selected ? 'is-selected' : ''}`}
        onClick={onClick}
        onMouseEnter={options.onMouseEnter}
        onMouseLeave={options.onMouseLeave}
      >
        {content}
      </button>
    );
  };

  if (loading) {
    return <div className="fp-loading"><div className="fp-spinner" /></div>;
  }

  if (!match) {
    return (
      <div className="fp-container" style={{ padding: '48px 24px', textAlign: 'center' }}>
        <Info size={48} color="var(--fp-red)" style={{ margin: '0 auto 16px' }} />
        <h2 className="fp-h3">Match not found</h2>
        <Link to="/matches" className="fp-btn fp-btn--primary" style={{ marginTop: '16px' }}>Back to Matches</Link>
      </div>
    );
  }

  return (
    <>
      <div className="fp-booking-banner">
        <div className="fp-booking-banner__inner">
          <button
            type="button"
            className="fp-btn fp-btn--outline fp-btn--icon fp-btn--sm fp-booking-banner__back"
            onClick={() => navigate(-1)}
            aria-label="Go back"
          >
            <ChevronLeft size={18} />
          </button>
          <div className="fp-booking-banner__match">
            <img src={getFlagUrl(match.team_a)} alt="" className="fp-booking-banner__flag" />
            <h1>{match.team_a} vs {match.team_b}</h1>
            <img src={getFlagUrl(match.team_b)} alt="" className="fp-booking-banner__flag" />
          </div>
          <span className="fp-badge fp-badge--gold">{getStageLabel(match.stage)}</span>
        </div>
      </div>

      <div className="fp-booking-layout">
        <div className="fp-booking-main">
          <div className="fp-booking-stepper">
            {[
              { n: 1, label: 'Select Stand' },
              { n: 2, label: 'Select Row' },
              { n: 3, label: 'Select Seat' },
            ].map((s) => (
              <div key={s.n} className={`fp-booking-step ${step === s.n ? 'is-active' : ''} ${step > s.n ? 'is-done' : ''}`}>
                <div className="fp-booking-step__num">{step > s.n ? <Check size={14} /> : s.n}</div>
                <span className="fp-booking-step__label">{s.label}</span>
              </div>
            ))}
          </div>

          <div className="fp-booking-workspace">
            {step === 1 && (
              <>
                <div className="fp-booking-workspace__head">
                  <h3>Choose your stand</h3>
                </div>
                <div className="fp-stand-grid">
                  <div className="fp-stadium-map-wrap">
                    <div className="fp-eyebrow fp-eyebrow--green">Interactive Stadium Map</div>
                    <StadiumMap
                      activeSection={selectedSection?.section_name}
                      onSelectSection={handleSelectSection}
                      hoveredSection={hoveredSection}
                      onHoverSection={setHoveredSection}
                      availableSections={sections}
                    />
                  </div>
                  <div className="fp-stand-list">
                    {sections.map((sec) =>
                      renderStandBtn(
                        <>
                          <div className="fp-stand-btn__info">
                            <div className="fp-stand-btn__name">
                              {sec.section_name}
                              {sec.has_accessible === 1 && <Accessibility size={14} color="var(--fp-green)" />}
                              {sec.is_vip ? <span className="fp-badge fp-badge--gold">VIP</span> : null}
                            </div>
                            <div className="fp-stand-btn__meta">
                              {sec.is_vip ? 'VIP Premium' : 'Standard'} · {sec.available_seats} seats left
                            </div>
                          </div>
                          <span className="fp-stand-btn__price">From ${parseFloat(sec.min_price).toFixed(0)}</span>
                        </>,
                        () => handleSelectSection(sec),
                        {
                          key: sec.section_id,
                          selected: selectedSection?.section_id === sec.section_id,
                          onMouseEnter: () => setHoveredSection(sec.section_name),
                          onMouseLeave: () => setHoveredSection(null),
                        }
                      )
                    )}
                  </div>
                </div>
              </>
            )}

            {step === 2 && (
              <>
                <div className="fp-booking-workspace__head">
                  <h3>Row in {selectedSection?.section_name}</h3>
                  <button
                    type="button"
                    className="fp-btn fp-btn--outline fp-btn--sm"
                    onClick={() => { setStep(1); setSelectedSection(null); setRows([]); }}
                  >
                    <ChevronLeft size={16} /> Stands
                  </button>
                </div>
                {loadingRows ? (
                  <div className="fp-loading" style={{ minHeight: 200 }}><div className="fp-spinner" /></div>
                ) : rows.length === 0 ? (
                  <div className="fp-empty-state">
                    <p>No rows available in this stand.</p>
                  </div>
                ) : (
                  <div className="fp-row-grid">
                    {rows.map((r) =>
                      renderStandBtn(
                        <>
                          <div className="fp-stand-btn__info">
                            <div className="fp-stand-btn__meta">{r.block_name}</div>
                            <div className="fp-stand-btn__name">Row {r.row_number}</div>
                            <div className="fp-stand-btn__meta">{r.available_seats}/{r.total_seats} seats</div>
                          </div>
                          <span className="fp-stand-btn__price">${parseFloat(r.min_price).toFixed(0)}</span>
                        </>,
                        () => handleSelectRow(r),
                        { key: `${r.block_name}-${r.row_number}`, disabled: r.available_seats === 0 }
                      )
                    )}
                  </div>
                )}
              </>
            )}

            {step === 3 && (
              <>
                <div className="fp-booking-workspace__head">
                  <h3>
                    {selectedSection?.section_name} · {selectedRow?.block_name} · Row {selectedRow?.row_number}
                  </h3>
                  <button
                    type="button"
                    className="fp-btn fp-btn--outline fp-btn--sm"
                    onClick={() => { setStep(2); setSelectedRow(null); setSeats([]); }}
                  >
                    <ChevronLeft size={16} /> Rows
                  </button>
                </div>
                {loadingSeats ? (
                  <div className="fp-loading" style={{ minHeight: 200 }}><div className="fp-spinner" /></div>
                ) : (
                  <div className="fp-seat-grid-wrap">
                    <div className="fp-seat-grid-wrap__label">Pitch direction</div>
                    <div className="fp-seats-row">
                      {seats.map((seat) => {
                        const isSel = selectedSeats.some((s) => s.id === seat.id);
                        const avail = seat.status === 'available';
                        return (
                          <button
                            key={seat.id}
                            type="button"
                            disabled={!avail}
                            className={`fp-seat-btn ${isSel ? 'is-selected' : ''}`}
                            onClick={() => toggleSeat(seat)}
                            aria-label={`Seat ${seat.seat_number}`}
                          >
                            {seat.seat_number}
                          </button>
                        );
                      })}
                    </div>
                    <div className="fp-seat-legend">
                      <span className="fp-seat-legend__item">
                        <span className="fp-seat-legend__dot" /> Available
                      </span>
                      <span className="fp-seat-legend__item">
                        <span className="fp-seat-legend__dot fp-seat-legend__dot--selected" /> Selected
                      </span>
                      <span className="fp-seat-legend__item">
                        <span className="fp-seat-legend__dot fp-seat-legend__dot--reserved" /> Reserved
                      </span>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>

        <aside className="fp-booking-summary">
          <div className="fp-booking-summary__head">
            <Ticket size={18} /> Booking Summary
          </div>
          <div className="fp-booking-summary__body">
            <div className="fp-booking-summary__meta">
              <div className="fp-booking-summary__meta-row">
                <MapPin size={14} />
                <span>{match.stadium_name}, {match.city}</span>
              </div>
              <div className="fp-booking-summary__meta-row">
                <Calendar size={14} />
                <span>
                  {new Date(match.match_date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
                </span>
                <Clock size={14} />
                <span>{match.match_time?.substring(0, 5)}</span>
              </div>
            </div>

            <div className="fp-booking-summary__seats">
              <div className="fp-booking-summary__seats-label">Selected ({selectedSeats.length})</div>
              {selectedSeats.length === 0 ? (
                <div className="fp-booking-summary__empty">No seats selected yet</div>
              ) : (
                <div className="fp-booking-summary__seat-list">
                  {selectedSeats.map((seat) => (
                    <div key={seat.id} className="fp-booking-summary__seat-item">
                      <span>Seat {seat.seat_number} · {seat.category_name}</span>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <strong>${parseFloat(seat.price).toFixed(0)}</strong>
                        <button
                          type="button"
                          className="fp-booking-summary__seat-remove"
                          onClick={() => toggleSeat(seat)}
                          aria-label={`Remove seat ${seat.seat_number}`}
                        >
                          <X size={14} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="fp-booking-summary__totals">
              <div className="fp-booking-summary__totals-row">
                <span>Tickets</span>
                <span>${subtotal.toFixed(2)}</span>
              </div>
              <div className="fp-booking-summary__totals-row fp-booking-summary__totals-row--muted">
                <span>Service fee</span>
                <span>${fees.toFixed(2)}</span>
              </div>
              <div className="fp-booking-summary__total">
                <span>Total</span>
                <span>${total.toFixed(2)}</span>
              </div>
            </div>

            <button
              type="button"
              className="fp-btn fp-btn--primary fp-booking-summary__cta"
              disabled={!selectedSeats.length}
              onClick={handleBooking}
            >
              Confirm & Book <ChevronRight size={16} />
            </button>
          </div>
        </aside>
      </div>
    </>
  );
};

export default SeatSelection;
