import { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import DataTable from '../components/DataTable';
import { createGstRate, listGstRates } from '../services/productService';
import { HSN_SAC_REGEX } from '../utils/validators';

export default function GstRates() {
  const [rates, setRates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ hsn_sac_code: '', rate: '', effective_from: '', effective_to: '', source_note: '' });

  const load = () => {
    setLoading(true);
    listGstRates({ limit: 100 })
      .then((res) => setRates(res.gst_rates || []))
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
      await createGstRate({
        ...form,
        rate: Number(form.rate),
        effective_to: form.effective_to || null,
      });
      setShowForm(false);
      setForm({ hsn_sac_code: '', rate: '', effective_from: '', effective_to: '', source_note: '' });
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  const columns = [
    { key: 'hsn_sac_code', label: 'HSN/SAC' },
    { key: 'rate', label: 'Rate (%)', numeric: true, render: (r) => `${r.rate}%` },
    { key: 'effective_from', label: 'Effective From', render: (r) => String(r.effective_from).slice(0, 10) },
    { key: 'effective_to', label: 'Effective To', render: (r) => (r.effective_to ? String(r.effective_to).slice(0, 10) : 'Open-ended') },
    { key: 'source_note', label: 'Source Note' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-heading font-bold">GST Rates</h1>
          <p className="text-sm text-muted">Non-overlapping tax rate periods by HSN/SAC code.</p>
        </div>
        <button type="button" onClick={() => setShowForm((s) => !s)} className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-white text-sm font-medium hover:bg-blue-700">
          <Plus className="w-4 h-4" /> Add Rate
        </button>
      </div>

      {error && <div className="p-3 rounded-lg bg-danger/10 text-danger text-sm">{error}</div>}

      {showForm && (
        <form onSubmit={handleCreate} className="bg-surface border border-border rounded-card p-5 shadow-soft grid sm:grid-cols-2 gap-4">
          <input type="text" placeholder="HSN/SAC (4-8 digits) *" required value={form.hsn_sac_code} onChange={(e) => setForm({ ...form, hsn_sac_code: e.target.value })} className="px-3 py-2 rounded-lg border border-border bg-bg text-sm" />
          <input type="number" min="0" max="100" step="0.01" placeholder="Rate (%) *" required value={form.rate} onChange={(e) => setForm({ ...form, rate: e.target.value })} className="px-3 py-2 rounded-lg border border-border bg-bg text-sm" />
          <input type="date" required value={form.effective_from} onChange={(e) => setForm({ ...form, effective_from: e.target.value })} className="px-3 py-2 rounded-lg border border-border bg-bg text-sm" />
          <input type="date" value={form.effective_to} onChange={(e) => setForm({ ...form, effective_to: e.target.value })} className="px-3 py-2 rounded-lg border border-border bg-bg text-sm" />
          <input type="text" placeholder="Source Note *" required value={form.source_note} onChange={(e) => setForm({ ...form, source_note: e.target.value })} className="sm:col-span-2 px-3 py-2 rounded-lg border border-border bg-bg text-sm" />
          <div className="sm:col-span-2 flex justify-end gap-2">
            <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 rounded-lg border border-border text-sm">Cancel</button>
            <button type="submit" className="px-4 py-2 rounded-lg bg-primary text-white text-sm">Save Rate</button>
          </div>
        </form>
      )}

      <DataTable columns={columns} data={rates} loading={loading} searchPlaceholder="Search HSN/SAC..." />
    </div>
  );
}
