import React from 'react';

const AdminPageHeader = ({ title, subtitle, actions }) => (
  <div className="fp-admin-page-head">
    <div>
      <h1>{title}</h1>
      {subtitle && <p>{subtitle}</p>}
    </div>
    {actions && <div className="fp-admin-page-head__actions">{actions}</div>}
  </div>
);

export default AdminPageHeader;
