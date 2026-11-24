import React from 'react';
import RiskChip from './RiskChip';

export default function LiveFeedRow({ tx, onClick, isNew = false }) {
  let statusColor = 'border-l-emerald-500';
  if (tx.status === 'BLOCKED' || tx.risk_score > 0.75) {
    statusColor = 'border-l-rose-500';
  } else if (tx.status === 'REVIEW' || tx.risk_score >= 0.40) {
    statusColor = 'border-l-amber-500';
  }

  return (
    <div 
      onClick={() => onClick && onClick(tx)}
      className={`group relative flex items-center justify-between p-3.5 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-lg shadow-sm border-l-4 ${statusColor} hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-all duration-150 cursor-pointer ${isNew ? 'animate-slide-down ring-1 ring-brand-500/30' : ''}`}
    >
      <div className="flex items-center gap-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="font-semibold text-slate-900 dark:text-white tabular-nums text-sm">
              Rs {Number(tx.amount).toLocaleString('en-IN')}
            </span>
            <span className="text-sm text-slate-600 dark:text-slate-300 font-medium">
              {tx.payee}
            </span>
          </div>
          <div className="flex items-center gap-2 mt-0.5 text-xs text-slate-400">
            <span>{tx.payment_method || 'UPI'}</span>
            <span>•</span>
            <span>#{tx.id}</span>
            {tx.latency_ms && (
              <>
                <span>•</span>
                <span className="tabular-nums">{tx.latency_ms}ms</span>
              </>
            )}
          </div>
        </div>
      </div>

      <div>
        <RiskChip score={tx.risk_score} status={tx.status} size="sm" />
      </div>
    </div>
  );
}
