import React from 'react';
import { Outlet } from 'react-router-dom';
import SiteHeader from './SiteHeader';
import SiteFooter from './SiteFooter';

const UserShell = () => (
  <div className="fp-shell">
    <SiteHeader />
    <main className="fp-main">
      <Outlet />
    </main>
    <SiteFooter />
  </div>
);

export default UserShell;
