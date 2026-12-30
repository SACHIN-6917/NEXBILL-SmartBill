import { useState } from 'react';
import { motion } from 'framer-motion';

const views = [
  { id: 'Sales', title: 'Sales Overview', metric: '₹1,25,000', sub: 'Issued invoices this month (Sample Data)' },
  { id: 'Stock', title: 'Inventory Status', metric: '142 Units', sub: '3 items below reorder level (Sample Data)' },
  { id: 'Expenses', title: 'Expense Tracking', metric: '₹18,500', sub: 'Rent, Utilities & Logistics (Sample Data)' },
  { id: 'GST', title: 'Monthly GST Estimate', metric: '₹14,200', sub: 'Output tax minus eligible ITC (Sample Data)' },
];

export default function ProductTourSection() {
  const [active, setActive] = useState(0);
  const current = views[active];

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 py-16">
      <div className="grid lg:grid-cols-2 gap-10 items-start">
        <div className="space-y-4">
          <h2 className="font-heading text-3xl font-bold text-[#0B1220]">Interactive Product Tour</h2>
          <p className="text-sm text-[#5B6577]">Select a view to inspect how SmartBill organizes your daily operations.</p>
          <div className="space-y-2.5">
            {views.map((v, idx) => (
              <button
                key={v.id}
                type="button"
                onClick={() => setActive(idx)}
                className={`w-full text-left p-4 rounded-2xl border transition-colors ${
                  active === idx
                    ? 'bg-[#059669]/5 border-[#059669] text-[#0B1220]'
                    : 'bg-white border-[#E6EAF0] text-[#5B6577] hover:text-[#0B1220]'
                }`}
              >
                <p className="font-heading font-semibold text-sm">{v.id} — {v.title}</p>
              </button>
            ))}
          </div>
        </div>

        <motion.div
          key={current.id}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22 }}
          className="lg:sticky lg:top-24 bg-[#F8FAFC] border border-[#E6EAF0] rounded-2xl p-8 shadow-sm space-y-3"
        >
          <span className="text-xs font-semibold text-[#4F46E5] uppercase tracking-wider">Sample Data</span>
          <h3 className="font-heading text-2xl font-bold text-[#0B1220]">{current.title}</h3>
          <p className="font-heading text-4xl font-extrabold text-[#059669] tabular-nums">{current.metric}</p>
          <p className="text-sm text-[#5B6577]">{current.sub}</p>
        </motion.div>
      </div>
    </section>
  );
}
