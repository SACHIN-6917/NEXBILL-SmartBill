import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

function SystemShell({ code, title, message, actionLabel = 'Go to Dashboard', actionTo = '/' }) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-bg text-text p-6">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
        className="max-w-md w-full bg-surface border border-border rounded-card p-8 text-center shadow-soft space-y-4"
      >
        <p className="text-xs font-semibold uppercase tracking-widest text-primary">{code}</p>
        <h1 className="font-heading text-2xl font-bold">{title}</h1>
        <p className="text-sm text-muted">{message}</p>
        <div className="pt-2">
          <Link to={actionTo} className="inline-block px-5 py-2.5 rounded-lg bg-primary text-white text-sm font-medium hover:bg-blue-700">
            {actionLabel}
          </Link>
        </div>
      </motion.div>
    </div>
  );
}

export const NotFoundPage = () => <SystemShell code="404" title="Page Not Found" message="The page you requested does not exist." />;
export const UnauthorizedPage = () => <SystemShell code="401" title="Sign In Required" message="Please sign in to access this page." actionLabel="Sign In" actionTo="/login" />;
export const ForbiddenPage = () => <SystemShell code="403" title="Access Denied" message="You do not have permission to view this resource. Please contact your Admin." />;
export const ServerErrorPage = () => <SystemShell code="500" title="Server Error" message="Something went wrong on our side. Please try again later." />;
export const MaintenancePage = () => <SystemShell code="503" title="Scheduled Maintenance" message="SmartBill is temporarily undergoing maintenance. Please check back shortly." />;
export const SessionExpiredPage = () => <SystemShell code="401" title="Session Expired" message="Your session timed out. Sign in again to return to your work." actionLabel="Sign In" actionTo="/login" />;
export const AccountLockedPage = () => <SystemShell code="403" title="Account Locked or Deactivated" message="Your account is locked or deactivated. Please contact your Admin." actionLabel="Back to Login" actionTo="/login" />;
export const ForgotPasswordPage = () => <SystemShell code="Help" title="Forgot Password" message="Self-service password reset is disabled. Please contact your Admin to reset your password." actionLabel="Back to Login" actionTo="/login" />;

export function LegalPage({ title, children }) {
  return (
    <div className="max-w-3xl mx-auto p-6 space-y-4">
      <h1 className="font-heading text-2xl font-bold">{title}</h1>
      <div className="bg-surface border border-border rounded-card p-6 shadow-soft text-sm text-muted space-y-3">
        {children}
      </div>
    </div>
  );
}

export const PrivacyPolicyPage = () => (
  <LegalPage title="Privacy Policy">
    <p>SmartBill stores business, party, invoice, and inventory records solely for GST billing and accounting operations.</p>
    <p>No third-party tracking or advertising cookies are used.</p>
  </LegalPage>
);

export const TermsPage = () => (
  <LegalPage title="Terms of Service">
    <p>SmartBill GST summaries are estimates for operational convenience. Always verify official GST returns with a qualified tax professional.</p>
  </LegalPage>
);

export const LicencesPage = () => (
  <LegalPage title="Open-Source Licences">
    <p>SmartBill uses React, Vite, Tailwind CSS, Framer Motion, Three.js, Recharts, Lucide Icons, Express, and node-postgres under MIT / Apache-2.0 / ISC licences.</p>
  </LegalPage>
);

export function DevStatesPreview() {
  const links = [
    ['/404', '404 Not Found'],
    ['/401', '401 Unauthorized'],
    ['/403', '403 Forbidden'],
    ['/500', '500 Server Error'],
    ['/maintenance', '503 Maintenance'],
    ['/session-expired', 'Session Expired'],
    ['/account-locked', 'Account Locked'],
    ['/forgot-password', 'Forgot Password'],
    ['/change-password', 'Change Password'],
    ['/privacy', 'Privacy Policy'],
    ['/terms', 'Terms'],
    ['/licences', 'Open-Source Licences'],
  ];
  return (
    <div className="max-w-2xl mx-auto p-6 space-y-4">
      <h1 className="font-heading text-2xl font-bold">Dev States Preview</h1>
      <div className="grid sm:grid-cols-2 gap-3">
        {links.map(([to, label]) => (
          <Link key={to} to={to} className="p-3 rounded-card bg-surface border border-border hover:border-primary text-sm font-medium">
            {label}
          </Link>
        ))}
      </div>
    </div>
  );
}
