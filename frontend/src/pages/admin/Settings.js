import React, { useState } from 'react';
import { Save, Globe, DollarSign, Lock, Ticket, AlertCircle } from 'lucide-react';
import AdminPageHeader from '../../components/admin/AdminPageHeader';

const Settings = () => {
  const [saved, setSaved] = useState(false);
  const [settings, setSettings] = useState({
    platform_name: 'FIFA World Cup 2030 Tickets',
    currency: 'USD',
    service_fee: '5',
    max_tickets_per_user: '4',
    language: 'en',
    booking_timeout: '15',
    maintenance_mode: false,
    email_notifications: true,
  });

  const handleSave = async (e) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <>
      <AdminPageHeader
        title="Platform Settings"
        subtitle="Manage global platform configuration"
        actions={
          <button
            type="button"
            onClick={handleSave}
            className="fp-btn fp-btn--primary fp-btn--sm"
          >
            <Save size={16} /> Save Changes
          </button>
        }
      />

      {saved && (
        <span className="fp-badge fp-badge--green">
          Settings saved successfully!
        </span>
      )}

      <form onSubmit={handleSave}>
        <div className="fp-admin-card">
          <div className="fp-admin-card__head">
            <h3><Globe size={16} /> General Settings</h3>
          </div>
          <div className="fp-admin-grid-2">
            <div className="fp-form-group">
              <label className="fp-form-label" htmlFor="settings-platform-name">Platform Name</label>
              <input
                id="settings-platform-name"
                type="text"
                value={settings.platform_name}
                onChange={e => setSettings({ ...settings, platform_name: e.target.value })}
                className="fp-form-input"
              />
            </div>
            <div className="fp-form-group">
              <label className="fp-form-label" htmlFor="settings-language">Language</label>
              <select
                id="settings-language"
                value={settings.language}
                onChange={e => setSettings({ ...settings, language: e.target.value })}
                className="fp-select"
              >
                <option value="en">English</option>
                <option value="fr">French</option>
                <option value="ar">Arabic</option>
                <option value="es">Spanish</option>
                <option value="pt">Portuguese</option>
              </select>
            </div>
          </div>
        </div>

        <div className="fp-admin-card">
          <div className="fp-admin-card__head">
            <h3><DollarSign size={16} /> Financial Settings</h3>
          </div>
          <div className="fp-admin-grid-2">
            <div className="fp-form-group">
              <label className="fp-form-label" htmlFor="settings-currency">Primary Currency</label>
              <select
                id="settings-currency"
                value={settings.currency}
                onChange={e => setSettings({ ...settings, currency: e.target.value })}
                className="fp-select"
              >
                <option value="USD">USD — US Dollar ($)</option>
                <option value="EUR">EUR — Euro (€)</option>
                <option value="MAD">MAD — Moroccan Dirham (DH)</option>
                <option value="GBP">GBP — British Pound (£)</option>
              </select>
            </div>
            <div className="fp-form-group">
              <label className="fp-form-label" htmlFor="settings-service-fee">Service Fee (%)</label>
              <input
                id="settings-service-fee"
                type="number"
                min={0}
                max={30}
                value={settings.service_fee}
                onChange={e => setSettings({ ...settings, service_fee: e.target.value })}
                className="fp-form-input"
              />
            </div>
          </div>
        </div>

        <div className="fp-admin-card">
          <div className="fp-admin-card__head">
            <h3><Ticket size={16} /> Ticketing Settings</h3>
          </div>
          <div className="fp-admin-grid-2">
            <div className="fp-form-group">
              <label className="fp-form-label" htmlFor="settings-max-tickets">Max Tickets per User per Match</label>
              <input
                id="settings-max-tickets"
                type="number"
                min={1}
                max={10}
                value={settings.max_tickets_per_user}
                onChange={e => setSettings({ ...settings, max_tickets_per_user: e.target.value })}
                className="fp-form-input"
              />
            </div>
            <div className="fp-form-group">
              <label className="fp-form-label" htmlFor="settings-booking-timeout">Booking Timeout (minutes)</label>
              <input
                id="settings-booking-timeout"
                type="number"
                min={5}
                max={60}
                value={settings.booking_timeout}
                onChange={e => setSettings({ ...settings, booking_timeout: e.target.value })}
                className="fp-form-input"
              />
            </div>
          </div>
        </div>

        <div className="fp-admin-card">
          <div className="fp-admin-card__head">
            <h3><Lock size={16} /> Security & Notifications</h3>
          </div>
          <div className="fp-form-group">
            <label className="fp-form-label">
              <input
                type="checkbox"
                checked={settings.email_notifications}
                onChange={() => setSettings({ ...settings, email_notifications: !settings.email_notifications })}
              />
              {' '}Email Notifications — Send booking confirmations and ticket emails
            </label>
          </div>
          <div className="fp-form-group">
            <label className="fp-form-label">
              <AlertCircle size={16} />{' '}
              <input
                type="checkbox"
                checked={settings.maintenance_mode}
                onChange={() => setSettings({ ...settings, maintenance_mode: !settings.maintenance_mode })}
              />
              {' '}Maintenance Mode — Temporarily disable public access to the platform
            </label>
          </div>
        </div>
      </form>
    </>
  );
};

export default Settings;
