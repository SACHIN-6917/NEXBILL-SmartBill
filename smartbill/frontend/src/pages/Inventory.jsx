import { useEffect, useState } from 'react';
import DataTable from '../components/DataTable';
import { adjustStock, listInventory } from '../services/inventoryService';

export default function Inventory() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [form, setForm] = useState({ product_id: '', quantity: '', reason: '' });

  const load = () => {
    setLoading(true);
    listInventory()
      .then((res) => setItems(res.inventory || []))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const handleAdjust = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await adjustStock({
        product_id: Number(form.product_id),
        quantity: Number(form.quantity),
        reason: form.reason,
      });
      setForm({ product_id: '', quantity: '', reason: '' });
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  const columns = [
    { key: 'name', label: 'Product' },
    { key: 'sku', label: 'SKU' },
    { key: 'hsn_sac_code', label: 'HSN/SAC' },
    { key: 'current_stock', label: 'Stock', numeric: true },
    { key: 'reorder_level', label: 'Reorder Level', numeric: true },
    {
      key: 'is_low_stock',
      label: 'Status',
      render: (r) => (
        <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${r.is_low_stock ? 'bg-danger/10 text-danger' : 'bg-success/10 text-success'}`}>
          {r.is_low_stock ? 'Low Stock' : 'OK'}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-heading font-bold">Inventory</h1>
        <p className="text-sm text-muted">Current stock levels and manual adjustments.</p>
      </div>
      {error && <div className="p-3 rounded-lg bg-danger/10 text-danger text-sm">{error}</div>}

      <form onSubmit={handleAdjust} className="bg-surface border border-border rounded-card p-5 shadow-soft grid sm:grid-cols-4 gap-3 items-end">
        <div>
          <label className="block text-xs text-muted mb-1">Product *</label>
          <select required value={form.product_id} onChange={(e) => setForm({ ...form, product_id: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-border bg-bg text-sm">
            <option value="">Select product...</option>
            {items.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-xs text-muted mb-1">Qty (+/-) *</label>
          <input type="number" step="0.001" required value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} placeholder="-2 or 5" className="w-full px-3 py-2 rounded-lg border border-border bg-bg text-sm" />
        </div>
        <div>
          <label className="block text-xs text-muted mb-1">Reason *</label>
          <input type="text" required value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} placeholder="Damaged / Audit" className="w-full px-3 py-2 rounded-lg border border-border bg-bg text-sm" />
        </div>
        <button type="submit" className="px-4 py-2 rounded-lg bg-primary text-white text-sm font-medium">Adjust Stock</button>
      </form>

      <DataTable columns={columns} data={items} loading={loading} searchPlaceholder="Search inventory..." />
    </div>
  );
}
