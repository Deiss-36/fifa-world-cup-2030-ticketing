import React from 'react';
import { Routes, Route, Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import UserShell from '../layouts/UserShell';
import AdminShell from '../layouts/AdminShell';

import Login from '../pages/Login';
import Register from '../pages/Register';
import Dashboard from '../pages/Dashboard';
import MatchDetails from '../pages/MatchDetails';
import SeatSelection from '../pages/SeatSelection';
import BookingConfirmation from '../pages/BookingConfirmation';
import MyTickets from '../pages/MyTickets';
import AdminDashboard from '../pages/AdminDashboard';
import StadiumManagement from '../pages/admin/StadiumManagement';
import MatchManagement from '../pages/admin/MatchManagement';
import TeamManagement from '../pages/admin/TeamManagement';
import SeatManagement from '../pages/admin/SeatManagement';
import TicketManagement from '../pages/admin/TicketManagement';
import BookingManagement from '../pages/admin/BookingManagement';
import UserManagement from '../pages/admin/UserManagement';
import NewsManagement from '../pages/admin/NewsManagement';
import Reports from '../pages/admin/Reports';
import AdminNotifications from '../pages/admin/Notifications';
import Settings from '../pages/admin/Settings';
import Matches from '../pages/Matches';
import Stadiums from '../pages/Stadiums';
import StadiumDetails from '../pages/StadiumDetails';
import TeamsPage from '../pages/TeamsPage';
import Profile from '../pages/Profile';
import NotificationsPage from '../pages/Notifications';

const ProtectedAdminRoute = () => {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="fp-loading">
        <div className="fp-spinner" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  if (user.role !== 'admin') {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <AdminShell>
      <Outlet />
    </AdminShell>
  );
};

const AppRoutes = () => (
  <Routes>
    <Route path="/login" element={<Login />} />
    <Route path="/register" element={<Register />} />

    <Route element={<UserShell />}>
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/teams" element={<TeamsPage />} />
      <Route path="/matches" element={<Matches />} />
      <Route path="/match/:id" element={<MatchDetails />} />
      <Route path="/match/:id/seats" element={<SeatSelection />} />
      <Route path="/stadiums" element={<Stadiums />} />
      <Route path="/stadiums/:id" element={<StadiumDetails />} />
      <Route path="/notifications" element={<NotificationsPage />} />
      <Route path="/profile" element={<Profile />} />
      <Route path="/booking/:id" element={<BookingConfirmation />} />
      <Route path="/my-tickets" element={<MyTickets />} />
    </Route>

    <Route path="/admin" element={<ProtectedAdminRoute />}>
      <Route index element={<AdminDashboard />} />
      <Route path="stadiums" element={<StadiumManagement />} />
      <Route path="matches" element={<MatchManagement />} />
      <Route path="teams" element={<TeamManagement />} />
      <Route path="seats" element={<SeatManagement />} />
      <Route path="tickets" element={<TicketManagement />} />
      <Route path="bookings" element={<BookingManagement />} />
      <Route path="users" element={<UserManagement />} />
      <Route path="news" element={<NewsManagement />} />
      <Route path="reports" element={<Reports />} />
      <Route path="notifications" element={<AdminNotifications />} />
      <Route path="settings" element={<Settings />} />
    </Route>
  </Routes>
);

export default AppRoutes;
