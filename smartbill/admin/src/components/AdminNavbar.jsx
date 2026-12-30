import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogOut, Menu, Monitor, Moon, Search, Sun } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

const quickLinks = [
  { label: 'Dashboard', path: '/' },
  { label: 'Users', path: '/users' },
  { label: 'Roles', path: '/roles' },
  { label: 'Business Settings', path: '/business-settings' },
  { label: 'Products', path: '/products' },
  { label: 'GST Rates', path: '/gst-rates' },
  { label: 'Reports', path: '/reports' },
  { label: 'GST News', path: '/news' },
  { label: 'Schemes', path: '/schemes' },
];

export default function AdminNavbar({ onOpenMobile }) {
  const { user, logout } = useAuth();
  const { theme, cycleTheme } = useTheme();
  const navigate = useNavigate();
  const [cmdOpen, setCmdOpen] = useState(false);
  const [cmdQuery, setCmdQuery] = useState('');

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCmdOpen((o) => !o);
      } else if (e.key === 'Escape') {
        setCmdOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const toggleDark = () => {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle('dark', next);
  };

  const filteredLinks = quickLinks.filter((l) =>
    l.label.toLowerCase().includes(cmdQuery.toLowerCase())
  );

  return (
    <>
      <header className="h-16 bg-surface border-b border-border px-4 lg:px-6 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onOpenMobile}
            className="lg:hidden p-2 rounded-lg hover:bg-bg text-text"
            aria-label="Open menu"
          >
            <Menu className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={() => setCmdOpen(true)}
            className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg border border-border bg-bg text-muted text-sm hover:text-text"
          >
            <Search className="w-4 h-4" />
            <span>Quick search...</span>
            <kbd className="ml-4 px-1.5 py-0.5 text-[11px] rounded bg-surface border border-border">
              Ctrl+K
            </kbd>
          </button>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={cycleTheme}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-border hover:bg-bg text-text text-xs font-medium capitalize"
            aria-label="Switch theme (Light / Dark / System)"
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

      {cmdOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/40 flex items-start justify-center pt-24 p-4"
          onClick={() => setCmdOpen(false)}
        >
          <div
            className="w-full max-w-md bg-surface border border-border rounded-card shadow-xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-3 border-b border-border flex items-center gap-2">
              <Search className="w-4 h-4 text-muted" />
              <input
                autoFocus
                type="text"
                value={cmdQuery}
                onChange={(e) => setCmdQuery(e.target.value)}
                placeholder="Jump to page..."
                className="w-full bg-transparent text-sm text-text focus:outline-none"
              />
            </div>
            <div className="max-h-64 overflow-y-auto p-2 space-y-1">
              {filteredLinks.map((item) => (
                <button
                  key={item.path}
                  type="button"
                  onClick={() => {
                    navigate(item.path);
                    setCmdOpen(false);
                    setCmdQuery('');
                  }}
                  className="w-full text-left px-3 py-2 rounded-lg text-sm hover:bg-bg text-text"
                >
                  {item.label}
                </button>
              ))}
              {filteredLinks.length === 0 && (
                <p className="px-3 py-4 text-sm text-muted text-center">No matching pages</p>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
