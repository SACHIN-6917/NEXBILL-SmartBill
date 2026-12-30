import { motion } from 'framer-motion';
import { BarChart3, Boxes, FileSpreadsheet, Landmark, Printer, TrendingUp } from 'lucide-react';

const modules = [
  {
    code: 'A. Smart GST Billing',
    title: 'GST & Non-GST Invoices',
    desc: 'Automatic CGST, SGST, IGST, discounts, invoice history, and clean A4 printing.',
    icon: Printer,
    span: 'lg:col-span-2',
    mini: 'SB/2026-2027/0042 · Issued · A4 Ready',
  },
  {
    code: 'B. Smart Inventory',
    title: 'Row-Locked Stock',
    desc: 'Product catalog, low-stock alerts, purchase/sale updates, and movement history.',
    icon: Boxes,
    span: '',
    mini: 'Stock: 10 PCS · Reorder: 2',
  },
  {
    code: 'C. Financial Transparency',
    title: 'Sales, Purchases & Expenses',
    desc: 'Every rupee tracked with clear P&L and transaction history.',
    icon: TrendingUp,
    span: '',
    mini: 'Net Profit = Sales - COGS - Expenses',
  },
  {
    code: 'D. GST Management',
    title: 'Monthly GST Summary',
    desc: 'Output tax vs eligible ITC breakdown by CGST, SGST, and IGST.',
    icon: FileSpreadsheet,
    span: 'lg:col-span-2',
    mini: 'Output Tax - Eligible ITC = Est. Payable',
  },
  {
    code: 'E. GST News & Schemes',
    title: 'Verified Updates',
    desc: 'Latest GST notifications and MSME schemes with official links.',
    icon: Landmark,
    span: '',
    mini: 'Official Portal Links Included',
  },
  {
    code: 'F. Business Analytics',
    title: 'Operational Reports',
    desc: 'Monthly sales, purchase, expense, low-stock, and P&L reports.',
    icon: BarChart3,
    span: 'lg:col-span-2',
    mini: 'Sales · Purchases · Expenses · P&L',
  },
];

export default function FeaturesBentoSection() {
  return (
    <section id="features" className="max-w-6xl mx-auto px-4 sm:px-6 py-16 space-y-8">
      <div className="text-center max-w-2xl mx-auto space-y-2">
        <h2 className="font-heading text-3xl font-bold text-[#0F172A]">One Smart Platform. Complete Visibility.</h2>
        <p className="text-sm text-[#64748B]">Six connected modules built for Indian small businesses.</p>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
        {modules.map((m, idx) => (
          <motion.div
            key={m.code}
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.25, delay: idx * 0.04 }}
            whileHover={{ y: -3 }}
            className={`bg-white border border-[#E2E8F0] hover:border-[#059669]/50 rounded-2xl p-6 shadow-sm flex flex-col justify-between gap-4 ${m.span}`}
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#059669]">{m.code}</span>
                <m.icon className="w-5 h-5 text-[#4F46E5]" />
              </div>
              <h3 className="font-heading font-bold text-lg text-[#0F172A]">{m.title}</h3>
              <p className="text-sm text-[#64748B]">{m.desc}</p>
            </div>
            <div className="px-3 py-2 rounded-xl bg-[#F7F9FC] border border-[#E2E8F0] text-xs font-medium text-[#0F172A] tabular-nums">
              {m.mini}
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
