import { ArrowRight } from 'lucide-react';

export default function MoneyFlowSection() {
  const nodes = [
    { label: 'Net Sales (Excl. GST)', value: '₹1,25,000', color: 'border-[#4F46E5]/40 bg-[#4F46E5]/5 text-[#4F46E5]' },
    { label: 'Cost of Goods Sold', value: '- ₹78,000', color: 'border-[#E2E8F0] bg-[#F7F9FC] text-[#0F172A]' },
    { label: 'Business Expenses', value: '- ₹18,500', color: 'border-[#E2E8F0] bg-[#F7F9FC] text-[#0F172A]' },
    { label: 'Estimated Net Profit', value: '₹28,500', color: 'border-[#059669]/40 bg-[#059669]/10 text-[#059669]' },
  ];

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 py-16 space-y-8">
      <div className="text-center max-w-2xl mx-auto space-y-2">
        <h2 className="font-heading text-3xl font-bold text-[#0F172A]">Where Every Rupee Goes</h2>
        <p className="text-sm text-[#64748B]">
          Understand your business finances without depending entirely on someone else's calculations (Sample Data).
        </p>
      </div>

      <div className="flex flex-col md:flex-row items-center justify-center gap-3">
        {nodes.map((n, i) => (
          <div key={n.label} className="flex flex-col md:flex-row items-center gap-3 w-full md:w-auto">
            <div className={`w-full md:w-52 rounded-2xl border p-5 text-center tabular-nums ${n.color}`}>
              <p className="text-xs text-[#64748B]">{n.label}</p>
              <p className="font-heading font-bold text-xl mt-1">{n.value}</p>
            </div>
            {i < nodes.length - 1 && <ArrowRight className="w-5 h-5 text-[#64748B] rotate-90 md:rotate-0 shrink-0" />}
          </div>
        ))}
      </div>
    </section>
  );
}
