import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import {
  Calendar, Clock, MapPin, ChevronRight, ArrowRight,
  Trophy, Users, Activity
} from 'lucide-react';
import {
  getFlagUrl, getStageLabel, STADIUM_HERO, STADIUM_IMAGES, getStadiumImage
} from '../utils/sportsUtils';

const FEATURED_STADIUMS = [
  { name: 'Grand Stade Hassan II', city: 'Casablanca', country: 'Morocco', capacity: '115,000', img: STADIUM_IMAGES.casablanca },
  { name: 'Santiago Bernabéu', city: 'Madrid', country: 'Spain', capacity: '85,000', img: STADIUM_IMAGES.bernabeu },
  { name: 'Estádio da Luz', city: 'Lisbon', country: 'Portugal', capacity: '65,000', img: STADIUM_IMAGES.lisbon },
];

const Dashboard = () => {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [countdown, setCountdown] = useState({ days: '00', hours: '00', minutes: '00', seconds: '00' });

  const tournamentStart = new Date('2030-06-08T00:00:00Z');

  useEffect(() => {
    axios.get('/api/matches')
      .then((res) => setMatches(res.data.matches || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    const tick = () => {
      const diff = tournamentStart - new Date();
      if (diff <= 0) return;
      setCountdown({
        days: String(Math.floor(diff / 86400000)).padStart(2, '0'),
        hours: String(Math.floor((diff / 3600000) % 24)).padStart(2, '0'),
        minutes: String(Math.floor((diff / 60000) % 60)).padStart(2, '0'),
        seconds: String(Math.floor((diff / 1000) % 60)).padStart(2, '0'),
      });
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  if (loading) {
    return (
      <div className="fp-loading">
        <div className="fp-spinner" />
        Loading tournament data…
      </div>
    );
  }

  return (
    <>
      <section className="fp-hero">
        <div className="fp-hero__bg">
          <img src={STADIUM_HERO} alt="World Cup stadium" />
        </div>
        <div className="fp-hero__overlay" />
        <div className="fp-hero__content">
          <div className="fp-hero__badge">
            <span className="fp-hero__badge-dot" />
            Official Ticketing Portal
          </div>
          <h1 className="fp-hero__title">
            FIFA WORLD CUP<br />
            <span className="fp-hero__title-accent">2030™</span>
          </h1>
          <div className="fp-hero__hosts">
            <span>Morocco</span>
            <span className="dot">•</span>
            <span>Spain</span>
            <span className="dot">•</span>
            <span>Portugal</span>
          </div>
          <div className="fp-hero__actions">
            <Link to="/matches" className="fp-btn fp-btn--primary fp-btn--lg">
              Browse Matches <ArrowRight size={18} />
            </Link>
            <Link to="/stadiums" className="fp-btn fp-btn--outline fp-btn--lg" style={{ background: 'rgba(255,255,255,0.12)', borderColor: 'rgba(255,255,255,0.3)', color: '#fff' }}>
              Explore Venues
            </Link>
          </div>
          <div className="fp-hero__countdown">
            {[
              { label: 'Days', value: countdown.days },
              { label: 'Hours', value: countdown.hours },
              { label: 'Minutes', value: countdown.minutes },
              { label: 'Seconds', value: countdown.seconds },
            ].map((c) => (
              <div key={c.label} className="fp-hero__countdown-item">
                <div className="fp-hero__countdown-val">{c.value}</div>
                <div className="fp-hero__countdown-label">{c.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="fp-section fp-section--tight">
        <div className="fp-container">
          <div className="fp-section-head">
            <div>
              <div className="fp-eyebrow fp-eyebrow--green">Featured Fixtures</div>
              <h2>Key Matches</h2>
            </div>
            <Link to="/matches">View all matches <ChevronRight size={16} /></Link>
          </div>
          <div className="fp-matches-grid">
            {matches.slice(0, 4).map((match) => (
              <article key={match.id} className="fp-match-card">
                <div className="fp-match-card__head">
                  <span className="fp-badge fp-badge--stage">{getStageLabel(match.stage)}</span>
                  <div className="fp-match-card__meta">
                    <span><Calendar size={13} /> {new Date(match.match_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
                    <span><Clock size={13} /> {match.match_time?.substring(0, 5)}</span>
                  </div>
                </div>
                <div className="fp-match-card__body">
                  <div className="fp-match-card__teams">
                    <div className="fp-match-card__team">
                      <div className="fp-match-card__flag">
                        <img src={getFlagUrl(match.team_a)} alt={match.team_a} />
                      </div>
                      <span className="fp-match-card__teamname">{match.team_a}</span>
                    </div>
                    <span className="fp-match-card__vs">VS</span>
                    <div className="fp-match-card__team">
                      <div className="fp-match-card__flag">
                        <img src={getFlagUrl(match.team_b)} alt={match.team_b} />
                      </div>
                      <span className="fp-match-card__teamname">{match.team_b}</span>
                    </div>
                  </div>
                </div>
                <div className="fp-match-card__foot">
                  <div className="fp-match-card__venue">
                    <MapPin size={13} />
                    <span>{match.stadium_name}</span>
                  </div>
                  <Link to={`/match/${match.id}/seats`} className="fp-btn fp-btn--primary fp-btn--sm">
                    Book Tickets
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="fp-section" style={{ background: 'var(--fp-surface)' }}>
        <div className="fp-container">
          <div className="fp-section-head" style={{ justifyContent: 'center', textAlign: 'center' }}>
            <div>
              <div className="fp-eyebrow">Host Venues</div>
              <h2>World-Class Stadiums</h2>
            </div>
          </div>
          <div className="fp-stadiums-grid">
            {FEATURED_STADIUMS.map((stadium) => (
              <article key={stadium.name} className="fp-stadium-card">
                <div className="fp-stadium-card__img">
                  <img src={stadium.img} alt={stadium.name} />
                  <div className="fp-stadium-card__overlay" />
                  <div className="fp-stadium-card__info">
                    <div className="fp-stadium-card__city">
                      <MapPin size={12} /> {stadium.city}, {stadium.country}
                    </div>
                    <div className="fp-stadium-card__name">{stadium.name}</div>
                  </div>
                </div>
                <div className="fp-stadium-card__foot">
                  <div>
                    <div className="fp-stadium-card__cap-label">Capacity</div>
                    <div className="fp-stadium-card__cap-val">{stadium.capacity}</div>
                  </div>
                  <Link to="/stadiums" className="fp-btn fp-btn--outline fp-btn--sm">
                    Details
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="fp-section fp-section--tight">
        <div className="fp-container">
          <div className="fp-stats-row">
            {[
              { icon: Trophy, val: '48', lbl: 'Nations', cls: 'fp-stat-box__icon--gold' },
              { icon: Activity, val: '104', lbl: 'Matches', cls: 'fp-stat-box__icon--green' },
              { icon: MapPin, val: '15', lbl: 'Stadiums', cls: 'fp-stat-box__icon--red' },
              { icon: Users, val: '3.5M+', lbl: 'Tickets Available', cls: 'fp-stat-box__icon--blue' },
            ].map((s) => (
              <div key={s.lbl} className="fp-stat-box">
                <div className={`fp-stat-box__icon ${s.cls}`}>
                  <s.icon size={24} />
                </div>
                <div>
                  <div className="fp-stat-box__val">{s.val}</div>
                  <div className="fp-stat-box__lbl">{s.lbl}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
};

export default Dashboard;
