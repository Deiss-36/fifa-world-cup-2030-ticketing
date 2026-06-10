import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Plus, Edit, Trash2, Calendar, MapPin, Search, Filter } from 'lucide-react';
import AdminPageHeader from '../../components/admin/AdminPageHeader';

const MatchManagement = () => {
  const [matches, setMatches] = useState([]);
  const [stadiums, setStadiums] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingMatch, setEditingMatch] = useState(null);
  const [formData, setFormData] = useState({
    team_a: '',
    team_b: '',
    stadium_id: '',
    match_date: '',
    match_time: '',
    stage: 'group_stage'
  });
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  const stages = [
    { value: 'group_stage', label: 'Group Stage' },
    { value: 'round_of_16', label: 'Round of 16' },
    { value: 'quarter_finals', label: 'Quarter Finals' },
    { value: 'semi_finals', label: 'Semi Finals' },
    { value: 'final', label: 'Final' }
  ];

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [matchesRes, stadiumsRes] = await Promise.all([
        axios.get('/api/matches'),
        axios.get('/api/stadiums')
      ]);
      setMatches(matchesRes.data.matches);
      setStadiums(stadiumsRes.data.stadiums);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingMatch) {
        await axios.put(`/api/matches/${editingMatch.id}`, formData);
      } else {
        await axios.post('/api/matches', formData);
      }
      setShowModal(false);
      setEditingMatch(null);
      resetForm();
      fetchData();
    } catch (error) {
      console.error('Error saving match:', error);
      alert('Failed to save match');
    }
  };

  const handleEdit = (match) => {
    setEditingMatch(match);
    setFormData({
      team_a: match.team_a,
      team_b: match.team_b,
      stadium_id: match.stadium_id,
      match_date: match.match_date.split('T')[0],
      match_time: match.match_time,
      stage: match.stage
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this match?')) return;

    try {
      await axios.delete(`/api/matches/${id}`);
      fetchData();
    } catch (error) {
      console.error('Error deleting match:', error);
      alert('Failed to delete match');
    }
  };

  const resetForm = () => {
    setFormData({
      team_a: '',
      team_b: '',
      stadium_id: '',
      match_date: '',
      match_time: '',
      stage: 'group_stage'
    });
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingMatch(null);
    resetForm();
  };

  const getStadiumName = (id) => {
    const stadium = stadiums.find(s => s.id === id);
    return stadium ? stadium.name : 'Unknown';
  };

  const filteredMatches = matches.filter((match) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return [match.team_a, match.team_b, getStadiumName(match.stadium_id), match.stage]
      .filter(Boolean)
      .join(' ')
      .toLowerCase()
      .includes(q);
  });

  if (loading) {
    return <div className="fp-loading"><div className="fp-spinner" /></div>;
  }

  return (
    <>
      <AdminPageHeader
        title="Match Management"
        subtitle="Schedule and manage tournament matches"
        actions={
          <button
            type="button"
            onClick={() => setShowModal(true)}
            className="fp-btn fp-btn--primary fp-btn--sm"
          >
            <Plus size={16} /> Add Match
          </button>
        }
      />

      <div className="fp-admin-card">
        <div className="fp-admin-card__toolbar">
          <div className="fp-search-wrap">
            <Search size={16} />
            <input
              type="text"
              placeholder="Search matches by team..."
              className="fp-search-input"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <button type="button" className="fp-btn fp-btn--outline fp-btn--icon fp-btn--sm" aria-label="Filter">
            <Filter size={16} />
          </button>
        </div>

        <div className="fp-admin-table-wrap">
          <table className="fp-admin-table">
            <thead>
              <tr>
                <th>Match</th>
                <th>Date & Time</th>
                <th>Stadium</th>
                <th>Stage</th>
                <th className="fp-admin-table__actions">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredMatches.map((match) => (
                <tr key={match.id}>
                  <td>
                    <div className="fp-admin-table__cell-main">
                      <div className="fp-icon-box">
                        <Calendar size={16} />
                      </div>
                      <span className="fp-admin-table__cell-title">{match.team_a} vs {match.team_b}</span>
                    </div>
                  </td>
                  <td className="fp-admin-table__cell-muted">
                    {new Date(match.match_date).toLocaleDateString()} {match.match_time.substring(0, 5)}
                  </td>
                  <td className="fp-admin-table__cell-muted">
                    <div className="fp-admin-table__cell-main">
                      <MapPin size={16} />
                      {getStadiumName(match.stadium_id)}
                    </div>
                  </td>
                  <td>
                    <span className="fp-badge fp-badge--muted">
                      {match.stage.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="fp-admin-table__actions">
                    <div className="fp-admin-table__actions-group">
                      <button
                        type="button"
                        onClick={() => handleEdit(match)}
                        className="fp-btn fp-btn--outline fp-btn--icon fp-btn--sm"
                        aria-label="Edit match"
                      >
                        <Edit size={16} />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(match.id)}
                        className="fp-btn fp-btn--icon fp-btn--sm fp-btn--red-outline"
                        aria-label="Delete match"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredMatches.length === 0 && (
          <div className="fp-empty-state">
            <Calendar size={48} />
            <p>{searchQuery ? 'No matches match your search' : 'No matches found'}</p>
          </div>
        )}
      </div>

      {showModal && (
        <div className="fp-modal-overlay" onClick={handleCloseModal}>
          <div className="fp-modal fp-modal--lg" onClick={(e) => e.stopPropagation()}>
            <h2 className="fp-modal__title">
              {editingMatch ? 'Edit Match' : 'Add Match'}
            </h2>

            <form onSubmit={handleSubmit}>
              <div className="fp-admin-grid-2">
                <div className="fp-form-group">
                  <label className="fp-form-label" htmlFor="match-team-a">Team A</label>
                  <input
                    id="match-team-a"
                    type="text"
                    value={formData.team_a}
                    onChange={(e) => setFormData({ ...formData, team_a: e.target.value })}
                    className="fp-form-input"
                    required
                  />
                </div>
                <div className="fp-form-group">
                  <label className="fp-form-label" htmlFor="match-team-b">Team B</label>
                  <input
                    id="match-team-b"
                    type="text"
                    value={formData.team_b}
                    onChange={(e) => setFormData({ ...formData, team_b: e.target.value })}
                    className="fp-form-input"
                    required
                  />
                </div>
              </div>

              <div className="fp-form-group">
                <label className="fp-form-label" htmlFor="match-stadium">Stadium</label>
                <select
                  id="match-stadium"
                  value={formData.stadium_id}
                  onChange={(e) => setFormData({ ...formData, stadium_id: e.target.value })}
                  className="fp-select"
                  required
                >
                  <option value="">Select a stadium</option>
                  {stadiums.map(s => (
                    <option key={s.id} value={s.id}>{s.name} - {s.city}</option>
                  ))}
                </select>
              </div>

              <div className="fp-admin-grid-2">
                <div className="fp-form-group">
                  <label className="fp-form-label" htmlFor="match-date">Date</label>
                  <input
                    id="match-date"
                    type="date"
                    value={formData.match_date}
                    onChange={(e) => setFormData({ ...formData, match_date: e.target.value })}
                    className="fp-form-input"
                    required
                  />
                </div>
                <div className="fp-form-group">
                  <label className="fp-form-label" htmlFor="match-time">Time</label>
                  <input
                    id="match-time"
                    type="time"
                    value={formData.match_time}
                    onChange={(e) => setFormData({ ...formData, match_time: e.target.value })}
                    className="fp-form-input"
                    required
                  />
                </div>
              </div>

              <div className="fp-form-group">
                <label className="fp-form-label" htmlFor="match-stage">Stage</label>
                <select
                  id="match-stage"
                  value={formData.stage}
                  onChange={(e) => setFormData({ ...formData, stage: e.target.value })}
                  className="fp-select"
                  required
                >
                  {stages.map(s => (
                    <option key={s.value} value={s.value}>{s.label}</option>
                  ))}
                </select>
              </div>

              <div className="fp-modal__actions">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="fp-btn fp-btn--outline"
                >
                  Cancel
                </button>
                <button type="submit" className="fp-btn fp-btn--primary">
                  {editingMatch ? 'Update Match' : 'Add Match'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};

export default MatchManagement;
