import { useEffect, useState } from 'react';
import { getGstSummary } from '../services/reportService';
import { formatCurrency } from '../utils/formatCurrency';

export default function GstSummary() {
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    setError('');
    getGstSummary(year, month)
      .then(setData)
      .catch((err) => setError(err.message));
  }, [year, month]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-heading font-bold">GST Summary (Estimate)</h1>
          <p className="text-sm text-muted">Monthly CGST, SGST, and IGST output tax vs eligible ITC.</p>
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

      {data && (
        <div className="bg-surface border border-border rounded-card p-6 shadow-soft space-y-4">
          <div className="flex items-center justify-between">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-warning/10 text-warning">ESTIMATE ONLY</span>
            <span className="text-xs text-muted">{data.disclaimer}</span>
          </div>
          <div className="grid sm:grid-cols-3 gap-4 text-sm tabular-nums">
            <div className="p-4 rounded-lg bg-bg">
              <p className="text-xs text-muted mb-2">Output Tax</p>
              <p>CGST: {formatCurrency(data.output_tax.cgst)}</p>
              <p>SGST: {formatCurrency(data.output_tax.sgst)}</p>
              <p>IGST: {formatCurrency(data.output_tax.igst)}</p>
            </div>
            <div className="p-4 rounded-lg bg-bg">
              <p className="text-xs text-muted mb-2">Eligible ITC</p>
              <p>CGST: {formatCurrency(data.eligible_itc.cgst)}</p>
              <p>SGST: {formatCurrency(data.eligible_itc.sgst)}</p>
              <p>IGST: {formatCurrency(data.eligible_itc.igst)}</p>
            </div>
            <div className="p-4 rounded-lg bg-teal/10">
              <p className="text-xs text-teal font-medium mb-2">Estimated Net Payable</p>
              <p>CGST: {formatCurrency(data.estimated_net_payable.cgst)}</p>
              <p>SGST: {formatCurrency(data.estimated_net_payable.sgst)}</p>
              <p>IGST: {formatCurrency(data.estimated_net_payable.igst)}</p>
              <p className="font-bold mt-2">Total: {formatCurrency(data.estimated_net_payable.total)}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
