import React from 'react';
import { ArrowUpRight, ArrowDownRight } from 'lucide-react';

export default function KpiCard({ label, value, subtext, trend, trendDirection = 'up', onClick, active = false }) {
  return (
    <div 
      onClick={onClick}
      className={`bg-white dark:bg-slate-900 border ${active ? 'border-brand-600 ring-2 ring-brand-500/20' : 'border-slate-200/80 dark:border-slate-800'} rounded-card p-5 shadow-sm hover:shadow-md transition-all duration-150 cursor-pointer select-none`}
    >
      <div className="flex items-center justify-between gap-2 mb-2">
        <span className="text-xs font-medium text-slate-500 dark:text-slate-400 tracking-wide uppercase">{label}</span>
        {trend && (
          <span className={`inline-flex items-center text-xs font-semibold px-2 py-0.5 rounded-full ${
            trendDirection === 'up' 
              ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400' 
              : 'bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-400'
          }`}>
            {trendDirection === 'up' ? <ArrowUpRight className="w-3 h-3 mr-0.5" /> : <ArrowDownRight className="w-3 h-3 mr-0.5" />}
            {trend}
          </span>
        )}
      </div>

      <div className="flex items-baseline gap-2">
        <span className="text-2xl font-bold text-slate-900 dark:text-white tabular-nums tracking-tight">{value}</span>
      </div>

      {subtext && (
        <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400 font-medium">
          {subtext}
        </p>
      )}
    </div>
  );
}
