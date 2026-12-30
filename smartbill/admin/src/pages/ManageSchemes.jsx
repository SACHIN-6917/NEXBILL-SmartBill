import { useEffect, useState } from 'react';
import { ExternalLink, Plus } from 'lucide-react';
import { createScheme, listSchemes } from '../services/contentService';

export default function ManageSchemes() {
  const [items, setItems] = useState([]);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: '', summary: '', eligibility: '', official_link: '', last_verified_date: '' });

  const load = () => {
    listSchemes()
      .then((res) => setItems(res.schemes || []))
      .catch((err) => setError(err.message));
  };

  useEffect(load, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await createScheme(form);
      setShowForm(false);
      setForm({ title: '', summary: '', eligibility: '', official_link: '', last_verified_date: '' });
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-heading font-bold">MSME & Govt Schemes</h1>
          <p className="text-sm text-muted">Curate verified schemes with official links.</p>
        </div>
        <button type="button" onClick={() => setShowForm((s) => !s)} className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-white text-sm font-medium">
          <Plus className="w-4 h-4" /> Add Scheme
        </button>
      </div>

      {error && <div className="p-3 rounded-lg bg-danger/10 text-danger text-sm">{error}</div>}

      {showForm && (
        <form onSubmit={handleCreate} className="bg-surface border border-border rounded-card p-5 shadow-soft space-y-4">
          <input type="text" placeholder="Title *" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-border bg-bg text-sm" />
          <textarea placeholder="Summary *" required rows={3} value={form.summary} onChange={(e) => setForm({ ...form, summary: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-border bg-bg text-sm" />
          <input type="text" placeholder="Eligibility" value={form.eligibility} onChange={(e) => setForm({ ...form, eligibility: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-border bg-bg text-sm" />
          <div className="grid sm:grid-cols-2 gap-4">
            <input type="url" placeholder="Official Link (https://...) *" required value={form.official_link} onChange={(e) => setForm({ ...form, official_link: e.target.value })} className="px-3 py-2 rounded-lg border border-border bg-bg text-sm" />
            <input type="date" required value={form.last_verified_date} onChange={(e) => setForm({ ...form, last_verified_date: e.target.value })} className="px-3 py-2 rounded-lg border border-border bg-bg text-sm" />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 rounded-lg border border-border text-sm">Cancel</button>
            <button type="submit" className="px-4 py-2 rounded-lg bg-primary text-white text-sm">Publish</button>
          </div>
        </form>
      )}

      <div className="space-y-3">
        {items.map((s) => (
          <div key={s.id} className="bg-surface border border-border rounded-card p-5 shadow-soft">
            <div className="flex items-start justify-between gap-4">
              <h2 className="font-heading font-semibold text-base">{s.title}</h2>
              <span className="text-xs text-muted shrink-0">Verified: {s.last_verified_date ? String(s.last_verified_date).slice(0, 10) : '—'}</span>
            </div>
            <p className="text-sm text-muted mt-2">{s.summary}</p>
            {s.official_link && (
              <a href={s.official_link} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs text-primary mt-3 hover:underline">
                Official Portal <ExternalLink className="w-3 h-3" />
              </a>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
