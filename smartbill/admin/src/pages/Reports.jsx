import { useEffect, useState } from 'react';
import { getGstSummary, getProfitLossReport, getLowStockReport } from '../services/contentService';
import { formatINR } from '../utils/validators';

export default function Reports() {
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [gst, setGst] = useState(null);
  const [pl, setPl] = useState(null);
  const [lowStock, setLowStock] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    setError('');
    Promise.all([getGstSummary(year, month), getProfitLossReport(), getLowStockReport()])
      .then(([g, p, l]) => {
        setGst(g);
        setPl(p.report);
        setLowStock(l.low_stock_items || []);
      })
      .catch((err) => setError(err.message));
  }, [year, month]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-heading font-bold">Reports</h1>
          <p className="text-sm text-muted">Monthly GST estimate, Profit & Loss, and Low Stock.</p>
        </div>
        <div className="flex items-center gap-2">
          <input type="number" value={year} onChange={(e) => setYear(Number(e.target.value))} className="w-24 px-3 py-1.5 rounded-lg border border-border bg-surface text-sm" />
          <select value={month} onChange={(e) => setMonth(Number(e.target.value))} className="px-3 py-1.5 rounded-lg border border-border bg-surface text-sm">
            {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
              <option key={m} value={m}>Month {m}</option>
            ))}
          </select>
        </div>
      </div>

      {error && <div className="p-3 rounded-lg bg-danger/10 text-danger text-sm">{error}</div>}

      {gst && (
        <div className="bg-surface border border-border rounded-card p-5 shadow-soft space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-heading font-semibold text-lg">Monthly GST Summary</h2>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-warning/10 text-warning">ESTIMATE ONLY</span>
          </div>
          <p className="text-xs text-muted">{gst.disclaimer}</p>
          <div className="grid sm:grid-cols-3 gap-4 pt-2 text-sm tabular-nums">
            <div className="p-3 rounded-lg bg-bg">
              <p className="text-muted text-xs mb-1">Output Tax</p>
              <p>CGST: {formatINR(gst.output_tax.cgst)}</p>
              <p>SGST: {formatINR(gst.output_tax.sgst)}</p>
              <p>IGST: {formatINR(gst.output_tax.igst)}</p>
            </div>
            <div className="p-3 rounded-lg bg-bg">
              <p className="text-muted text-xs mb-1">Eligible ITC</p>
              <p>CGST: {formatINR(gst.eligible_itc.cgst)}</p>
              <p>SGST: {formatINR(gst.eligible_itc.sgst)}</p>
              <p>IGST: {formatINR(gst.eligible_itc.igst)}</p>
            </div>
            <div className="p-3 rounded-lg bg-teal/10">
              <p className="text-teal text-xs font-medium mb-1">Estimated Net Payable</p>
              <p>CGST: {formatINR(gst.estimated_net_payable.cgst)}</p>
              <p>SGST: {formatINR(gst.estimated_net_payable.sgst)}</p>
              <p>IGST: {formatINR(gst.estimated_net_payable.igst)}</p>
              <p className="font-bold mt-1">Total: {formatINR(gst.estimated_net_payable.total)}</p>
            </div>
          </div>
        </div>
      )}

      {pl && (
        <div className="bg-surface border border-border rounded-card p-5 shadow-soft">
          <h2 className="font-heading font-semibold text-lg mb-3">Profit & Loss</h2>
          <div className="grid sm:grid-cols-4 gap-4 text-sm tabular-nums">
            <div><p className="text-muted text-xs">Net Sales (Excl. GST)</p><p className="font-semibold text-base">{formatINR(pl.net_sales_excl_gst)}</p></div>
            <div><p className="text-muted text-xs">COGS (Weighted Avg)</p><p className="font-semibold text-base">{formatINR(pl.cogs_weighted_average)}</p></div>
            <div><p className="text-muted text-xs">Expenses</p><p className="font-semibold text-base">{formatINR(pl.total_expenses)}</p></div>
            <div><p className="text-muted text-xs">Net Profit</p><p className="font-bold text-base text-teal">{formatINR(pl.net_profit)}</p></div>
          </div>
        </div>
      )}

      <div className="bg-surface border border-border rounded-card p-5 shadow-soft">
        <h2 className="font-heading font-semibold text-lg mb-3">Low Stock Items ({lowStock.length})</h2>
        {lowStock.length === 0 ? (
          <p className="text-sm text-muted">All active products are above reorder level.</p>
        ) : (
          <ul className="divide-y divide-border text-sm">
            {lowStock.map((item) => (
              <li key={item.id} className="py-2 flex justify-between tabular-nums">
                <span>{item.name} ({item.sku || 'No SKU'})</span>
                <span className="text-danger font-medium">{item.current_stock} / {item.reorder_level} {item.unit}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
