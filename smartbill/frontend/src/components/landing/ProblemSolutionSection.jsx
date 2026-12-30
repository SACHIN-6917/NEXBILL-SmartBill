import { useState } from 'react';
import { motion } from 'framer-motion';
import { RefreshCw } from 'lucide-react';

const pairs = [
  {
    problem: 'Unclear Accounting',
    problemDesc: 'Hard to see daily income, expenses, and real profit.',
    fix: 'Real-Time P&L',
    fixDesc: 'Net sales minus weighted-average COGS and expenses in one view.',
  },
  {
    problem: 'Billing Errors',
    problemDesc: 'Manual tax math leads to wrong GST amounts.',
    fix: 'Exact Decimal GST',
    fixDesc: 'Server-side CGST, SGST, and IGST using effective-date HSN/SAC rates.',
  },
  {
    problem: 'Lack of Transparency',
    problemDesc: 'Difficult to verify accountant-prepared figures.',
    fix: 'Audit-Ready Records',
    fixDesc: 'Every invoice, purchase, and expense is traceable by user and date.',
  },
  {
    problem: 'Inventory Confusion',
    problemDesc: 'Stock mismatches and accidental overselling.',
    fix: 'Row-Locked Stock',
    fixDesc: 'Database transactions lock stock rows on every sale and cancellation.',
  },
  {
    problem: 'GST Complexity',
    problemDesc: 'Monthly output tax vs ITC is hard to track.',
    fix: 'Monthly GST Estimate',
    fixDesc: 'Clear CGST, SGST, and IGST breakdown of output tax and eligible ITC.',
  },
  {
    problem: 'Missed Opportunities',
    problemDesc: 'Missing MSME schemes and GST notifications.',
    fix: 'Verified Updates',
    fixDesc: 'Dedicated GST News and Government Schemes with official links.',
  },
];

export default function ProblemSolutionSection() {
  const [flipped, setFlipped] = useState({});

  const toggle = (idx) => setFlipped((prev) => ({ ...prev, [idx]: !prev[idx] }));

  return (
    <section id="solutions" className="bg-[#F7F9FC] border-y border-[#E2E8F0] py-16 px-4 sm:px-6">
      <div className="max-w-6xl mx-auto space-y-8">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <h2 className="font-heading text-3xl font-bold text-[#0F172A]">
            Are You Really in Control of Your Business Accounts?
          </h2>
          <p className="text-sm text-[#64748B]">Click any card to flip from the problem to the SmartBill fix.</p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {pairs.map((item, idx) => {
            const isFixed = !!flipped[idx];
            return (
              <motion.button
                key={item.problem}
                type="button"
                onClick={() => toggle(idx)}
                whileHover={{ y: -3 }}
                transition={{ duration: 0.2 }}
                className={`text-left rounded-2xl p-6 border transition-colors shadow-sm ${
                  isFixed
                    ? 'bg-[#059669]/5 border-[#059669]/40'
                    : 'bg-white border-[#E2E8F0] hover:border-[#4F46E5]/40'
                }`}
              >
                <div className="flex items-center justify-between mb-3">
                  <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${isFixed ? 'bg-[#059669]/15 text-[#059669]' : 'bg-[#F7F9FC] text-[#64748B]'}`}>
                    {isFixed ? 'SmartBill Fix' : 'Pain Point'}
                  </span>
                  <RefreshCw className="w-3.5 h-3.5 text-[#64748B]" />
                </div>
                <h3 className="font-heading font-bold text-base text-[#0F172A]">
                  {isFixed ? item.fix : item.problem}
                </h3>
                <p className="text-sm text-[#64748B] mt-1.5">
                  {isFixed ? item.fixDesc : item.problemDesc}
                </p>
              </motion.button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
