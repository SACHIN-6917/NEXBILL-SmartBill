import { LogOut, Menu, Monitor, Moon, Sun } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

export default function Navbar({ onOpenMobile }) {
  const { user, logout } = useAuth();
  const { theme, cycleTheme } = useTheme();

  return (
    <header className="h-16 bg-surface border-b border-border px-4 lg:px-6 flex items-center justify-between gap-4 no-print">
      <button
        type="button"
        onClick={onOpenMobile}
        className="lg:hidden p-2 rounded-lg hover:bg-bg text-text"
        aria-label="Open menu"
      >
        <Menu className="w-5 h-5" />
      </button>

      <div className="hidden lg:block text-sm text-muted">
        GST Billing, Accounting & Inventory
      </div>

      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={cycleTheme}
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-border hover:bg-bg text-text text-xs font-medium capitalize"
          aria-label="Switch theme (Light / Dark / System)"
          title={`Theme: ${theme}`}
        >
          {theme === 'light' ? <Sun className="w-4 h-4" /> : theme === 'dark' ? <Moon className="w-4 h-4" /> : <Monitor className="w-4 h-4" />}
          <span className="hidden sm:inline">{theme}</span>
        </button>

        <div className="hidden sm:block text-right">
          <p className="text-sm font-medium text-text leading-tight">{user?.full_name}</p>
          <p className="text-xs text-muted">{user?.role}</p>
        </div>

        <button
          type="button"
          onClick={logout}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border text-sm text-danger hover:bg-danger/10"
        >
          <LogOut className="w-4 h-4" />
          <span className="hidden sm:inline">Logout</span>
        </button>
      </div>
    </header>
  );
}
