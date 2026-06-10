import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { Search, X, ChevronDown, Trophy, ArrowRight } from 'lucide-react';
import { getFlagUrl } from '../utils/sportsUtils';
import '../styles/TeamSelection.css';

const TeamSelection = ({ onTeamSelect, selectedTeam }) => {
  const [teams, setTeams] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [filteredTeams, setFilteredTeams] = useState([]);
  const [loading, setLoading] = useState(true);
  const dropdownRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    fetchTeams();
  }, []);

  const fetchTeams = async () => {
    try {
      const response = await axios.get('/api/teams');
      setTeams(response.data.teams || []);
      setFilteredTeams(response.data.teams || []);
    } catch (error) {
      console.error('Error fetching teams:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (searchQuery.trim() === '') {
      setFilteredTeams(teams);
    } else {
      const query = searchQuery.toLowerCase();
      const filtered = teams.filter(
        (team) =>
          team.team_name.toLowerCase().includes(query) ||
          team.team_code.toLowerCase().includes(query) ||
          team.country.toLowerCase().includes(query)
      );
      setFilteredTeams(filtered);
    }
  }, [searchQuery, teams]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelectTeam = (team) => {
    onTeamSelect(team);
    setIsOpen(false);
    setSearchQuery('');
  };

  const handleClearSelection = () => {
    onTeamSelect(null);
    setSearchQuery('');
  };

  return (
    <div className="team-page">
      <div className="team-page__hero">
        <div className="team-card">
          <div className="team-card__header">
            <span className="team-card__tag">
              <Trophy className="team-card__tag-icon" /> Tournament Participant Selector
            </span>
            <div>
              <h1 className="team-card__headline">Select National Team</h1>
              <p className="team-card__subheadline">
                Choose your favorite national squad to view match fixtures, venue locations, and secure tickets.
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="team-page__grid">
        {/* Search and Dropdown Section */}
        <section className="team-card card">
          <div className="form-group">
            <label className="form-label">Find Squads</label>

            <div ref={dropdownRef} className="team-page__search">
              <Search className="team-page__search-icon" />
              <input
                ref={inputRef}
                type="text"
                placeholder="Search by team name, code or country..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onFocus={() => setIsOpen(true)}
                className="input-field"
              />
            </div>

            {/* Dropdown Menu */}
            {isOpen && (
              <div className="team-page__dropdown">
                {loading ? (
                  <div className="team-page__loader">
                    <div className="team-page__spinner" />
                  </div>
                ) : filteredTeams.length === 0 ? (
                  <div className="team-page__empty-state">
                    No matching teams found.
                  </div>
                ) : (
                  <div className="team-list">
                    {filteredTeams.map((team) => (
                      <button
                        key={team.id}
                        type="button"
                        onClick={() => handleSelectTeam(team)}
                        className="team-list-item"
                      >
                        <div className="team-list-item__details">
                          <div className="team-list-item__flag">
                            <img
                              src={getFlagUrl(team.team_name)}
                              alt={team.country}
                              className="team-list-item__flag-img"
                            />
                          </div>
                          <div>
                            <p className="team-list-item__name">
                              {team.team_name}
                            </p>
                            <p className="team-list-item__meta">
                              {team.country} • {team.team_code}
                            </p>
                          </div>
                        </div>
                        <span className="team-list-item__badge">
                          {team.team_code}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Teams Count */}
          <div className="team-page__status">
            <span>Status</span>
            <span>{filteredTeams.length} of {teams.length} Squads Available</span>
          </div>
        </section>

        {/* Team Preview Section */}
        <section className="team-card card team-card--preview">
          {selectedTeam ? (
            <div className="team-card__preview-panel">
              <div className="team-card__header team-card__header--spaced">
                <div>
                  <span className="team-card__tag team-card__tag--success">Selected squad details</span>
                  <p className="team-card__headline team-card__headline--small">{selectedTeam.team_name}</p>
                </div>
                <button
                  onClick={handleClearSelection}
                  type="button"
                  className="btn btn-secondary team-card__close"
                >
                  <X className="team-card__close-icon" />
                </button>
              </div>

              <div className="team-card__preview">
                <div className="team-stat-item">
                  <div className="team-stat-flag">
                    <img
                      src={getFlagUrl(selectedTeam.team_name)}
                      alt={selectedTeam.country}
                    />
                  </div>
                  <p className="team-caption">National Flag</p>
                </div>

                <div className="team-stat-item">
                  <p className="team-stat-value">{selectedTeam.team_code}</p>
                  <p className="team-caption">FIFA Code</p>
                </div>
              </div>

              <div className="team-card__details">
                <div className="team-card__detail-row">
                  <span>Official Name</span>
                  <strong>{selectedTeam.team_name}</strong>
                </div>
                <div className="team-card__detail-row">
                  <span>Federation Country</span>
                  <strong>{selectedTeam.country}</strong>
                </div>
              </div>

              <button type="button" className="btn btn-primary team-card__button">
                <span>Explore Squad Matches</span>
                <ArrowRight className="team-card__button-icon" />
              </button>
            </div>
          ) : (
            <div className="team-card team-card--empty">
              <div className="team-card__empty-icon">
                <ChevronDown className="team-card__empty-icon-svg" />
              </div>
              <p className="team-card__empty-title">No Squad Selected</p>
              <p className="team-card__empty-text">Search and choose a participant team from the dropdown to review squad info and matchday tickets.</p>
            </div>
          )}
        </section>
      </div>

      {/* Popular Teams Quick Select */}
      <section className="team-card card team-card--popular">
        <h3 className="section-title section-title--small">Popular Squads</h3>
        <div className="team-quick-grid">
          {teams.slice(0, 10).map((team) => (
            <button
              key={team.id}
              type="button"
              onClick={() => handleSelectTeam(team)}
              className="team-quick-card"
            >
              <div className="team-quick-card__flag">
                <img
                  src={getFlagUrl(team.team_name)}
                  alt={team.country}
                  className="team-quick-card__flag-img"
                />
              </div>

              <div className="team-quick-card__meta">
                <p className="team-quick-card__name">{team.team_name}</p>
                <p className="team-quick-card__code">{team.team_code}</p>
              </div>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
};

export default TeamSelection;
