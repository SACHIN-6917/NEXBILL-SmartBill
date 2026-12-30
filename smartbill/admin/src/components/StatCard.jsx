import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

export default function StatCard({ title, value, isCurrency = false, icon: Icon, accent = 'primary', delay = 0 }) {
  const [displayValue, setDisplayValue] = useState(0);
  const numericTarget = Number(value) || 0;

  useEffect(() => {
    let start = 0;
    const duration = 260;
    const startTime = performance.now();

    const step = (now) => {
      const progress = Math.min((now - startTime) / duration, 1);
      const current = start + (numericTarget - start) * progress;
      setDisplayValue(current);
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [numericTarget]);

  const formatted = isCurrency
    ? new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 }).format(displayValue)
    : Math.round(displayValue).toLocaleString('en-IN');

  const accentClasses = {
    primary: 'bg-primary/10 text-primary',
    teal: 'bg-teal/10 text-teal',
    warning: 'bg-warning/10 text-warning',
    danger: 'bg-danger/10 text-danger',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, delay }}
      whileHover={{ y: -2 }}
      className="bg-surface border border-border rounded-card p-5 shadow-soft transition-shadow hover:shadow-md"
    >
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-muted">{title}</p>
        {Icon && (
          <div className={`p-2 rounded-lg ${accentClasses[accent] || accentClasses.primary}`}>
            <Icon className="w-4 h-4" />
          </div>
        )}
      </div>
      <p className="mt-3 text-2xl font-heading font-bold text-text tabular-nums">{formatted}</p>
    </motion.div>
  );
}
