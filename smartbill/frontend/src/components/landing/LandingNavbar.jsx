import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, X } from 'lucide-react';

export default function LandingNavbar() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-3 z-40 px-4 sm:px-6">
      <div className="max-w-6xl mx-auto h-14 rounded-2xl border border-[#E2E8F0] bg-white/95 backdrop-blur px-4 sm:px-6 flex items-center justify-between shadow-sm">
        <a href="#top" className="font-heading font-extrabold text-lg text-[#0F172A] tracking-tight">
          Smart<span className="text-[#059669]">Bill</span>
        </a>

        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-[#64748B]" aria-label="Landing navigation">
          <a href="#features" className="hover:text-[#0F172A] transition-colors">Features</a>
          <a href="#solutions" className="hover:text-[#0F172A] transition-colors">Solutions</a>
          <a href="#gst-schemes" className="hover:text-[#0F172A] transition-colors">GST & Schemes</a>
          <a href="#faq" className="hover:text-[#0F172A] transition-colors">FAQ</a>
        </nav>

        <div className="hidden md:flex items-center gap-2.5">
          <Link to="/login" className="px-3.5 py-1.5 rounded-lg text-sm font-medium text-[#0F172A] hover:bg-[#F7F9FC]">
            Sign In
          </Link>
          <Link to="/login" className="px-4 py-2 rounded-lg bg-[#059669] text-white text-sm font-semibold hover:bg-[#047857] transition-colors">
            Get Started
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          className="md:hidden p-2 rounded-lg border border-[#E2E8F0] text-[#0F172A]"
          aria-label="Toggle navigation menu"
        >
          {open ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
        </button>
      </div>

      {open && (
        <div className="md:hidden max-w-6xl mx-auto mt-2 rounded-2xl border border-[#E2E8F0] bg-white p-4 space-y-2 text-sm font-medium text-[#0F172A] shadow-md">
          <a href="#features" onClick={() => setOpen(false)} className="block py-1.5">Features</a>
          <a href="#solutions" onClick={() => setOpen(false)} className="block py-1.5">Solutions</a>
          <a href="#gst-schemes" onClick={() => setOpen(false)} className="block py-1.5">GST & Schemes</a>
          <a href="#faq" onClick={() => setOpen(false)} className="block py-1.5">FAQ</a>
          <div className="pt-2 border-t border-[#E2E8F0] flex gap-2">
            <Link to="/login" className="flex-1 text-center py-2 rounded-lg border border-[#E2E8F0]">Sign In</Link>
            <Link to="/login" className="flex-1 text-center py-2 rounded-lg bg-[#059669] text-white">Get Started</Link>
          </div>
        </div>
      )}
    </header>
  );
}
