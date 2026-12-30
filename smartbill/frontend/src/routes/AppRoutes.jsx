import { Navigate, Route, Routes } from 'react-router-dom';
import ProtectedRoute from '../components/ProtectedRoute';
import MainLayout from '../layouts/MainLayout';
import Login from '../pages/Login';
import Landing from '../pages/Landing';
import Dashboard from '../pages/Dashboard';
import Billing from '../pages/Billing';
import Invoices from '../pages/Invoices';
import Sales from '../pages/Sales';
import Purchases from '../pages/Purchases';
import Inventory from '../pages/Inventory';
import Parties from '../pages/Parties';
import Expenses from '../pages/Expenses';
import GstSummary from '../pages/GstSummary';
import ProfitLoss from '../pages/ProfitLoss';
import GstNews from '../pages/GstNews';
import Schemes from '../pages/Schemes';
import ChangePassword from '../pages/ChangePassword';
import {
  NotFoundPage,
  UnauthorizedPage,
  ForbiddenPage,
  ServerErrorPage,
  MaintenancePage,
  SessionExpiredPage,
  AccountLockedPage,
  ForgotPasswordPage,
  PrivacyPolicyPage,
  TermsPage,
  LicencesPage,
  DevStatesPreview,
} from '../pages/SystemPages';

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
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
            <MainLayout />
          </ProtectedRoute>
        }
      >
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="billing" element={<Billing />} />
        <Route path="invoices" element={<Invoices />} />
        <Route path="sales" element={<Sales />} />
        <Route path="purchases" element={<Purchases />} />
        <Route path="inventory" element={<Inventory />} />
        <Route path="parties" element={<Parties />} />
        <Route path="expenses" element={<Expenses />} />
        <Route path="gst-summary" element={<GstSummary />} />
        <Route path="profit-loss" element={<ProfitLoss />} />
        <Route path="gst-news" element={<GstNews />} />
        <Route path="schemes" element={<Schemes />} />
      </Route>
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
