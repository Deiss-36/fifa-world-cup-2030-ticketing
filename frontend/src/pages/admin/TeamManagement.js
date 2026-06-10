import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Plus, Edit, Trash2, Search, Users, Filter } from 'lucide-react';
import AdminPageHeader from '../../components/admin/AdminPageHeader';

const groups = ['A','B','C','D','E','F','G','H'];

const TeamManagement = () => {
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingTeam, setEditingTeam] = useState(null);
  const [formData, setFormData] = useState({ name: '', country: '', group_letter: 'A', fifa_ranking: '' });

  useEffect(() => {
    fetchTeams();
  }, []);

  const fetchTeams = async () => {
    try {
      const response = await axios.get('/api/admin/teams');
      setTeams(response.data.teams || []);
    } catch (error) {
      setTeams([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingTeam) {
        await axios.put(`/api/admin/teams/${editingTeam.id}`, formData);
      } else {
        await axios.post('/api/admin/teams', formData);
      }
      setShowModal(false);
      setEditingTeam(null);
      setFormData({ name: '', country: '', group_letter: 'A', fifa_ranking: '' });
      fetchTeams();
    } catch (error) {
      alert('Failed to save team');
    }
  };

  const handleEdit = (team) => {
    setEditingTeam(team);
    setFormData({ name: team.name, country: team.country, group_letter: team.group_letter, fifa_ranking: team.fifa_ranking });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this team?')) return;
    try {
      await axios.delete(`/api/admin/teams/${id}`);
      fetchTeams();
    } catch { alert('Failed to delete team'); }
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingTeam(null);
    setFormData({ name: '', country: '', group_letter: 'A', fifa_ranking: '' });
  };

  const defaultTeams = [
    { id: 1, name: 'Morocco', country: 'MAR', group_letter: 'A', fifa_ranking: 14 },
    { id: 2, name: 'Spain', country: 'ESP', group_letter: 'A', fifa_ranking: 8 },
    { id: 3, name: 'France', country: 'FRA', group_letter: 'B', fifa_ranking: 2 },
    { id: 4, name: 'Brazil', country: 'BRA', group_letter: 'B', fifa_ranking: 5 },
    { id: 5, name: 'Argentina', country: 'ARG', group_letter: 'C', fifa_ranking: 1 },
    { id: 6, name: 'Germany', country: 'GER', group_letter: 'C', fifa_ranking: 16 },
    { id: 7, name: 'Portugal', country: 'POR', group_letter: 'D', fifa_ranking: 6 },
    { id: 8, name: 'England', country: 'ENG', group_letter: 'D', fifa_ranking: 4 },
  ];

  const displayTeams = teams.length > 0 ? teams : defaultTeams;
  const filteredTeams = displayTeams.filter((t) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return [t.name, t.country, t.group_letter].filter(Boolean).join(' ').toLowerCase().includes(q);
  });

  if (loading) {
    return <div className="fp-loading"><div className="fp-spinner" /></div>;
  }

  return (
    <>
      <AdminPageHeader
        title="Teams Management"
        subtitle="Manage World Cup 2030 participating nations"
        actions={
          <button
            type="button"
            onClick={() => setShowModal(true)}
            className="fp-btn fp-btn--primary fp-btn--sm"
          >
            <Plus size={16} /> Add Team
          </button>
        }
      />

      <div className="fp-admin-kpi-grid">
        {groups.map(g => (
          <div key={g} className="fp-admin-kpi">
            <div className="fp-admin-kpi__label">Group {g}</div>
            <div className="fp-admin-kpi__val">{displayTeams.filter(t => t.group_letter === g).length}</div>
            <div className="fp-admin-kpi__sub">teams</div>
          </div>
        ))}
      </div>

      <div className="fp-admin-card">
        <div className="fp-admin-card__toolbar">
          <div className="fp-search-wrap">
            <Search size={16} />
            <input
              type="text"
              placeholder="Search teams..."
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
                <th>Team</th>
                <th>Country Code</th>
                <th>Group</th>
                <th>FIFA Ranking</th>
                <th className="fp-admin-table__actions">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredTeams.map((team) => (
                <tr key={team.id}>
                  <td>
                    <div className="fp-admin-table__cell-main">
                      <div className="fp-icon-box">
                        <Users size={16} />
                      </div>
                      <span className="fp-admin-table__cell-title">{team.name}</span>
                    </div>
                  </td>
                  <td>
                    <span className="fp-badge fp-badge--muted">{team.country}</span>
                  </td>
                  <td>
                    <span className="fp-badge fp-badge--green">{team.group_letter}</span>
                  </td>
                  <td className="fp-admin-table__cell-title">#{team.fifa_ranking}</td>
                  <td className="fp-admin-table__actions">
                    <div className="fp-admin-table__actions-group">
                      <button
                        type="button"
                        onClick={() => handleEdit(team)}
                        className="fp-btn fp-btn--outline fp-btn--icon fp-btn--sm"
                        aria-label="Edit team"
                      >
                        <Edit size={16} />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(team.id)}
                        className="fp-btn fp-btn--icon fp-btn--sm fp-btn--red-outline"
                        aria-label="Delete team"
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

        {filteredTeams.length === 0 && (
          <div className="fp-empty-state">
            <Users size={48} />
            <p>{searchQuery ? 'No teams match your search' : 'No teams found'}</p>
          </div>
        )}
      </div>

      {showModal && (
        <div className="fp-modal-overlay" onClick={handleCloseModal}>
          <div className="fp-modal" onClick={(e) => e.stopPropagation()}>
            <h2 className="fp-modal__title">{editingTeam ? 'Edit Team' : 'Add Team'}</h2>
            <form onSubmit={handleSubmit}>
              <div className="fp-form-group">
                <label className="fp-form-label" htmlFor="team-name">Team Name</label>
                <input
                  id="team-name"
                  type="text"
                  value={formData.name}
                  onChange={e => setFormData({ ...formData, name: e.target.value })}
                  className="fp-form-input"
                  required
                />
              </div>
              <div className="fp-admin-grid-2">
                <div className="fp-form-group">
                  <label className="fp-form-label" htmlFor="team-country">Country Code</label>
                  <input
                    id="team-country"
                    type="text"
                    maxLength={3}
                    value={formData.country}
                    onChange={e => setFormData({ ...formData, country: e.target.value.toUpperCase() })}
                    className="fp-form-input"
                    required
                    placeholder="e.g. MAR"
                  />
                </div>
                <div className="fp-form-group">
                  <label className="fp-form-label" htmlFor="team-group">Group</label>
                  <select
                    id="team-group"
                    value={formData.group_letter}
                    onChange={e => setFormData({ ...formData, group_letter: e.target.value })}
                    className="fp-select"
                  >
                    {groups.map(g => <option key={g} value={g}>Group {g}</option>)}
                  </select>
                </div>
              </div>
              <div className="fp-form-group">
                <label className="fp-form-label" htmlFor="team-ranking">FIFA Ranking</label>
                <input
                  id="team-ranking"
                  type="number"
                  min={1}
                  value={formData.fifa_ranking}
                  onChange={e => setFormData({ ...formData, fifa_ranking: e.target.value })}
                  className="fp-form-input"
                  required
                />
              </div>
              <div className="fp-modal__actions">
                <button type="button" onClick={handleCloseModal} className="fp-btn fp-btn--outline">
                  Cancel
                </button>
                <button type="submit" className="fp-btn fp-btn--primary">
                  {editingTeam ? 'Update' : 'Add Team'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};

export default TeamManagement;
