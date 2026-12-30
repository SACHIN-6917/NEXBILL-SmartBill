import { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import DataTable from '../components/DataTable';
import { createExpense, listExpenseCategories, listExpenses } from '../services/reportService';
import { formatCurrency } from '../utils/formatCurrency';

export default function Expenses() {
  const [expenses, setExpenses] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ category_id: '', expense_date: new Date().toISOString().slice(0, 10), amount: '', description: '' });

  const load = () => {
    setLoading(true);
    Promise.all([listExpenses({ limit: 100 }), listExpenseCategories()])
      .then(([ex, cat]) => {
        setExpenses(ex.expenses || []);
        setCategories(cat.categories || []);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await createExpense({ ...form, category_id: Number(form.category_id), amount: Number(form.amount) });
      setShowForm(false);
      setForm({ category_id: '', expense_date: new Date().toISOString().slice(0, 10), amount: '', description: '' });
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  const columns = [
    { key: 'expense_date', label: 'Date', render: (r) => String(r.expense_date).slice(0, 10) },
    { key: 'category_name', label: 'Category' },
    { key: 'description', label: 'Description' },
    { key: 'amount', label: 'Amount', numeric: true, render: (r) => formatCurrency(r.amount) },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-heading font-bold">Expenses</h1>
          <p className="text-sm text-muted">Track business operating expenses.</p>
        </div>
        <button type="button" onClick={() => setShowForm((s) => !s)} className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-white text-sm font-medium">
          <Plus className="w-4 h-4" /> Add Expense
        </button>
      </div>
      {error && <div className="p-3 rounded-lg bg-danger/10 text-danger text-sm">{error}</div>}
      {showForm && (
        <form onSubmit={handleCreate} className="bg-surface border border-border rounded-card p-5 shadow-soft grid sm:grid-cols-4 gap-3">
          <select required value={form.category_id} onChange={(e) => setForm({ ...form, category_id: e.target.value })} className="px-3 py-2 rounded-lg border border-border bg-bg text-sm">
            <option value="">Category *</option>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <input type="date" required value={form.expense_date} onChange={(e) => setForm({ ...form, expense_date: e.target.value })} className="px-3 py-2 rounded-lg border border-border bg-bg text-sm" />
          <input type="number" min="0.01" step="0.01" placeholder="Amount *" required value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} className="px-3 py-2 rounded-lg border border-border bg-bg text-sm" />
          <input type="text" placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="px-3 py-2 rounded-lg border border-border bg-bg text-sm" />
          <div className="sm:col-span-4 flex justify-end"><button type="submit" className="px-4 py-2 rounded-lg bg-primary text-white text-sm">Save Expense</button></div>
        </form>
      )}
      <DataTable columns={columns} data={expenses} loading={loading} searchPlaceholder="Search expenses..." />
    </div>
  );
}
