import { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import DataTable from '../components/DataTable';
import { createPurchase, listParties, listPurchases } from '../services/invoiceService';
import { listProducts } from '../services/inventoryService';
import { formatCurrency } from '../utils/formatCurrency';

export default function Purchases() {
  const [purchases, setPurchases] = useState([]);
  const [parties, setParties] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    bill_number: '',
    party_id: '',
    purchase_date: new Date().toISOString().slice(0, 10),
    product_id: '',
    quantity: 1,
    unit_price: '',
    itc_status: 'eligible',
  });

  const load = () => {
    setLoading(true);
    Promise.all([listPurchases({ limit: 100 }), listParties({ limit: 100 }), listProducts({ limit: 100 })])
      .then(([pu, pa, pr]) => {
        setPurchases(pu.purchases || []);
        setParties(pa.parties || []);
        setProducts(pr.products || []);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await createPurchase({
        bill_number: form.bill_number,
        party_id: Number(form.party_id),
        purchase_date: form.purchase_date,
        items: [
          {
            product_id: Number(form.product_id),
            quantity: Number(form.quantity),
            unit_price: form.unit_price !== '' ? Number(form.unit_price) : undefined,
            itc_status: form.itc_status,
          },
        ],
      });
      setShowForm(false);
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  const columns = [
    { key: 'bill_number', label: 'Bill #' },
    { key: 'party_name', label: 'Supplier' },
    { key: 'purchase_date', label: 'Date', render: (r) => String(r.purchase_date).slice(0, 10) },
    { key: 'grand_total', label: 'Total', numeric: true, render: (r) => formatCurrency(r.grand_total) },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-heading font-bold">Purchases</h1>
          <p className="text-sm text-muted">Record supplier bills, increase stock, and track ITC.</p>
        </div>
        <button type="button" onClick={() => setShowForm((s) => !s)} className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-white text-sm font-medium">
          <Plus className="w-4 h-4" /> Record Purchase
        </button>
      </div>

      {error && <div className="p-3 rounded-lg bg-danger/10 text-danger text-sm">{error}</div>}

      {showForm && (
        <form onSubmit={handleCreate} className="bg-surface border border-border rounded-card p-5 shadow-soft grid sm:grid-cols-3 gap-4">
          <input type="text" placeholder="Bill Number *" required value={form.bill_number} onChange={(e) => setForm({ ...form, bill_number: e.target.value })} className="px-3 py-2 rounded-lg border border-border bg-bg text-sm" />
          <select required value={form.party_id} onChange={(e) => setForm({ ...form, party_id: e.target.value })} className="px-3 py-2 rounded-lg border border-border bg-bg text-sm">
            <option value="">Select Supplier...</option>
            {parties.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
          <input type="date" required value={form.purchase_date} onChange={(e) => setForm({ ...form, purchase_date: e.target.value })} className="px-3 py-2 rounded-lg border border-border bg-bg text-sm" />
          <select required value={form.product_id} onChange={(e) => setForm({ ...form, product_id: e.target.value })} className="px-3 py-2 rounded-lg border border-border bg-bg text-sm">
            <option value="">Select Product...</option>
            {products.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
          <input type="number" min="0.001" step="0.001" placeholder="Quantity *" required value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} className="px-3 py-2 rounded-lg border border-border bg-bg text-sm" />
          <select value={form.itc_status} onChange={(e) => setForm({ ...form, itc_status: e.target.value })} className="px-3 py-2 rounded-lg border border-border bg-bg text-sm">
            <option value="eligible">ITC Eligible</option>
            <option value="ineligible">ITC Ineligible</option>
            <option value="under_review">Under Review</option>
          </select>
          <div className="sm:col-span-3 flex justify-end gap-2">
            <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 rounded-lg border border-border text-sm">Cancel</button>
            <button type="submit" className="px-4 py-2 rounded-lg bg-primary text-white text-sm">Save Purchase</button>
          </div>
        </form>
      )}

      <DataTable columns={columns} data={purchases} loading={loading} searchPlaceholder="Search purchases..." />
    </div>
  );
}
