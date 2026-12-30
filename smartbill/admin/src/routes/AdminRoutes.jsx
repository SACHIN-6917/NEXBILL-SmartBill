import { Navigate, Route, Routes } from 'react-router-dom';
import ProtectedRoute from '../components/ProtectedRoute';
import AdminLayout from '../layouts/AdminLayout';
import Login from '../pages/Login';
import Dashboard from '../pages/Dashboard';
import Users from '../pages/Users';
import Roles from '../pages/Roles';
import BusinessSettings from '../pages/BusinessSettings';
import Products from '../pages/Products';
import GstRates from '../pages/GstRates';
import Reports from '../pages/Reports';
import ManageNews from '../pages/ManageNews';
import ManageSchemes from '../pages/ManageSchemes';
import ChangePassword from '../pages/ChangePassword';
import {
  NotFoundPage,
  UnauthorizedPage,
  ForbiddenPage,
  ServerErrorPage,
  MaintenancePage,
  SessionExpiredPage,
  AccountLockedPage,
  PrivacyPolicyPage,
  TermsPage,
  LicencesPage,
  DevStatesPreview,
} from '../pages/SystemPages';

export default function AdminRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/401" element={<UnauthorizedPage />} />
      <Route path="/403" element={<ForbiddenPage />} />
      <Route path="/500" element={<ServerErrorPage />} />
      <Route path="/maintenance" element={<MaintenancePage />} />
      <Route path="/session-expired" element={<SessionExpiredPage />} />
      <Route path="/account-locked" element={<AccountLockedPage />} />
      <Route path="/privacy" element={<PrivacyPolicyPage />} />
      <Route path="/terms" element={<TermsPage />} />
      <Route path="/licences" element={<LicencesPage />} />
      {import.meta.env.DEV && <Route path="/dev/states" element={<DevStatesPreview />} />}
      <Route path="/change-password" element={<ProtectedRoute><ChangePassword /></ProtectedRoute>} />
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Dashboard />} />
        <Route path="users" element={<Users />} />
        <Route path="roles" element={<Roles />} />
        <Route path="business-settings" element={<BusinessSettings />} />
        <Route path="products" element={<Products />} />
        <Route path="gst-rates" element={<GstRates />} />
        <Route path="reports" element={<Reports />} />
        <Route path="news" element={<ManageNews />} />
        <Route path="schemes" element={<ManageSchemes />} />
      </Route>
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
