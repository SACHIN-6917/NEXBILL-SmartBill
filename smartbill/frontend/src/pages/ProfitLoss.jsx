import { useEffect, useState } from 'react';
import { getProfitLossReport } from '../services/reportService';
import { formatCurrency } from '../utils/formatCurrency';

export default function ProfitLoss() {
  const [report, setReport] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    getProfitLossReport()
      .then((res) => setReport(res.report))
      .catch((err) => setError(err.message));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-heading font-bold">Profit & Loss</h1>
        <p className="text-sm text-muted">Net sales (excl. GST) minus weighted-average COGS minus expenses.</p>
      </div>
      {error && <div className="p-3 rounded-lg bg-danger/10 text-danger text-sm">{error}</div>}
      {report && (
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 tabular-nums">
          <div className="bg-surface border border-border rounded-card p-5 shadow-soft"><p className="text-xs text-muted">Net Sales (Excl. GST)</p><p className="text-xl font-bold mt-2">{formatCurrency(report.net_sales_excl_gst)}</p></div>
          <div className="bg-surface border border-border rounded-card p-5 shadow-soft"><p className="text-xs text-muted">COGS (Weighted Avg)</p><p className="text-xl font-bold mt-2">{formatCurrency(report.cogs_weighted_average)}</p></div>
          <div className="bg-surface border border-border rounded-card p-5 shadow-soft"><p className="text-xs text-muted">Total Expenses</p><p className="text-xl font-bold mt-2">{formatCurrency(report.total_expenses)}</p></div>
          <div className="bg-surface border border-border rounded-card p-5 shadow-soft"><p className="text-xs text-muted">Net Profit</p><p className="text-xl font-bold mt-2 text-teal">{formatCurrency(report.net_profit)}</p></div>
        </div>
      )}
    </div>
  );
}
