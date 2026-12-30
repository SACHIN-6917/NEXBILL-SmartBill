import { Link } from 'react-router-dom';
import { ArrowRight, Landmark, Newspaper } from 'lucide-react';

export default function GstSchemesSection() {
  return (
    <section id="gst-schemes" className="bg-[#F7F9FC] border-y border-[#E2E8F0] py-16 px-4 sm:px-6">
      <div className="max-w-6xl mx-auto space-y-8">
        <div className="text-center space-y-2">
          <h2 className="font-heading text-3xl font-bold text-[#0F172A]">Stay Updated. Stay Business Ready.</h2>
          <p className="text-sm text-[#64748B]">Verified GST updates and MSME support schemes with official links.</p>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6 shadow-sm space-y-3">
            <Newspaper className="w-6 h-6 text-[#059669]" />
            <h3 className="font-heading font-bold text-xl text-[#0F172A]">GST Updates</h3>
            <p className="text-sm text-[#64748B]">GST notifications, tax announcements, and monthly GST information with official portal links.</p>
            <Link to="/gst-news" className="inline-flex items-center gap-1 text-sm font-semibold text-[#059669] hover:underline">
              View All Updates <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6 shadow-sm space-y-3">
            <Landmark className="w-6 h-6 text-[#4F46E5]" />
            <h3 className="font-heading font-bold text-xl text-[#0F172A]">Government Schemes</h3>
            <p className="text-sm text-[#64748B]">MSME schemes, business support programs, eligibility details, and official application links.</p>
            <Link to="/schemes" className="inline-flex items-center gap-1 text-sm font-semibold text-[#4F46E5] hover:underline">
              View All Schemes <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
