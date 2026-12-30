import { lazy, Suspense, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { AlertTriangle, IndianRupee, Receipt, ShoppingCart, TrendingUp } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import {
  getSalesReport,
  getPurchaseReport,
  getExpenseReport,
  getGstSummary,
  getLowStockReport,
} from '../services/reportService';
import { formatCurrency } from '../utils/formatCurrency';

const ThreeLedgerScene = lazy(() => import('../components/ThreeLedgerScene'));

export default function Dashboard() {
  const now = new Date();
  const [sales, setSales] = useState(null);
  const [purchases, setPurchases] = useState(null);
  const [expenses, setExpenses] = useState(null);
  const [gst, setGst] = useState(null);
  const [lowStock, setLowStock] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([
      getSalesReport(),
      getPurchaseReport(),
      getExpenseReport(),
      getGstSummary(now.getFullYear(), now.getMonth() + 1),
      getLowStockReport(),
    ])
      .then(([s, p, e, g, l]) => {
        setSales(s.report);
        setPurchases(p.report);
        setExpenses(e.report);
        setGst(g);
        setLowStock(l.low_stock_items || []);
      })
      .catch((err) => setError(err.message || 'Failed to load dashboard'));
  }, []);

  const chartData = [
    { name: 'Sales', amount: Number(sales?.net_sales_excl_gst || 0) },
    { name: 'Purchases', amount: Number(purchases?.net_purchases_excl_gst || 0) },
    { name: 'Expenses', amount: Number(expenses?.total_expenses || 0) },
  ];

  const cards = [
    { title: 'Net Sales (Excl. GST)', value: formatCurrency(sales?.net_sales_excl_gst), icon: TrendingUp, color: 'text-teal bg-teal/10' },
    { title: 'Net Purchases', value: formatCurrency(purchases?.net_purchases_excl_gst), icon: ShoppingCart, color: 'text-primary bg-primary/10' },
    { title: 'Total Expenses', value: formatCurrency(expenses?.total_expenses), icon: Receipt, color: 'text-warning bg-warning/10' },
    { title: 'Est. GST Payable (Estimate)', value: formatCurrency(gst?.estimated_net_payable?.total), icon: IndianRupee, color: 'text-primary bg-primary/10' },
  ];

  return (
    <div className="space-y-6">
      <div className="grid lg:grid-cols-3 gap-4 items-stretch">
        <div className="lg:col-span-2 bg-surface border border-border rounded-card p-6 shadow-soft flex flex-col justify-center">
          <h1 className="text-2xl font-heading font-bold">Welcome to SmartBill</h1>
          <p className="text-sm text-muted mt-1">
            Monitor sales, purchases, expenses, estimated GST, and low-stock alerts in real time.
          </p>
        </div>
        <div className="h-36 lg:h-auto rounded-card overflow-hidden border border-border shadow-soft">
          <Suspense fallback={<div className="w-full h-full bg-gradient-to-br from-navy to-teal/60" />}>
            <ThreeLedgerScene />
          </Suspense>
        </div>
      </div>

      {error && <div className="p-3 rounded-lg bg-danger/10 text-danger text-sm">{error}</div>}

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {cards.map((c, idx) => (
          <motion.div
            key={c.title}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2, delay: idx * 0.05 }}
            className="bg-surface border border-border rounded-card p-5 shadow-soft"
          >
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium text-muted">{c.title}</p>
              <div className={`p-2 rounded-lg ${c.color}`}>
                <c.icon className="w-4 h-4" />
              </div>
            </div>
            <p className="mt-3 text-xl font-heading font-bold tabular-nums">{c.value}</p>
          </motion.div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 bg-surface border border-border rounded-card p-5 shadow-soft">
          <h2 className="font-heading font-semibold text-base mb-4">Monthly Overview (INR)</h2>
          <div className="h-64">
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

        <div className="bg-surface border border-border rounded-card p-5 shadow-soft">
          <div className="flex items-center gap-2 mb-3">
            <AlertTriangle className="w-4 h-4 text-danger" />
            <h2 className="font-heading font-semibold text-base">Low Stock Alerts ({lowStock.length})</h2>
          </div>
          {lowStock.length === 0 ? (
            <p className="text-sm text-muted">All products are above reorder level.</p>
          ) : (
            <ul className="divide-y divide-border text-sm max-h-60 overflow-y-auto">
              {lowStock.map((item) => (
                <li key={item.id} className="py-2 flex justify-between tabular-nums">
                  <span className="truncate pr-2">{item.name}</span>
                  <span className="text-danger font-medium shrink-0">{item.current_stock} {item.unit}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
