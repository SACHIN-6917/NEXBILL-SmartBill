import { useEffect, useState } from 'react';
import { KeyRound, Plus, UserX } from 'lucide-react';
import DataTable from '../components/DataTable';
import { createUser, deactivateUser, listUsers, resetUserPassword } from '../services/userService';

export default function Users() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ full_name: '', email: '', password: '', role: 'Staff' });
  const [saving, setSaving] = useState(false);

  const load = () => {
    setLoading(true);
    listUsers()
      .then((res) => setUsers(res.users || []))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      await createUser(form);
      setForm({ full_name: '', email: '', password: '', role: 'Staff' });
      setShowForm(false);
      load();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDeactivate = async (id) => {
    if (!window.confirm('Deactivate this user account?')) return;
    try {
      await deactivateUser(id);
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleResetPassword = async (id) => {
    const temp = window.prompt('Enter temporary password (min 8 characters):');
    if (!temp) return;
    if (temp.length < 8) {
      setError('Temporary password must be at least 8 characters.');
      return;
    }
    try {
      await resetUserPassword(id, temp);
      alert('Password reset. User must change it on next login.');
    } catch (err) {
      setError(err.message);
    }
  };

  const columns = [
    { key: 'full_name', label: 'Name' },
    { key: 'email', label: 'Email' },
    { key: 'role', label: 'Role' },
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
      render: (r) => (
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => handleResetPassword(r.id)}
            className="inline-flex items-center gap-1 text-xs text-primary hover:underline"
          >
            <KeyRound className="w-3.5 h-3.5" /> Reset password
          </button>
          {r.is_active && (
            <button
              type="button"
              onClick={() => handleDeactivate(r.id)}
              className="inline-flex items-center gap-1 text-xs text-danger hover:underline"
            >
              <UserX className="w-3.5 h-3.5" /> Deactivate
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-heading font-bold">Users</h1>
          <p className="text-sm text-muted">Manage Admin and Staff accounts.</p>
        </div>
        <button
          type="button"
          onClick={() => setShowForm((s) => !s)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-white text-sm font-medium hover:bg-blue-700"
        >
          <Plus className="w-4 h-4" /> Add User
        </button>
      </div>

      {error && <div className="p-3 rounded-lg bg-danger/10 text-danger text-sm">{error}</div>}

      {showForm && (
        <form onSubmit={handleCreate} className="bg-surface border border-border rounded-card p-5 shadow-soft grid sm:grid-cols-2 gap-4">
          <input
            type="text"
            placeholder="Full Name"
            value={form.full_name}
            onChange={(e) => setForm({ ...form, full_name: e.target.value })}
            required
            className="px-3 py-2 rounded-lg border border-border bg-bg text-sm"
          />
          <input
            type="email"
            placeholder="Email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            required
            className="px-3 py-2 rounded-lg border border-border bg-bg text-sm"
          />
          <input
            type="password"
            placeholder="Password (min 8 chars)"
            minLength={8}
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            required
            className="px-3 py-2 rounded-lg border border-border bg-bg text-sm"
          />
          <select
            value={form.role}
            onChange={(e) => setForm({ ...form, role: e.target.value })}
            className="px-3 py-2 rounded-lg border border-border bg-bg text-sm"
          >
            <option value="Staff">Staff</option>
            <option value="Admin">Admin</option>
          </select>
          <div className="sm:col-span-2 flex justify-end gap-2">
            <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 rounded-lg border border-border text-sm">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="px-4 py-2 rounded-lg bg-primary text-white text-sm">
              {saving ? 'Creating...' : 'Create User'}
            </button>
          </div>
        </form>
      )}

      <DataTable columns={columns} data={users} loading={loading} searchPlaceholder="Search users..." />
    </div>
  );
}
