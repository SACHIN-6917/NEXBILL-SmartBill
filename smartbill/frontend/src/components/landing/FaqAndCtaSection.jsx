import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown } from 'lucide-react';

const faqs = [
  { q: 'What is SmartBill?', a: 'SmartBill is a GST Billing, Accounting, and Inventory Management System built for Indian small businesses.' },
  { q: 'Who can use SmartBill?', a: 'Grocery shops, retail stores, wholesalers, distributors, electronics & clothing stores, small manufacturers, and general businesses.' },
  { q: 'Does SmartBill support GST billing?', a: 'Yes. SmartBill supports GST invoicing with automatic CGST, SGST, and IGST calculations.' },
  { q: 'Can I manage inventory using SmartBill?', a: 'Yes. Stock updates automatically on sales, purchases, and cancellations with low-stock alerts.' },
  { q: 'Does SmartBill calculate GST automatically?', a: 'Yes. The server looks up the effective GST rate on the invoice date and computes exact tax amounts.' },
  { q: 'Can I view monthly GST summaries?', a: 'Yes. View monthly CGST, SGST, and IGST output tax vs eligible ITC estimates.' },
  { q: 'Does SmartBill provide business reports?', a: 'Yes. Sales, Purchase, Expense, Low Stock, and Profit & Loss reports are included.' },
  { q: 'Can I access government scheme updates?', a: 'Yes. Dedicated GST News and Government Schemes sections include official source links.' },
  { q: 'Is SmartBill suitable for small businesses?', a: 'Yes. It is designed specifically for Indian small and medium businesses.' },
  { q: 'How can I create a SmartBill account?', a: 'Click Get Started or Sign Up to create your account and start using SmartBill.' },
];

export default function FaqAndCtaSection() {
  const [openFaq, setOpenFaq] = useState(0);

  return (
    <>
      <section id="faq" className="max-w-5xl mx-auto px-4 sm:px-6 py-16 space-y-6">
        <h2 className="font-heading text-3xl font-bold text-center text-[#0B1220]">Frequently Asked Questions</h2>
        <div className="grid md:grid-cols-2 gap-3">
          {faqs.map((f, i) => (
            <div key={f.q} className="bg-white border border-[#E6EAF0] rounded-2xl overflow-hidden h-fit">
              <button
                type="button"
                onClick={() => setOpenFaq(openFaq === i ? -1 : i)}
                className="w-full px-5 py-4 text-left flex items-center justify-between font-heading font-semibold text-sm text-[#0B1220]"
              >
                <span>{f.q}</span>
                <ChevronDown className={`w-4 h-4 text-[#5B6577] shrink-0 transition-transform ${openFaq === i ? 'rotate-180' : ''}`} />
              </button>
              {openFaq === i && <div className="px-5 pb-4 text-sm text-[#5B6577]">{f.a}</div>}
            </div>
          ))}
        </div>
      </section>

      <section className="bg-[#0F172A] text-white py-16 px-4 sm:px-6 text-center">
        <div className="max-w-2xl mx-auto space-y-4">
          <h2 className="font-heading text-3xl font-bold">Take Control of Your Business Today.</h2>
          <p className="text-sm text-white/75">Bring your billing, inventory, and financial records together with SmartBill.</p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link to="/login" className="px-6 py-3 rounded-xl bg-[#059669] text-white font-semibold text-sm hover:bg-[#047857]">
              Create Your Account
            </Link>
            <Link to="/login" className="px-6 py-3 rounded-xl border border-white/25 text-white font-semibold text-sm hover:bg-white/10">
              Sign In
            </Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-[#E2E8F0] bg-white py-8 px-4 sm:px-6 text-xs text-[#64748B]">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-4">
          <span>© {new Date().getFullYear()} SmartBill — Smart Billing & Inventory Management System.</span>
          <div className="flex items-center gap-5">
            <Link to="/login" className="hover:text-[#0F172A]">Sign In</Link>
            <Link to="/privacy" className="hover:text-[#0F172A]">Privacy Policy</Link>
            <Link to="/terms" className="hover:text-[#0F172A]">Terms & Conditions</Link>
            <Link to="/licences" className="hover:text-[#0F172A]">Licences</Link>
          </div>
        </div>
      </footer>
    </>
  );
}
