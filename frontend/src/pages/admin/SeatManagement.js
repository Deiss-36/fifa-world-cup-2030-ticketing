import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { MapPin, Grid, Plus, BarChart } from 'lucide-react';
import AdminPageHeader from '../../components/admin/AdminPageHeader';

const SeatManagement = () => {
  const [stadiums, setStadiums] = useState([]);
  const [selectedStadium, setSelectedStadium] = useState('');
  const [seatStats, setSeatStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    axios.get('/api/stadiums')
      .then(res => setStadiums(res.data.stadiums || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (selectedStadium) {
      fetchSeatStats(selectedStadium);
    }
  }, [selectedStadium]);

  const fetchSeatStats = async (stadiumId) => {
    try {
      setError(null);
      const res = await axios.get(`/api/seats/stadium/${stadiumId}/stats`);
      setSeatStats(res.data);
    } catch (err) {
      const errorMsg = err.response?.data?.message || 'Failed to fetch seat statistics';
      setError(errorMsg);
      setSeatStats(null);
      console.error('Error fetching seat stats:', err);
    }
  };

  const handleGenerate = async () => {
    if (!selectedStadium) return alert('Please select a stadium first');
    if (!confirm('This will generate seats for the selected stadium. Continue?')) return;
    setGenerating(true);
    try {
      const sectionsData = [
        { sectionId: 1, blocks: 4, rowsPerBlock: 20, seatsPerRow: 30, categoryId: 1, isAccessible: false },
        { sectionId: 2, blocks: 4, rowsPerBlock: 20, seatsPerRow: 30, categoryId: 1, isAccessible: false },
        { sectionId: 3, blocks: 3, rowsPerBlock: 15, seatsPerRow: 25, categoryId: 2, isAccessible: false },
        { sectionId: 4, blocks: 3, rowsPerBlock: 15, seatsPerRow: 25, categoryId: 2, isAccessible: false },
        { sectionId: 5, blocks: 1, rowsPerBlock: 5, seatsPerRow: 20, categoryId: 3, isAccessible: true },
        { sectionId: 6, blocks: 2, rowsPerBlock: 10, seatsPerRow: 15, categoryId: 4, isAccessible: false },
        { sectionId: 7, blocks: 1, rowsPerBlock: 5, seatsPerRow: 10, categoryId: 1, isAccessible: true }
      ];

      const response = await axios.post(`/api/seats/generate/${selectedStadium}`, {
        sections: sectionsData
      });

      fetchSeatStats(selectedStadium);
      alert(response.data.message || 'Seats generated successfully!');
    } catch (error) {
      const errorMsg = error.response?.data?.message || error.message || 'Failed to generate seats';
      console.error('Error generating seats:', error);
      alert(errorMsg);
    } finally {
      setGenerating(false);
    }
  };

  const sections = [
    { name: 'VIP West', badge: 'fp-badge--gold', count: 150 },
    { name: 'VIP East', badge: 'fp-badge--gold', count: 150 },
    { name: 'North', badge: 'fp-badge--green', count: 5000 },
    { name: 'South', badge: 'fp-badge--green', count: 5000 },
    { name: 'East', badge: 'fp-badge--muted', count: 3500 },
    { name: 'West', badge: 'fp-badge--muted', count: 3500 },
  ];

  if (loading) {
    return <div className="fp-loading"><div className="fp-spinner" /></div>;
  }

  return (
    <>
      <AdminPageHeader
        title="Seat Management"
        subtitle="Generate and manage stadium seating allocations"
        actions={
          <button
            type="button"
            onClick={handleGenerate}
            disabled={generating || !selectedStadium}
            className="fp-btn fp-btn--primary fp-btn--sm"
          >
            <Plus size={16} /> {generating ? 'Generating...' : 'Generate Seats'}
          </button>
        }
      />

      {error && <div className="fp-form-error">{error}</div>}

      <div className="fp-admin-card">
        <div className="fp-admin-card__head">
          <h3><MapPin size={16} /> Select Stadium</h3>
        </div>
        <div className="fp-admin-card__toolbar">
          <div className="fp-form-group">
            <label className="fp-form-label" htmlFor="seat-stadium">Stadium</label>
            <select
              id="seat-stadium"
              value={selectedStadium}
              onChange={e => setSelectedStadium(e.target.value)}
              className="fp-select"
            >
              <option value="">-- Choose a stadium --</option>
              {stadiums.map(s => <option key={s.id} value={s.id}>{s.name} — {s.city}</option>)}
            </select>
          </div>
        </div>
      </div>

      <div className="fp-admin-card">
        <div className="fp-admin-card__head">
          <h3><Grid size={16} /> Stadium Map Overview</h3>
        </div>
        <div className="fp-empty-state">
          <Grid size={48} />
          <p>North · VIP West · Pitch · VIP East · South</p>
        </div>
        <div className="fp-stats-row">
          {sections.map(s => (
            <div key={s.name} className="fp-stat-box">
              <div className={`fp-stat-box__icon fp-stat-box__icon--green`}>
                <BarChart size={16} />
              </div>
              <div>
                <div className="fp-stat-box__val">{s.count.toLocaleString()}</div>
                <div className="fp-stat-box__lbl">
                  <span className={`fp-badge ${s.badge}`}>{s.name}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="fp-stats-row">
        {[
          { label: 'Available', iconCls: 'fp-stat-box__icon--green', key: 'available' },
          { label: 'Reserved', iconCls: 'fp-stat-box__icon--gold', key: 'reserved' },
          { label: 'Sold', iconCls: 'fp-stat-box__icon--red', key: 'sold' },
          { label: 'Total', iconCls: 'fp-stat-box__icon--blue', key: 'total' },
        ].map(item => (
          <div key={item.key} className="fp-stat-box">
            <div className={`fp-stat-box__icon ${item.iconCls}`}>
              <BarChart size={16} />
            </div>
            <div>
              <div className="fp-stat-box__val">
                {seatStats ? (seatStats[item.key] || 0).toLocaleString() : '—'}
              </div>
              <div className="fp-stat-box__lbl">{item.label} Seats</div>
            </div>
          </div>
        ))}
      </div>
    </>
  );
};

export default SeatManagement;
