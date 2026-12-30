import { useEffect, useState } from 'react';
import { ExternalLink } from 'lucide-react';
import { listSchemes } from '../services/reportService';

export default function Schemes() {
  const [items, setItems] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    listSchemes()
      .then((res) => setItems(res.schemes || []))
      .catch((err) => setError(err.message));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-heading font-bold">MSME & Govt Schemes</h1>
        <p className="text-sm text-muted">Verified government schemes for businesses.</p>
      </div>
      {error && <div className="p-3 rounded-lg bg-danger/10 text-danger text-sm">{error}</div>}
      {items.length === 0 ? (
        <div className="bg-surface border border-border rounded-card p-8 text-center text-sm text-muted">No schemes published yet.</div>
      ) : (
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
      )}
    </div>
  );
}
