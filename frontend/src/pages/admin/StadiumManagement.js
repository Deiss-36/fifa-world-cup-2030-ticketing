import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Plus, Edit, Trash2, MapPin, Search, Filter } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import AdminPageHeader from '../../components/admin/AdminPageHeader';

const StadiumManagement = () => {
  const [stadiums, setStadiums] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingStadium, setEditingStadium] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    city: '',
    country: '',
    capacity: ''
  });
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetchStadiums();
  }, []);

  const fetchStadiums = async () => {
    try {
      const response = await axios.get('/api/stadiums');
      setStadiums(response.data.stadiums);
    } catch (err) {
      console.error('Error fetching stadiums:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    if (!user || user.role !== 'admin') {
      setError('You must be logged in as an admin to save a stadium.');
      setSubmitting(false);
      return;
    }

    try {
      const capacity = parseInt(formData.capacity, 10);
      if (isNaN(capacity) || capacity <= 0) {
        setError('Capacity must be a valid positive number');
        setSubmitting(false);
        return;
      }

      const dataToSend = { ...formData, capacity };

      if (editingStadium) {
        await axios.put(`/api/stadiums/${editingStadium.id}`, dataToSend);
      } else {
        await axios.post('/api/stadiums', dataToSend);
      }
      setShowModal(false);
      setEditingStadium(null);
      setFormData({ name: '', city: '', country: '', capacity: '' });
      fetchStadiums();
    } catch (err) {
      const errorMsg = err.response?.data?.message || err.message || 'Failed to save stadium';
      console.error('Error saving stadium:', err);
      setError(errorMsg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (stadium) => {
    setEditingStadium(stadium);
    setFormData({
      name: stadium.name,
      city: stadium.city,
      country: stadium.country,
      capacity: stadium.capacity
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this stadium?')) return;

    try {
      await axios.delete(`/api/stadiums/${id}`);
      fetchStadiums();
    } catch (err) {
      console.error('Error deleting stadium:', err);
      alert('Failed to delete stadium');
    }
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingStadium(null);
    setFormData({ name: '', city: '', country: '', capacity: '' });
    setError(null);
  };

  const filteredStadiums = stadiums.filter((s) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return [s.name, s.city, s.country].filter(Boolean).join(' ').toLowerCase().includes(q);
  });

  if (loading) {
    return <div className="fp-loading"><div className="fp-spinner" /></div>;
  }

  return (
    <>
      <AdminPageHeader
        title="Stadium Management"
        subtitle="Manage World Cup stadiums and capacities"
        actions={
          <button
            type="button"
            onClick={() => setShowModal(true)}
            disabled={!user || user.role !== 'admin'}
            className="fp-btn fp-btn--primary fp-btn--sm"
          >
            <Plus size={16} /> Add Stadium
          </button>
        }
      />

      <div className="fp-admin-card">
        <div className="fp-admin-card__toolbar">
          <div className="fp-search-wrap">
            <Search size={16} />
            <input
              type="text"
              placeholder="Search stadiums..."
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
                <th>Name</th>
                <th>City</th>
                <th>Country</th>
                <th>Capacity</th>
                <th className="fp-admin-table__actions">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredStadiums.map((stadium) => (
                <tr key={stadium.id}>
                  <td>
                    <div className="fp-admin-table__cell-main">
                      <div className="fp-icon-box">
                        <MapPin size={16} />
                      </div>
                      <span className="fp-admin-table__cell-title">{stadium.name}</span>
                    </div>
                  </td>
                  <td className="fp-admin-table__cell-muted">{stadium.city}</td>
                  <td className="fp-admin-table__cell-muted">{stadium.country}</td>
                  <td>{stadium.capacity.toLocaleString()}</td>
                  <td className="fp-admin-table__actions">
                    <div className="fp-admin-table__actions-group">
                      <button
                        type="button"
                        onClick={() => handleEdit(stadium)}
                        className="fp-btn fp-btn--outline fp-btn--icon fp-btn--sm"
                        aria-label="Edit stadium"
                      >
                        <Edit size={16} />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(stadium.id)}
                        className="fp-btn fp-btn--icon fp-btn--sm fp-btn--red-outline"
                        aria-label="Delete stadium"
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

        {filteredStadiums.length === 0 && (
          <div className="fp-empty-state">
            <MapPin size={48} />
            <p>{searchQuery ? 'No stadiums match your search' : 'No stadiums found'}</p>
          </div>
        )}
      </div>

      {showModal && (
        <div className="fp-modal-overlay" onClick={handleCloseModal}>
          <div className="fp-modal" onClick={(e) => e.stopPropagation()}>
            <h2 className="fp-modal__title">
              {editingStadium ? 'Edit Stadium' : 'Add Stadium'}
            </h2>

            {error && <div className="fp-form-error">{error}</div>}

            {(!user || user.role !== 'admin') && (
              <div className="fp-form-warning">
                You need to be logged in as an admin to create or edit stadiums.
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="fp-form-group">
                <label className="fp-form-label" htmlFor="stadium-name">Name</label>
                <input
                  id="stadium-name"
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="fp-form-input"
                  required
                />
              </div>

              <div className="fp-form-group">
                <label className="fp-form-label" htmlFor="stadium-city">City</label>
                <input
                  id="stadium-city"
                  type="text"
                  value={formData.city}
                  onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                  className="fp-form-input"
                  required
                />
              </div>

              <div className="fp-form-group">
                <label className="fp-form-label" htmlFor="stadium-country">Country</label>
                <input
                  id="stadium-country"
                  type="text"
                  value={formData.country}
                  onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                  className="fp-form-input"
                  required
                />
              </div>

              <div className="fp-form-group">
                <label className="fp-form-label" htmlFor="stadium-capacity">Capacity</label>
                <input
                  id="stadium-capacity"
                  type="number"
                  value={formData.capacity}
                  onChange={(e) => setFormData({ ...formData, capacity: e.target.value })}
                  className="fp-form-input"
                  required
                />
              </div>

              <div className="fp-modal__actions">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  disabled={submitting}
                  className="fp-btn fp-btn--outline"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting || !user || user.role !== 'admin'}
                  className="fp-btn fp-btn--primary"
                >
                  {submitting ? 'Saving...' : editingStadium ? 'Update' : 'Add'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};

export default StadiumManagement;
