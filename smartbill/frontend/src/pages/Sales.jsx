import { useEffect, useState } from 'react';
import DataTable from '../components/DataTable';
import { getSalesReport } from '../services/reportService';
import { listInvoices } from '../services/invoiceService';
import { formatCurrency } from '../utils/formatCurrency';

export default function Sales() {
  const [report, setReport] = useState(null);
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([getSalesReport(), listInvoices({ status: 'issued', limit: 100 })])
      .then(([r, inv]) => {
        setReport(r.report);
        setInvoices(inv.invoices || []);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const columns = [
    { key: 'invoice_number', label: 'Invoice #' },
    { key: 'party_name', label: 'Customer' },
    { key: 'invoice_date', label: 'Date', render: (r) => String(r.invoice_date).slice(0, 10) },
    { key: 'subtotal', label: 'Taxable', numeric: true, render: (r) => formatCurrency(r.subtotal) },
    { key: 'grand_total', label: 'Total', numeric: true, render: (r) => formatCurrency(r.grand_total) },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-heading font-bold">Sales</h1>
        <p className="text-sm text-muted">Issued sales invoices and totals.</p>
      </div>
      {error && <div className="p-3 rounded-lg bg-danger/10 text-danger text-sm">{error}</div>}
      {report && (
        <div className="grid sm:grid-cols-3 gap-4 tabular-nums">
          <div className="bg-surface border border-border rounded-card p-4 shadow-soft"><p className="text-xs text-muted">Invoices</p><p className="text-xl font-bold mt-1">{report.invoice_count}</p></div>
          <div className="bg-surface border border-border rounded-card p-4 shadow-soft"><p className="text-xs text-muted">Net Sales (Excl. GST)</p><p className="text-xl font-bold mt-1 text-teal">{formatCurrency(report.net_sales_excl_gst)}</p></div>
          <div className="bg-surface border border-border rounded-card p-4 shadow-soft"><p className="text-xs text-muted">Gross Sales</p><p className="text-xl font-bold mt-1">{formatCurrency(report.gross_sales)}</p></div>
        </div>
      )}
      <DataTable columns={columns} data={invoices} loading={loading} searchPlaceholder="Search sales..." />
    </div>
  );
}
