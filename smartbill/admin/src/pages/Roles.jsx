import { Shield } from 'lucide-react';

const systemRoles = [
  {
    name: 'Admin',
    description: 'Full administrative access to users, business settings, products, GST rates, reports, news, and schemes.',
  },
  {
    name: 'Staff',
    description: 'Operational access to billing, invoices, purchases, parties, inventory, expenses, and read-only reports/news/schemes.',
  },
];

export default function Roles() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-heading font-bold">Roles</h1>
        <p className="text-sm text-muted">
          System roles are seeded in PostgreSQL (<code>Admin</code> and <code>Staff</code>). No separate <code>/api/roles</code> endpoint is exposed.
        </p>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        {systemRoles.map((role) => (
          <div key={role.name} className="bg-surface border border-border rounded-card p-5 shadow-soft">
            <div className="flex items-center gap-2 mb-2">
              <Shield className="w-5 h-5 text-primary" />
              <h2 className="font-heading font-semibold text-lg">{role.name}</h2>
            </div>
            <p className="text-sm text-muted">{role.description}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
