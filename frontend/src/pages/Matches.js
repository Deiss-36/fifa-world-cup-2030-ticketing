import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { Search, Calendar, Clock, MapPin } from 'lucide-react';
import { getFlagUrl, getStageLabel, getMatchStatus } from '../utils/sportsUtils';

const Matches = () => {
  const [matches, setMatches] = useState([]);
  const [search, setSearch] = useState('');
  const [stage, setStage] = useState('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get('/api/matches')
      .then((res) => setMatches(res.data.matches || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const filtered = matches.filter((m) => {
    const q = search.toLowerCase();
    const stageOk = stage === 'all' || m.stage === stage;
    const textOk =
      m.team_a.toLowerCase().includes(q) ||
      m.team_b.toLowerCase().includes(q) ||
      m.stadium_name?.toLowerCase().includes(q);
    return stageOk && textOk;
  });

  return (
    <>
      <div className="fp-page-banner">
        <div className="fp-page-banner__inner">
          <h1>Match Centre</h1>
          <p>Browse all FIFA World Cup 2030™ fixtures and secure your seats.</p>
        </div>
      </div>

      <div className="fp-filters-bar">
        <div className="fp-filters-inner">
          <div className="fp-search-wrap">
            <Search />
            <input
              className="fp-search-input"
              placeholder="Search teams, stadiums, cities…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <select className="fp-select" value={stage} onChange={(e) => setStage(e.target.value)}>
            <option value="all">All Stages</option>
            <option value="group_stage">Group Stage</option>
            <option value="round_of_16">Round of 16</option>
            <option value="quarter_finals">Quarter Finals</option>
            <option value="semi_finals">Semi Finals</option>
            <option value="final">Final</option>
          </select>
        </div>
      </div>

      <div className="fp-container fp-matches-list">
        {loading ? (
          <div className="fp-loading"><div className="fp-spinner" /></div>
        ) : filtered.length === 0 ? (
          <div className="fp-card fp-card-pad" style={{ textAlign: 'center', color: 'var(--fp-muted)' }}>
            No matches match your search criteria.
          </div>
        ) : (
          filtered.map((match) => {
            const status = getMatchStatus(match.match_date, match.match_time);
            return (
              <article key={match.id} className="fp-match-row">
                <div className="fp-match-row__inner">
                  <div className="fp-match-row__teams">
                    <div className="fp-match-row__team">
                      <div className="fp-match-row__flag">
                        <img src={getFlagUrl(match.team_a)} alt={match.team_a} />
                      </div>
                      <span className="fp-match-row__name">{match.team_a}</span>
                    </div>
                    <span className="fp-match-row__vs">VS</span>
                    <div className="fp-match-row__team">
                      <div className="fp-match-row__flag">
                        <img src={getFlagUrl(match.team_b)} alt={match.team_b} />
                      </div>
                      <span className="fp-match-row__name">{match.team_b}</span>
                    </div>
                  </div>

                  <div className="fp-match-row__details">
                    <span><Calendar size={14} /> {new Date(match.match_date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}</span>
                    <span><Clock size={14} /> {match.match_time?.substring(0, 5)}</span>
                    <span><MapPin size={14} /> {match.stadium_name}</span>
                  </div>

                  <div className="fp-match-row__actions">
                    {status === 'live_soon' && <span className="fp-badge fp-badge--live">Starting Soon</span>}
                    <span className="fp-badge fp-badge--stage">{getStageLabel(match.stage)}</span>
                    <Link to={`/match/${match.id}/seats`} className="fp-btn fp-btn--primary fp-btn--sm">
                      Book Ticket
                    </Link>
                  </div>
                </div>
              </article>
            );
          })
        )}
      </div>
    </>
  );
};

export default Matches;
