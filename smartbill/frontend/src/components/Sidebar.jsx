import { NavLink } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  LayoutDashboard,
  FilePlus2,
  FileText,
  TrendingUp,
  ShoppingCart,
  Boxes,
  Users,
  Receipt,
  Percent,
  BarChart3,
  Newspaper,
  Landmark,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

const navItems = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/billing', label: 'Billing', icon: FilePlus2 },
  { to: '/invoices', label: 'Invoices', icon: FileText },
  { to: '/sales', label: 'Sales', icon: TrendingUp },
  { to: '/purchases', label: 'Purchases', icon: ShoppingCart },
  { to: '/inventory', label: 'Inventory', icon: Boxes },
  { to: '/parties', label: 'Parties', icon: Users },
  { to: '/expenses', label: 'Expenses', icon: Receipt },
  { to: '/gst-summary', label: 'GST Summary', icon: Percent },
  { to: '/profit-loss', label: 'Profit & Loss', icon: BarChart3 },
  { to: '/gst-news', label: 'GST News', icon: Newspaper },
  { to: '/schemes', label: 'Schemes', icon: Landmark },
];

export default function Sidebar({ collapsed, onToggle, mobileOpen, onCloseMobile }) {
  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-30 lg:hidden no-print"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <motion.aside
        initial={false}
        animate={{ width: collapsed ? 76 : 248 }}
        transition={{ duration: 0.2 }}
        className={`fixed lg:static inset-y-0 left-0 z-40 bg-navy text-white flex flex-col shrink-0 transition-transform lg:translate-x-0 no-print ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="h-16 px-4 flex items-center justify-between border-b border-white/10">
          {!collapsed && (
            <span className="font-heading font-bold text-lg tracking-tight">
              Smart<span className="text-gold">Bill</span>
            </span>
          )}
          <button
            type="button"
            onClick={onToggle}
            className="hidden lg:inline-flex p-1.5 rounded-lg hover:bg-white/10 text-white/80"
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto" aria-label="Main navigation">
          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              onClick={onCloseMobile}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-primary text-white shadow-sm'
                    : 'text-white/75 hover:bg-white/10 hover:text-white'
                }`
              }
            >
              <Icon className="w-4 h-4 shrink-0" />
              {!collapsed && <span className="truncate">{label}</span>}
            </NavLink>
          ))}
        </nav>
      </motion.aside>
    </>
  );
}
