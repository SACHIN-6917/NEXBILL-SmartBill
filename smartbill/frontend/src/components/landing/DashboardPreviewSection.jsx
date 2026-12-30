import { useState } from 'react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from 'recharts';

const tabData = {
  Sales: [
    { name: 'Aug', value: 82000 },
    { name: 'Sep', value: 94000 },
    { name: 'Oct', value: 112000 },
    { name: 'Nov', value: 105000 },
    { name: 'Dec', value: 125000 },
  ],
  Purchases: [
    { name: 'Aug', value: 52000 },
    { name: 'Sep', value: 61000 },
    { name: 'Oct', value: 70000 },
    { name: 'Nov', value: 64000 },
    { name: 'Dec', value: 78000 },
  ],
  Expenses: [
    { name: 'Aug', value: 14000 },
    { name: 'Sep', value: 15500 },
    { name: 'Oct', value: 17000 },
    { name: 'Nov', value: 16200 },
    { name: 'Dec', value: 18500 },
  ],
  Profit: [
    { name: 'Aug', value: 16000 },
    { name: 'Sep', value: 17500 },
    { name: 'Oct', value: 25000 },
    { name: 'Nov', value: 24800 },
    { name: 'Dec', value: 28500 },
  ],
};

export default function DashboardPreviewSection() {
  const [active, setActive] = useState('Sales');

  return (
    <section className="bg-[#F7F9FC] border-y border-[#E2E8F0] py-16 px-4 sm:px-6">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-heading text-3xl font-bold text-[#0F172A]">Everything Important. One Dashboard.</h2>
            <p className="text-sm text-[#64748B]">Interactive preview — Sample Data</p>
          </div>
          <div className="flex gap-2 flex-wrap">
            {Object.keys(tabData).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setActive(tab)}
                className={`px-4 py-2 rounded-xl text-xs font-semibold transition-colors ${
                  active === tab
                    ? 'bg-[#059669] text-white'
                    : 'bg-white border border-[#E2E8F0] text-[#64748B] hover:text-[#0F172A]'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6 shadow-sm">
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={tabData[active]}>
                <XAxis dataKey="name" stroke="#64748B" fontSize={12} />
                <YAxis stroke="#64748B" fontSize={12} />
                <Tooltip />
                <Bar dataKey="value" fill={active === 'Profit' ? '#059669' : '#4F46E5'} radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </section>
  );
}
