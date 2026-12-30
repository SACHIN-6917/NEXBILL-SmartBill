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
export const UnauthorizedPage = () => <SystemShell code="401" title="Sign In Required" message="Please sign in as an Administrator." actionLabel="Sign In" actionTo="/login" />;
export const ForbiddenPage = () => <SystemShell code="403" title="Admin Access Only" message="Staff accounts cannot access the Admin panel." actionLabel="Back to Login" actionTo="/login" />;
export const ServerErrorPage = () => <SystemShell code="500" title="Server Error" message="Something went wrong on our side. Please try again later." />;
export const MaintenancePage = () => <SystemShell code="503" title="Scheduled Maintenance" message="SmartBill is temporarily undergoing maintenance." />;
export const SessionExpiredPage = () => <SystemShell code="401" title="Session Expired" message="Your session timed out. Please sign in again." actionLabel="Sign In" actionTo="/login" />;
export const AccountLockedPage = () => <SystemShell code="403" title="Account Locked" message="Your account is temporarily locked or deactivated." actionLabel="Back to Login" actionTo="/login" />;

export function LegalPage({ title, children }) {
  return (
    <div className="max-w-3xl mx-auto p-6 space-y-4">
      <h1 className="font-heading text-2xl font-bold">{title}</h1>
      <div className="bg-surface border border-border rounded-card p-6 shadow-soft text-sm text-muted space-y-3">{children}</div>
    </div>
  );
}

export const PrivacyPolicyPage = () => (
  <LegalPage title="Privacy Policy">
    <p>SmartBill Admin processes business, user, product, and tax configuration data for GST billing and accounting.</p>
  </LegalPage>
);

export const TermsPage = () => (
  <LegalPage title="Terms of Service">
    <p>SmartBill GST summaries are estimates. Always verify official GST returns with a qualified tax professional.</p>
  </LegalPage>
);

export const LicencesPage = () => (
  <LegalPage title="Open-Source Licences">
    <p>Built with React, Vite, Tailwind CSS, Framer Motion, Three.js, Recharts, Lucide Icons, Express, and node-postgres.</p>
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
    ['/change-password', 'Change Password'],
    ['/privacy', 'Privacy Policy'],
    ['/terms', 'Terms'],
    ['/licences', 'Open-Source Licences'],
  ];
  return (
    <div className="max-w-2xl mx-auto p-6 space-y-4">
      <h1 className="font-heading text-2xl font-bold">Dev States Preview (Admin)</h1>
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
