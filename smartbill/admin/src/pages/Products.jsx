import { useEffect, useState } from 'react';
import { Plus, Ban } from 'lucide-react';
import DataTable from '../components/DataTable';
import { createProduct, deactivateProduct, listProducts } from '../services/productService';
import { formatINR, HSN_SAC_REGEX } from '../utils/validators';

export default function Products() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', sku: '', hsn_sac_code: '', unit: 'PCS', sale_price: '', purchase_price: '', reorder_level: '0' });

  const load = () => {
    setLoading(true);
    listProducts({ limit: 100, include_inactive: 'true' })
      .then((res) => setProducts(res.products || []))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    if (!HSN_SAC_REGEX.test(form.hsn_sac_code)) {
      setError('HSN/SAC code must be 4 to 8 digits.');
      return;
    }
    try {
      await createProduct({
        ...form,
        sale_price: Number(form.sale_price),
        purchase_price: Number(form.purchase_price || 0),
        reorder_level: Number(form.reorder_level || 0),
      });
      setShowForm(false);
      setForm({ name: '', sku: '', hsn_sac_code: '', unit: 'PCS', sale_price: '', purchase_price: '', reorder_level: '0' });
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDeactivate = async (id) => {
    if (!window.confirm('Deactivate this product?')) return;
    try {
      await deactivateProduct(id);
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  const columns = [
    { key: 'name', label: 'Product' },
    { key: 'sku', label: 'SKU' },
    { key: 'hsn_sac_code', label: 'HSN/SAC' },
    { key: 'sale_price', label: 'Sale Price', numeric: true, render: (r) => formatINR(r.sale_price) },
    { key: 'current_stock', label: 'Stock', numeric: true },
    {
      key: 'is_active',
      label: 'Status',
      render: (r) => (
        <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${r.is_active ? 'bg-success/10 text-success' : 'bg-danger/10 text-danger'}`}>
          {r.is_active ? 'Active' : 'Inactive'}
        </span>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      sortable: false,
      render: (r) =>
        r.is_active ? (
          <button type="button" onClick={() => handleDeactivate(r.id)} className="inline-flex items-center gap-1 text-xs text-danger hover:underline">
            <Ban className="w-3.5 h-3.5" /> Deactivate
          </button>
        ) : (
          '—'
        ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-heading font-bold">Products</h1>
          <p className="text-sm text-muted">Manage catalog, HSN/SAC codes, and pricing.</p>
        </div>
        <button type="button" onClick={() => setShowForm((s) => !s)} className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-white text-sm font-medium hover:bg-blue-700">
          <Plus className="w-4 h-4" /> Add Product
        </button>
      </div>

      {error && <div className="p-3 rounded-lg bg-danger/10 text-danger text-sm">{error}</div>}

      {showForm && (
        <form onSubmit={handleCreate} className="bg-surface border border-border rounded-card p-5 shadow-soft grid sm:grid-cols-3 gap-4">
          <input type="text" placeholder="Product Name *" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="px-3 py-2 rounded-lg border border-border bg-bg text-sm" />
          <input type="text" placeholder="SKU" value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} className="px-3 py-2 rounded-lg border border-border bg-bg text-sm" />
          <input type="text" placeholder="HSN/SAC (4-8 digits) *" required value={form.hsn_sac_code} onChange={(e) => setForm({ ...form, hsn_sac_code: e.target.value })} className="px-3 py-2 rounded-lg border border-border bg-bg text-sm" />
          <input type="number" min="0" step="0.01" placeholder="Sale Price *" required value={form.sale_price} onChange={(e) => setForm({ ...form, sale_price: e.target.value })} className="px-3 py-2 rounded-lg border border-border bg-bg text-sm" />
          <input type="number" min="0" step="0.01" placeholder="Purchase Price" value={form.purchase_price} onChange={(e) => setForm({ ...form, purchase_price: e.target.value })} className="px-3 py-2 rounded-lg border border-border bg-bg text-sm" />
          <input type="number" min="0" step="0.001" placeholder="Reorder Level" value={form.reorder_level} onChange={(e) => setForm({ ...form, reorder_level: e.target.value })} className="px-3 py-2 rounded-lg border border-border bg-bg text-sm" />
          <div className="sm:col-span-3 flex justify-end gap-2">
            <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 rounded-lg border border-border text-sm">Cancel</button>
            <button type="submit" className="px-4 py-2 rounded-lg bg-primary text-white text-sm">Save Product</button>
          </div>
        </form>
      )}

      <DataTable columns={columns} data={products} loading={loading} searchPlaceholder="Search products..." />
    </div>
  );
}
