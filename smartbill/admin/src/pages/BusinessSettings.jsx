import { useEffect, useState } from 'react';
import { getBusinessSettings, saveBusinessSettings } from '../services/contentService';
import { GSTIN_REGEX, STATE_CODE_REGEX } from '../utils/validators';

export default function BusinessSettings() {
  const [form, setForm] = useState({
    business_name: '',
    gstin: '',
    state_code: '',
    address: '',
    phone: '',
    email: '',
    invoice_prefix: 'SB',
    financial_year_start_month: 4,
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    getBusinessSettings()
      .then((res) => {
        if (res.settings) setForm({ ...form, ...res.settings, gstin: res.settings.gstin || '' });
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');

    if (form.gstin && !GSTIN_REGEX.test(form.gstin.toUpperCase())) {
      setError('Invalid 15-character GSTIN format.');
      return;
    }
    if (!STATE_CODE_REGEX.test(form.state_code)) {
      setError('State code must be 2 digits (e.g., 29).');
      return;
    }

    setSaving(true);
    try {
      await saveBusinessSettings({ ...form, gstin: form.gstin ? form.gstin.toUpperCase() : null });
      setMessage('Business settings saved.');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="h-48 bg-surface rounded-card animate-pulse" />;

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-heading font-bold">Business Settings</h1>
        <p className="text-sm text-muted">Configure your company GSTIN, state code, and invoice prefix.</p>
      </div>

      {error && <div className="p-3 rounded-lg bg-danger/10 text-danger text-sm">{error}</div>}
      {message && <div className="p-3 rounded-lg bg-success/10 text-success text-sm">{message}</div>}

      <form onSubmit={handleSubmit} className="bg-surface border border-border rounded-card p-6 shadow-soft space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1">Business Name *</label>
          <input
            type="text"
            required
            value={form.business_name}
            onChange={(e) => setForm({ ...form, business_name: e.target.value })}
            className="w-full px-3 py-2 rounded-lg border border-border bg-bg text-sm"
          />
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">GSTIN</label>
            <input
              type="text"
              value={form.gstin}
              onChange={(e) => setForm({ ...form, gstin: e.target.value.toUpperCase() })}
              placeholder="29ABCDE1234F1Z5"
              className="w-full px-3 py-2 rounded-lg border border-border bg-bg text-sm uppercase"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">State Code *</label>
            <input
              type="text"
              required
              maxLength={2}
              value={form.state_code}
              onChange={(e) => setForm({ ...form, state_code: e.target.value })}
              placeholder="29"
              className="w-full px-3 py-2 rounded-lg border border-border bg-bg text-sm"
            />
          </div>
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Invoice Prefix</label>
            <input
              type="text"
              value={form.invoice_prefix}
              onChange={(e) => setForm({ ...form, invoice_prefix: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-border bg-bg text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">FY Start Month</label>
            <input
              type="number"
              min={1}
              max={12}
              value={form.financial_year_start_month}
              onChange={(e) => setForm({ ...form, financial_year_start_month: Number(e.target.value) })}
              className="w-full px-3 py-2 rounded-lg border border-border bg-bg text-sm"
            />
          </div>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="px-5 py-2.5 rounded-lg bg-primary text-white text-sm font-medium hover:bg-blue-700 disabled:opacity-60"
        >
          {saving ? 'Saving...' : 'Save Settings'}
        </button>
      </form>
    </div>
  );
}
