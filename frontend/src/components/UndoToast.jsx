import React, { useEffect, useState } from 'react';
import { RotateCcw, X } from 'lucide-react';

export default function UndoToast({ actionData, onUndo, onClose, durationSeconds = 8 }) {
  const [timeLeft, setTimeLeft] = useState(durationSeconds);

  useEffect(() => {
    if (!actionData) return;
    setTimeLeft(durationSeconds);

    const interval = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(interval);
          onClose();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [actionData]);

  if (!actionData) return null;

  const progressPct = (timeLeft / durationSeconds) * 100;

  return (
    <div 
      aria-live="assertive"
      className="fixed bottom-6 right-6 z-50 flex flex-col overflow-hidden bg-slate-900 text-white rounded-xl shadow-2xl border border-slate-700 min-w-[340px] animate-slide-down"
    >
      <div className="flex items-center justify-between p-4">
        <div className="flex items-center gap-3">
          <div className="w-2.5 h-2.5 rounded-full bg-amber-400 animate-pulse" />
          <div>
            <p className="text-sm font-semibold">
              Case #{actionData.caseId} marked as {actionData.decision}
            </p>
            <p className="text-xs text-slate-400">
              Audit log updated • {timeLeft}s to undo
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => onUndo(actionData.caseId)}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-brand-600 hover:bg-brand-500 text-white rounded-btn text-xs font-semibold shadow transition-all"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Undo
          </button>
          <button
            onClick={onClose}
            className="p-1 hover:bg-slate-800 text-slate-400 hover:text-white rounded"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Progress countdown bar */}
      <div className="w-full h-1 bg-slate-800">
        <div 
          className="h-full bg-brand-500 transition-all duration-1000 ease-linear"
          style={{ width: `${progressPct}%` }}
        />
      </div>
    </div>
  );
}
