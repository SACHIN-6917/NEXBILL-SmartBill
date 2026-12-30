import { useState } from 'react';
import { BookOpen, Building2, Cpu, Layers, ShoppingBag, Store, Truck, Wrench } from 'lucide-react';

const industries = [
  { icon: ShoppingBag, name: 'Grocery Shops', desc: 'Fast counter billing, daily sales, and low-stock alerts.' },
  { icon: Store, name: 'Retail Stores', desc: 'GST invoices, discounts, and customer purchase history.' },
  { icon: Layers, name: 'Wholesale Businesses', desc: 'Bulk supplier bills, ITC tracking, and party ledgers.' },
  { icon: Truck, name: 'Distributors', desc: 'Inter-state IGST billing and multi-item stock control.' },
  { icon: Cpu, name: 'Electronics Shops', desc: 'HSN-based GST rates and high-value inventory tracking.' },
  { icon: BookOpen, name: 'Clothing Stores', desc: 'SKU management and seasonal stock visibility.' },
  { icon: Wrench, name: 'Small Manufacturers', desc: 'Raw material purchases and finished goods stock.' },
  { icon: Building2, name: 'General Businesses', desc: 'SAC-code service billing, expenses, and P&L reports.' },
];

export default function IndustriesSection() {
  const [selected, setSelected] = useState(0);
  const active = industries[selected];

  return (
    <section className="bg-[#F7F9FC] border-y border-[#E2E8F0] py-16 px-4 sm:px-6">
      <div className="max-w-6xl mx-auto space-y-8">
        <div className="text-center space-y-2">
          <h2 className="font-heading text-3xl font-bold text-[#0F172A]">Who Can Use SmartBill?</h2>
          <p className="text-sm text-[#64748B]">Built for 8 core Indian business categories.</p>
        </div>

        <div className="flex flex-wrap justify-center gap-2">
          {industries.map((ind, idx) => (
            <button
              key={ind.name}
              type="button"
              onClick={() => setSelected(idx)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold transition-colors ${
                selected === idx
                  ? 'bg-[#4F46E5] text-white'
                  : 'bg-white border border-[#E2E8F0] text-[#64748B] hover:text-[#0F172A]'
              }`}
            >
              {ind.name}
            </button>
          ))}
        </div>

        <div className="max-w-xl mx-auto bg-white border border-[#E2E8F0] rounded-2xl p-6 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-[#059669]/10 text-[#059669] flex items-center justify-center shrink-0">
            <active.icon className="w-6 h-6" />
          </div>
          <div>
            <h3 className="font-heading font-bold text-lg text-[#0F172A]">{active.name}</h3>
            <p className="text-sm text-[#64748B] mt-0.5">{active.desc}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
