import React, { useState } from 'react';
import { Check, ShieldAlert, XOctagon, AlertTriangle } from 'lucide-react';

export default function DecisionButtons({ onDecision, disabled = false, caseId }) {
  const [showBlockModal, setShowBlockModal] = useState(false);
  const [blockNote, setBlockNote] = useState('');

  const handleBlockConfirm = () => {
    onDecision('BLOCK', blockNote);
    setShowBlockModal(false);
    setBlockNote('');
  };

  return (
    <>
      <div className="flex items-center gap-3">
        <button
          disabled={disabled}
          onClick={() => onDecision('APPROVE')}
          className="flex-1 flex items-center justify-center gap-2 py-2.5 px-4 bg-emerald-600 hover:bg-emerald-500 active:bg-emerald-700 disabled:opacity-50 text-white rounded-btn text-sm font-semibold shadow-sm transition-all"
        >
          <Check className="w-4 h-4" />
          <span>Approve</span>
        </button>

        <button
          disabled={disabled}
          onClick={() => setShowBlockModal(true)}
          className="flex-1 flex items-center justify-center gap-2 py-2.5 px-4 bg-rose-600 hover:bg-rose-500 active:bg-rose-700 disabled:opacity-50 text-white rounded-btn text-sm font-semibold shadow-sm transition-all"
        >
          <XOctagon className="w-4 h-4" />
          <span>Block</span>
        </button>

        <button
          disabled={disabled}
          onClick={() => onDecision('ESCALATE')}
          className="flex-1 flex items-center justify-center gap-2 py-2.5 px-4 bg-amber-500 hover:bg-amber-400 active:bg-amber-600 disabled:opacity-50 text-white rounded-btn text-sm font-semibold shadow-sm transition-all"
        >
          <ShieldAlert className="w-4 h-4" />
          <span>Escalate</span>
        </button>
      </div>

      {/* Confirmation Modal for Block as specified */}
      {showBlockModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
          <div className="bg-white dark:bg-slate-900 rounded-card max-w-md w-full p-6 shadow-2xl border border-slate-200 dark:border-slate-800 animate-slide-down">
            <div className="flex items-center gap-3 text-rose-600 mb-3">
              <div className="p-2 bg-rose-100 dark:bg-rose-950/60 rounded-full">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                Confirm Block on Case #{caseId}
              </h3>
            </div>

            <p className="text-sm text-slate-600 dark:text-slate-300 mb-4 leading-relaxed">
              Blocking this transaction will decline payment settlement, flag the associated customer device/IP, and create a fraud record. Are you sure?
            </p>

            <div className="mb-4">
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
                Reason / Note (optional)
              </label>
              <input
                type="text"
                placeholder="e.g. Confirmed unauthorized ATO attempt"
                value={blockNote}
                onChange={(e) => setBlockNote(e.target.value)}
                className="w-full text-sm px-3 py-2 border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 rounded-btn text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-rose-500"
              />
            </div>

            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowBlockModal(false)}
                className="px-4 py-2 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-btn transition"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleBlockConfirm}
                className="px-4 py-2 text-sm font-semibold text-white bg-rose-600 hover:bg-rose-500 rounded-btn shadow transition"
              >
                Confirm Block
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
