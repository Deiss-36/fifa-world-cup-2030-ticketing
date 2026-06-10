import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { ArrowLeft, MapPin, Users, Star, Info } from 'lucide-react';
import { getStadiumImage } from '../utils/sportsUtils';
import '../styles/StadiumDetails.css';

const StadiumDetails = () => {
  const { id } = useParams();
  const [stadium, setStadium] = useState(null);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStadium();
    fetchStats();
  }, [id]);

  const fetchStadium = async () => {
    try {
      const res = await axios.get(`/api/stadiums/${id}`);
      setStadium(res.data.stadium);
    } catch (error) {
      console.error('Error loading stadium:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const res = await axios.get(`/api/seats/stadium/${id}/stats`);
      setStats(res.data);
    } catch (error) {
      console.error('Error loading stadium stats:', error);
    }
  };

  if (loading) {
    return (
      <div className="matches-loader" style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg)' }}>
        <div className="spinner"></div>
      </div>
    );
  }

  if (!stadium) {
    return (
      <div className="stadium-details-page">
        <div className="stadium-details-header__inner" style={{ textAlign: 'center', justifyContent: 'center', flexDirection: 'column' }}>
          <p className="text-muted">Stadium not found.</p>
          <Link to="/stadiums" className="stadiums-back-link" style={{ marginTop: '1.5rem' }}>
            Back to Stadiums
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="stadium-details-page">
      {/* Page Header */}
      <div className="stadium-details-header">
        <div className="stadium-details-header__inner">
          <div>
            <h1 className="stadium-details-title">{stadium.name}</h1>
            <p className="stadium-details-subtitle">A premier host venue for the FIFA World Cup 2030™ in {stadium.city}, {stadium.country}.</p>
          </div>
          <Link
            to="/stadiums"
            className="stadium-details-back"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Stadiums
          </Link>
        </div>
      </div>

      <div className="stadium-details__layout">
        
        {/* Main Card Spotlight */}
        <div className="stadium-details-card">
          <div className="stadium-details-media">
            <img
              src={getStadiumImage(stadium.name)}
              alt={stadium.name}
            />
            <div className="stadium-details-overlay"></div>
            <div className="stadium-details-media__title-box">
              <p className="stadium-details-media__tag">Venue Spotlight</p>
              <h2 className="stadium-details-media__title">{stadium.name}</h2>
            </div>
          </div>

          <div className="stadium-details-body">
            {/* Quick Metrics */}
            <div className="stadium-details-quick">
              <div className="stadium-details-quick-item">
                <span className="lbl">Total Capacity</span>
                <span className="val">{stadium.capacity.toLocaleString()}</span>
              </div>
              <div className="stadium-details-quick-item">
                <span className="lbl">Host City</span>
                <span className="val">{stadium.city}</span>
              </div>
              <div className="stadium-details-quick-item">
                <span className="lbl">Host Country</span>
                <span className="val">{stadium.country}</span>
              </div>
            </div>

            {/* Location & Map */}
            <div className="stadium-details-location-panel">
              <div className="stadium-details-panel__header">
                <MapPin className="w-5 h-5" />
                <span>Location & Access Info</span>
              </div>
              <p className="stadium-details-location-desc">
                {stadium.name} stands as an architectural marvel preparing to host the world's greatest tournament. 
                It is equipped with state-of-the-art facilities, inclusive accessibility routes, and spectator support services.
              </p>
              
              {/* Embedded Map */}
              <div className="stadium-details-map-frame">
                <iframe
                  title="Stadium map"
                  src={`https://maps.google.com/maps?q=${encodeURIComponent(stadium.name + ', ' + stadium.city)}&t=&z=13&ie=UTF8&iwloc=&output=embed`}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar panels */}
        <div className="stadium-details-sidebar-col">
          {/* Facilities */}
          <div className="stadium-details-panel">
            <h3 className="stadium-details-panel__title">Arena Facilities</h3>
            <div className="stadium-details-facilities-list">
              <div className="stadium-details-facility-item">
                <div className="stadium-details-facility-icon">
                  <Users className="w-5 h-5" />
                </div>
                <div className="stadium-details-facility-content">
                  <h4>Supporters Lounge</h4>
                  <p>Spacious concourses offering local refreshments and entertainment.</p>
                </div>
              </div>
              <div className="stadium-details-facility-item">
                <div className="stadium-details-facility-icon vip-icon">
                  <Star className="w-5 h-5" />
                </div>
                <div className="stadium-details-facility-content">
                  <h4>VIP Suites & Skyboxes</h4>
                  <p>Ultra-premium seating options with bespoke corporate services.</p>
                </div>
              </div>
              <div className="stadium-details-facility-item">
                <div className="stadium-details-facility-icon info-icon">
                  <Info className="w-5 h-5" />
                </div>
                <div className="stadium-details-facility-content">
                  <h4>Accessible Stadium Design</h4>
                  <p>Step-free access, companion seating, and tactile pathways.</p>
                </div>
              </div>
            </div>
          </div>

          {/* Seat Stats */}
          <div className="stadium-details-panel">
            <h3 className="stadium-details-panel__title">Seat Allocation</h3>
            {stats ? (
              <div className="stadium-details-stats-grid">
                <div className="stadium-details-stat-box">
                  <span className="lbl">Total</span>
                  <span className="val">{stats.total || 0}</span>
                </div>
                <div className="stadium-details-stat-box available">
                  <span className="lbl">Available</span>
                  <span className="val">{stats.available || 0}</span>
                </div>
                <div className="stadium-details-stat-box reserved">
                  <span className="lbl">Reserved</span>
                  <span className="val">{stats.reserved || 0}</span>
                </div>
                <div className="stadium-details-stat-box sold">
                  <span className="lbl">Sold Out</span>
                  <span className="val">{stats.sold || 0}</span>
                </div>
              </div>
            ) : (
              <p className="stadium-details-location-desc" style={{ margin: 0 }}>Loading seat database...</p>
            )}
          </div>

          {/* Upcoming Link */}
          <div className="stadium-details-panel stadium-details-schedule-panel">
            <h3 className="stadium-details-panel__title">Scheduled Fixtures</h3>
            <p>View matches scheduled to be played at this venue.</p>
            <Link
              to="/matches"
              className="stadium-details-button"
            >
              Find Stadium Matches
            </Link>
          </div>
        </div>

      </div>
    </div>
  );
};

export default StadiumDetails;
