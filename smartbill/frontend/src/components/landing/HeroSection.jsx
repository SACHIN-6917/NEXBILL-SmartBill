import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, AlertTriangle, TrendingUp } from 'lucide-react';

const lines = [
  { item: 'Business Laptop 14"', qty: '1', price: '₹55,000.00' },
  { item: 'A4 Spiral Notebook', qty: '10', price: '₹1,200.00' },
];

export default function HeroSection() {
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  return (
    <section
      id="top"
      className="min-h-[calc(100svh-4.5rem)] flex items-center max-w-6xl mx-auto px-4 sm:px-6 py-10"
      onMouseMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / rect.width - 0.5) * 8;
        const y = ((e.clientY - rect.top) / rect.height - 0.5) * -8;
        setTilt({ x, y });
      }}
      onMouseLeave={() => setTilt({ x: 0, y: 0 })}
    >
      <div className="w-full grid lg:grid-cols-2 gap-10 items-center">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="space-y-5"
        >
          <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-[#059669]/10 text-[#059669]">
            GST Billing · Inventory · Financial Clarity
          </span>
          <h1
            className="font-heading font-extrabold tracking-tight text-[#0B1220] leading-[1.08]"
            style={{ fontSize: 'clamp(2.1rem, 4vw, 3.35rem)' }}
          >
            Know every rupee in your business
          </h1>
          <p className="text-base sm:text-lg text-[#5B6577] max-w-xl">
            SmartBill brings GST billing, row-locked inventory, and transparent accounting together so you never have to guess your numbers.
          </p>
          <div className="flex flex-wrap gap-3 pt-1">
            <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
              <Link
                to="/login"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#059669] text-white font-semibold text-sm hover:bg-[#047857] transition-colors shadow-sm"
              >
                Get Started <ArrowRight className="w-4 h-4" />
              </Link>
            </motion.div>
            <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
              <a
                href="#features"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl border border-[#E6EAF0] bg-white text-[#0B1220] font-semibold text-sm hover:bg-[#F8FAFC] transition-colors"
              >
                Explore Features
              </a>
            </motion.div>
          </div>
          <p className="text-xs text-[#5B6577]">Built to simplify everyday business management.</p>
        </motion.div>

        {/* 3D-Tilt Layered Dashboard & Self-Building GST Invoice */}
        <div className="relative" style={{ perspective: '1000px' }}>
          <motion.div
            animate={{ rotateY: tilt.x, rotateX: tilt.y }}
            transition={{ type: 'spring', stiffness: 120, damping: 18 }}
            className="bg-white border border-[#E6EAF0] rounded-2xl p-6 shadow-md space-y-4"
          >
            <div className="flex items-center justify-between border-b border-[#E6EAF0] pb-3">
              <div>
                <p className="text-[11px] uppercase tracking-wider text-[#5B6577]">Tax Invoice · Sample Data</p>
                <p className="font-heading font-bold text-[#0B1220]">SB/2026-2027/0042</p>
              </div>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#059669]/10 text-[#059669]">
                CGST + SGST
              </span>
            </div>

            <div className="space-y-2.5 text-sm tabular-nums">
              {lines.map((l, idx) => (
                <motion.div
                  key={l.item}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.25, delay: 0.25 + idx * 0.15 }}
                  className="flex justify-between items-center py-1.5 border-b border-[#E6EAF0]/60"
                >
                  <span className="text-[#0B1220]">{l.item} × {l.qty}</span>
                  <span className="font-medium text-[#0B1220]">{l.price}</span>
                </motion.div>
              ))}

              <div className="pt-1 space-y-1 text-xs text-[#5B6577]">
                <div className="flex justify-between"><span>Taxable Value</span><span>₹56,200.00</span></div>
                <div className="flex justify-between"><span>CGST (9% / 6%)</span><span>₹5,022.00</span></div>
                <div className="flex justify-between"><span>SGST (9% / 6%)</span><span>₹5,022.00</span></div>
              </div>

              <div className="pt-2 border-t border-[#E6EAF0] flex justify-between font-bold text-base text-[#0B1220]">
                <span>Grand Total</span>
                <span className="text-[#059669]">₹66,244.00</span>
              </div>
            </div>
          </motion.div>

          <motion.div
            animate={{ y: [0, -4, 0] }}
            transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
            className="hidden sm:flex items-center gap-2.5 bg-white border border-[#E6EAF0] rounded-xl px-3.5 py-2.5 shadow-sm absolute -bottom-5 -left-4"
          >
            <TrendingUp className="w-4 h-4 text-[#059669]" />
            <div className="text-xs tabular-nums">
              <p className="text-[#5B6577]">Monthly Sales (Sample Data)</p>
              <p className="font-bold text-[#0B1220]">₹1,25,000</p>
            </div>
          </motion.div>

          <motion.div
            animate={{ y: [0, 4, 0] }}
            transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
            className="hidden sm:flex items-center gap-2 bg-white border border-[#E6EAF0] rounded-xl px-3.5 py-2.5 shadow-sm absolute -top-4 -right-3"
          >
            <AlertTriangle className="w-4 h-4 text-[#4F46E5]" />
            <div className="text-xs">
              <p className="text-[#5B6577]">Low Stock (Sample Data)</p>
              <p className="font-bold text-[#0B1220]">3 Items</p>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
