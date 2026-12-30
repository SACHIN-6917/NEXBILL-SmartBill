import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiRequest } from '../services/api';

export default function ChangePassword() {
  const navigate = useNavigate();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSaving(true);
    try {
      await apiRequest('/auth/change-password', {
        method: 'POST',
        body: JSON.stringify({ current_password: currentPassword, new_password: newPassword }),
      });
      setSuccess('Password updated successfully.');
      setTimeout(() => navigate('/', { replace: true }), 800);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-md mx-auto p-6">
      <div className="bg-surface border border-border rounded-card p-6 shadow-soft space-y-4">
        <h1 className="font-heading text-xl font-bold">Change Password</h1>
        {error && <div className="p-3 rounded-lg bg-danger/10 text-danger text-sm">{error}</div>}
        {success && <div className="p-3 rounded-lg bg-success/10 text-success text-sm">{success}</div>}
        <form onSubmit={handleSubmit} className="space-y-4">
          <input type="password" placeholder="Current Password" required value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-border bg-bg text-sm" />
          <input type="password" placeholder="New Password (min 8 chars)" minLength={8} required value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-border bg-bg text-sm" />
          <button type="submit" disabled={saving} className="w-full py-2.5 rounded-lg bg-primary text-white text-sm font-medium disabled:opacity-60">
            {saving ? 'Updating...' : 'Update Password'}
          </button>
        </form>
      </div>
    </div>
  );
}
