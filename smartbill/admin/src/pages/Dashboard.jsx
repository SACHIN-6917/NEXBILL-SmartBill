import { lazy, Suspense, useEffect, useState } from 'react';
import { IndianRupee, TrendingUp, AlertTriangle, Receipt } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import StatCard from '../components/StatCard';
import {
  getSalesReport,
  getPurchaseReport,
  getExpenseReport,
  getLowStockReport,
  getProfitLossReport,
} from '../services/contentService';

const ThreeDashboardBadge = lazy(() => import('../components/ThreeDashboardBadge'));

export default function Dashboard() {
  const [sales, setSales] = useState(null);
  const [purchases, setPurchases] = useState(null);
  const [expenses, setExpenses] = useState(null);
  const [lowStock, setLowStock] = useState([]);
  const [pl, setPl] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([
      getSalesReport(),
      getPurchaseReport(),
      getExpenseReport(),
      getLowStockReport(),
      getProfitLossReport(),
    ])
      .then(([s, p, e, l, profit]) => {
        setSales(s.report);
        setPurchases(p.report);
        setExpenses(e.report);
        setLowStock(l.low_stock_items || []);
        setPl(profit.report);
      })
      .catch((err) => setError(err.message || 'Failed to load dashboard metrics'));
  }, []);

  const chartData = [
    { name: 'Net Sales', amount: Number(sales?.net_sales_excl_gst || 0) },
    { name: 'Purchases', amount: Number(purchases?.net_purchases_excl_gst || 0) },
    { name: 'Expenses', amount: Number(expenses?.total_expenses || 0) },
    { name: 'Net Profit', amount: Number(pl?.net_profit || 0) },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-heading font-bold">Dashboard</h1>
          <p className="text-sm text-muted">Overview of sales, purchases, expenses, and stock.</p>
        </div>
        <Suspense fallback={<div className="w-12 h-12 rounded-card bg-primary/20" />}>
          <ThreeDashboardBadge />
        </Suspense>
      </div>

      {error && (
        <div className="p-3 rounded-lg bg-danger/10 border border-danger/30 text-danger text-sm">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard title="Net Sales (Excl. GST)" value={sales?.net_sales_excl_gst || 0} isCurrency icon={IndianRupee} accent="teal" delay={0} />
        <StatCard title="Net Profit" value={pl?.net_profit || 0} isCurrency icon={TrendingUp} accent="primary" delay={0.05} />
        <StatCard title="Total Expenses" value={expenses?.total_expenses || 0} isCurrency icon={Receipt} accent="warning" delay={0.1} />
        <StatCard title="Low Stock Items" value={lowStock.length} icon={AlertTriangle} accent="danger" delay={0.15} />
      </div>

      <div className="bg-surface border border-border rounded-card p-5 shadow-soft">
        <h2 className="font-heading font-semibold text-base mb-4">Financial Summary (INR)</h2>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
              <XAxis dataKey="name" stroke="var(--color-muted)" fontSize={12} />
              <YAxis stroke="var(--color-muted)" fontSize={12} />
              <Tooltip />
              <Bar dataKey="amount" fill="#701C35" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
