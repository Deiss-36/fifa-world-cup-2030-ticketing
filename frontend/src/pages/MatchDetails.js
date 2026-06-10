import React, { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import axios from 'axios';
import { Calendar, Clock, MapPin, Ticket } from 'lucide-react';
import { getFlagUrl, getStageLabel, getStadiumImage } from '../utils/sportsUtils';

const MatchDetails = () => {
  const { id } = useParams();
  const [match, setMatch] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get(`/api/matches/${id}`)
      .then((res) => setMatch(res.data.match))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="fp-loading"><div className="fp-spinner" /></div>;

  if (!match) {
    return (
      <div className="fp-container" style={{ padding: '48px', textAlign: 'center' }}>
        <p>Match not found</p>
        <Link to="/matches" className="fp-btn fp-btn--primary" style={{ marginTop: '16px' }}>Back to Matches</Link>
      </div>
    );
  }

  return (
    <>
      <div className="fp-page-banner" style={{ position: 'relative', overflow: 'hidden' }}>
        <img src={getStadiumImage(match.stadium_name)} alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: 0.25 }} />
        <div className="fp-page-banner__inner" style={{ position: 'relative' }}>
          <span className="fp-badge fp-badge--gold" style={{ marginBottom: '12px' }}>{getStageLabel(match.stage)}</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
            <img src={getFlagUrl(match.team_a)} alt="" style={{ width: 48, height: 36, borderRadius: 3 }} />
            <h1>{match.team_a} vs {match.team_b}</h1>
            <img src={getFlagUrl(match.team_b)} alt="" style={{ width: 48, height: 36, borderRadius: 3 }} />
          </div>
          <p style={{ marginTop: '8px' }}>
            <MapPin size={14} style={{ display: 'inline' }} /> {match.stadium_name}, {match.city}
          </p>
        </div>
      </div>
      <div className="fp-container" style={{ padding: '32px 24px' }}>
        <div className="fp-card fp-card-pad" style={{ maxWidth: 640 }}>
          <h3 style={{ fontWeight: 700, marginBottom: '16px' }}>Match Information</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '14px' }}>
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
              <Calendar size={16} color="var(--fp-muted)" />
              {new Date(match.match_date).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
            </div>
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
              <Clock size={16} color="var(--fp-muted)" />
              Kickoff {match.match_time?.substring(0, 5)}
            </div>
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
              <MapPin size={16} color="var(--fp-muted)" />
              {match.stadium_name}
            </div>
          </div>
          {match.pricing && (
            <div style={{ marginTop: '20px', paddingTop: '20px', borderTop: '1px solid var(--fp-border)' }}>
              <div className="fp-eyebrow" style={{ marginBottom: '8px' }}>Ticket Pricing</div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px' }}>
                {Object.entries(match.pricing).map(([cat, price]) => (
                  <div key={cat} style={{ background: 'var(--fp-surface-alt)', padding: '12px', borderRadius: '8px', textAlign: 'center' }}>
                    <div style={{ fontSize: '11px', color: 'var(--fp-muted)', textTransform: 'uppercase', fontWeight: 600 }}>{cat}</div>
                    <div style={{ fontWeight: 800, fontSize: '18px', color: 'var(--fp-green)' }}>${price}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
          <Link to={`/match/${match.id}/seats`} className="fp-btn fp-btn--primary" style={{ marginTop: '24px', width: '100%' }}>
            <Ticket size={16} /> Select Seats & Book
          </Link>
        </div>
      </div>
    </>
  );
};

export default MatchDetails;
