import { motion } from 'framer-motion';

const steps = [
  { num: '01', title: 'Create Your Account', desc: 'Register your business and enter basic details.' },
  { num: '02', title: 'Set Up Your Business', desc: 'Add products, customers, and GST information.' },
  { num: '03', title: 'Start Billing', desc: 'Create invoices and manage transactions.' },
  { num: '04', title: 'Monitor Your Business', desc: 'Review sales, expenses, inventory, and GST reports.' },
];

export default function HowItWorksSection() {
  return (
    <section className="max-w-4xl mx-auto px-4 sm:px-6 py-16 space-y-8">
      <h2 className="font-heading text-3xl font-bold text-center text-[#0F172A]">Get Started in Four Simple Steps</h2>

      <div className="relative pl-8 border-l-2 border-[#E2E8F0] space-y-8">
        {steps.map((s, idx) => (
          <motion.div
            key={s.num}
            initial={{ opacity: 0, x: -12 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.25, delay: idx * 0.08 }}
            className="relative bg-white border border-[#E2E8F0] rounded-2xl p-5 shadow-sm"
          >
            <span className="absolute -left-[41px] top-5 w-4 h-4 rounded-full bg-[#059669] ring-4 ring-white" />
            <span className="text-xs font-bold text-[#4F46E5]">STEP {s.num}</span>
            <h3 className="font-heading font-bold text-base text-[#0F172A] mt-0.5">{s.title}</h3>
            <p className="text-sm text-[#64748B] mt-1">{s.desc}</p>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
