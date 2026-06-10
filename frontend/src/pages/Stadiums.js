import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { MapPin } from 'lucide-react';
import { getStadiumImage } from '../utils/sportsUtils';

const Stadiums = () => {
  const [stadiums, setStadiums] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get('/api/stadiums')
      .then((res) => setStadiums(res.data.stadiums || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <div className="fp-page-banner">
        <div className="fp-page-banner__inner">
          <h1>Stadium Directory</h1>
          <p>Iconic arenas hosting the FIFA World Cup 2030™ across three nations.</p>
        </div>
      </div>
      <div className="fp-container fp-section fp-section--tight">
        {loading ? (
          <div className="fp-loading"><div className="fp-spinner" /></div>
        ) : (
          <div className="fp-stadiums-grid">
            {stadiums.map((stadium) => (
              <article key={stadium.id} className="fp-stadium-card">
                <div className="fp-stadium-card__img">
                  <img src={getStadiumImage(stadium.name)} alt={stadium.name} />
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
                    <div className="fp-stadium-card__cap-val">{Number(stadium.capacity).toLocaleString()}</div>
                  </div>
                  <Link to={`/stadiums/${stadium.id}`} className="fp-btn fp-btn--primary fp-btn--sm">View Details</Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </>
  );
};

export default Stadiums;
