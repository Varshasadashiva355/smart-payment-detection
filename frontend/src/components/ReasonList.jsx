import React from 'react';
import { AlertCircle, CheckCircle2 } from 'lucide-react';

export default function ReasonList({ reasons = [], emptyMessage = "No anomalous risk factors identified. Habitual transaction pattern." }) {
  if (!reasons || reasons.length === 0) {
    return (
      <div className="flex items-center gap-2 text-xs text-emerald-600 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900 rounded-lg p-3">
        <CheckCircle2 className="w-4 h-4 shrink-0" />
        <span>{emptyMessage}</span>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {reasons.map((r, i) => {
        const isNegative = r.impact && r.impact.startsWith('-');
        return (
          <div 
            key={i} 
            className="flex items-start justify-between gap-3 p-2.5 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 rounded-lg text-xs"
          >
            <div className="flex items-center gap-2">
              <span className={`font-mono font-bold px-2 py-0.5 rounded ${
                isNegative 
                  ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-300'
                  : 'bg-rose-100 text-rose-800 dark:bg-rose-900/60 dark:text-rose-300'
              }`}>
                {r.impact}
              </span>
              <span className="text-slate-800 dark:text-slate-200 font-medium">
                {r.text}
              </span>
            </div>
            {r.feature && (
              <span className="text-[10px] text-slate-400 font-mono tracking-wider uppercase">
                {r.feature}
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
}
