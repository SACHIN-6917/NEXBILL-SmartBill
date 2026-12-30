import { useEffect, useState } from 'react';
import { ExternalLink } from 'lucide-react';
import { listNews } from '../services/reportService';

export default function GstNews() {
  const [items, setItems] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    listNews()
      .then((res) => setItems(res.news || []))
      .catch((err) => setError(err.message));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-heading font-bold">GST News</h1>
        <p className="text-sm text-muted">Official GST updates and notifications.</p>
      </div>
      {error && <div className="p-3 rounded-lg bg-danger/10 text-danger text-sm">{error}</div>}
      {items.length === 0 ? (
        <div className="bg-surface border border-border rounded-card p-8 text-center text-sm text-muted">No GST news published yet.</div>
      ) : (
        <div className="space-y-3">
          {items.map((n) => (
            <div key={n.id} className="bg-surface border border-border rounded-card p-5 shadow-soft">
              <div className="flex items-start justify-between gap-4">
                <h2 className="font-heading font-semibold text-base">{n.title}</h2>
                <span className="text-xs text-muted shrink-0">Verified: {String(n.last_verified_date).slice(0, 10)}</span>
              </div>
              <p className="text-sm text-muted mt-2">{n.content}</p>
              {n.official_link && (
                <a href={n.official_link} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs text-primary mt-3 hover:underline">
                  Official Source <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
