import { useEffect, useState } from 'react';
import { XCircle } from 'lucide-react';
import DataTable from '../components/DataTable';
import { cancelInvoice, listInvoices } from '../services/invoiceService';
import { formatCurrency } from '../utils/formatCurrency';

export default function Invoices() {
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = () => {
    setLoading(true);
    listInvoices({ limit: 100 })
      .then((res) => setInvoices(res.invoices || []))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const handleCancel = async (id) => {
    if (!window.confirm('Cancel this invoice and restore stock?')) return;
    try {
      await cancelInvoice(id);
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  const columns = [
    { key: 'invoice_number', label: 'Invoice #' },
    { key: 'party_name', label: 'Party' },
    { key: 'invoice_date', label: 'Date', render: (r) => String(r.invoice_date).slice(0, 10) },
    { key: 'grand_total', label: 'Total', numeric: true, render: (r) => formatCurrency(r.grand_total) },
    {
      key: 'status',
      label: 'Status',
      render: (r) => (
        <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${r.status === 'issued' ? 'bg-success/10 text-success' : 'bg-danger/10 text-danger'}`}>
          {r.status}
        </span>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      sortable: false,
      render: (r) =>
        r.status === 'issued' ? (
          <button type="button" onClick={() => handleCancel(r.id)} className="inline-flex items-center gap-1 text-xs text-danger hover:underline">
            <XCircle className="w-3.5 h-3.5" /> Cancel
          </button>
        ) : (
          '—'
        ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-heading font-bold">Invoices</h1>
        <p className="text-sm text-muted">View issued invoices or cancel to restore stock.</p>
      </div>
      {error && <div className="p-3 rounded-lg bg-danger/10 text-danger text-sm">{error}</div>}
      <DataTable columns={columns} data={invoices} loading={loading} searchPlaceholder="Search invoices..." />
    </div>
  );
}
