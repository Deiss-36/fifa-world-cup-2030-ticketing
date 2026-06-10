import React from 'react';
import { Link } from 'react-router-dom';

const PARTNERS = ['adidas', 'Coca-Cola', 'WANDA', 'Hyundai', 'Qatar Airways', 'VISA'];

const SiteFooter = () => (
  <footer className="fp-footer">
    <div className="fp-footer__top">
      <div>
        <div className="fp-footer__brand-title">FIFA <span>2030</span></div>
        <p className="fp-footer__desc">
          The official ticketing destination for the centenary FIFA World Cup 2030™
          across Morocco, Spain, and Portugal.
        </p>
      </div>
      <div className="fp-footer__col">
        <h4>Tickets</h4>
        <ul className="fp-footer__links">
          <li><Link to="/matches">Browse Fixtures</Link></li>
          <li><Link to="/stadiums">Host Venues</Link></li>
          <li><Link to="/my-tickets">My Passes</Link></li>
        </ul>
      </div>
      <div className="fp-footer__col">
        <h4>Support</h4>
        <ul className="fp-footer__links">
          <li><a href="#help">Help Center</a></li>
          <li><a href="#faq">FAQs</a></li>
          <li><a href="#terms">Ticketing Terms</a></li>
        </ul>
      </div>
      <div className="fp-footer__col">
        <h4>Tournament</h4>
        <ul className="fp-footer__links">
          <li><a href="https://www.fifa.com" target="_blank" rel="noreferrer">FIFA.com</a></li>
          <li><a href="#morocco">Morocco 2030</a></li>
          <li><a href="#spain">Spain 2030</a></li>
          <li><a href="#portugal">Portugal 2030</a></li>
        </ul>
      </div>
    </div>

    <div className="fp-footer__partners">
      <div className="fp-footer__partners-label">Official Tournament Partners</div>
      <div className="fp-footer__partner-row">
        {PARTNERS.map((name) => (
          <span key={name} className="fp-footer__partner">{name}</span>
        ))}
      </div>
    </div>

    <div className="fp-footer__bottom">
      <span>&copy; 2030 FIFA. All rights reserved.</span>
      <div style={{ display: 'flex', gap: '20px' }}>
        <a href="#privacy">Privacy Policy</a>
        <a href="#terms">Terms of Service</a>
      </div>
    </div>
  </footer>
);

export default SiteFooter;
