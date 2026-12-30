import { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import DataTable from '../components/DataTable';
import { createParty, listParties } from '../services/invoiceService';
import { GSTIN_REGEX, STATE_CODE_REGEX } from '../utils/validators';

export default function Parties() {
  const [parties, setParties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', type: 'customer', gstin: '', state_code: '', phone: '' });

  const load = () => {
    setLoading(true);
    listParties({ limit: 100 })
      .then((res) => setParties(res.parties || []))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    if (form.gstin && !GSTIN_REGEX.test(form.gstin.toUpperCase())) {
      setError('Invalid 15-character GSTIN format.');
      return;
    }
    if (!STATE_CODE_REGEX.test(form.state_code)) {
      setError('State code must be 2 digits.');
      return;
    }
    try {
      await createParty({ ...form, gstin: form.gstin ? form.gstin.toUpperCase() : null });
      setShowForm(false);
      setForm({ name: '', type: 'customer', gstin: '', state_code: '', phone: '' });
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  const columns = [
    { key: 'name', label: 'Name' },
    { key: 'type', label: 'Type' },
    { key: 'gstin', label: 'GSTIN' },
    { key: 'state_code', label: 'State' },
    { key: 'phone', label: 'Phone' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-heading font-bold">Parties</h1>
          <p className="text-sm text-muted">Customers and suppliers.</p>
        </div>
        <button type="button" onClick={() => setShowForm((s) => !s)} className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-white text-sm font-medium">
          <Plus className="w-4 h-4" /> Add Party
        </button>
      </div>
      {error && <div className="p-3 rounded-lg bg-danger/10 text-danger text-sm">{error}</div>}
      {showForm && (
        <form onSubmit={handleCreate} className="bg-surface border border-border rounded-card p-5 shadow-soft grid sm:grid-cols-3 gap-4">
          <input type="text" placeholder="Party Name *" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="px-3 py-2 rounded-lg border border-border bg-bg text-sm" />
          <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} className="px-3 py-2 rounded-lg border border-border bg-bg text-sm">
            <option value="customer">Customer</option>
            <option value="supplier">Supplier</option>
            <option value="both">Both</option>
          </select>
          <input type="text" placeholder="State Code (2 digits) *" maxLength={2} required value={form.state_code} onChange={(e) => setForm({ ...form, state_code: e.target.value })} className="px-3 py-2 rounded-lg border border-border bg-bg text-sm" />
          <input type="text" placeholder="GSTIN (optional)" value={form.gstin} onChange={(e) => setForm({ ...form, gstin: e.target.value.toUpperCase() })} className="px-3 py-2 rounded-lg border border-border bg-bg text-sm uppercase" />
          <input type="text" placeholder="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="px-3 py-2 rounded-lg border border-border bg-bg text-sm" />
          <button type="submit" className="px-4 py-2 rounded-lg bg-primary text-white text-sm">Save Party</button>
        </form>
      )}
      <DataTable columns={columns} data={parties} loading={loading} searchPlaceholder="Search parties..." />
    </div>
  );
}
