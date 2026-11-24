import React from 'react';
import { ShieldCheck, ShieldAlert, AlertOctagon } from 'lucide-react';

export default function RiskChip({ score = 0.12, status, percentage, showIcon = true, size = 'md' }) {
  const pct = percentage !== undefined ? percentage : Math.round(score * 100);
  
  let level = 'LOW';
  let label = 'SAFE';
  let badgeClasses = 'bg-emerald-50 text-emerald-700 border-emerald-200';
  let dotClasses = 'bg-emerald-500';
  let Icon = ShieldCheck;

  if (status === 'BLOCKED' || score > 0.75) {
    level = 'HIGH';
    label = 'BLOCK';
    badgeClasses = 'bg-rose-50 text-rose-700 border-rose-200';
    dotClasses = 'bg-rose-500';
    Icon = AlertOctagon;
  } else if (status === 'REVIEW' || score >= 0.40) {
    level = 'MEDIUM';
    label = 'REVIEW';
    badgeClasses = 'bg-amber-50 text-amber-700 border-amber-200';
    dotClasses = 'bg-amber-500';
    Icon = ShieldAlert;
  }

  const sizeClasses = size === 'sm' 
    ? 'text-xs px-2 py-0.5 gap-1.5' 
    : size === 'lg' 
    ? 'text-sm px-3.5 py-1.5 gap-2 font-semibold'
    : 'text-xs px-2.5 py-1 gap-1.5 font-medium';

  return (
    <span className={`inline-flex items-center rounded-full border ${badgeClasses} ${sizeClasses} tabular-nums transition-all duration-200 shadow-sm`}>
      {showIcon && <Icon className={size === 'lg' ? 'w-4 h-4' : 'w-3.5 h-3.5'} />}
      <span>{label}</span>
      <span className="opacity-75 font-mono text-[11px]">({pct}%)</span>
    </span>
  );
}
