import React, { useState } from 'react';
import { AlertOctagon, PhoneCall, CheckCircle, HelpCircle, X } from 'lucide-react';
import { apiRequest } from '../api';

export default function BlockedModal({ transaction, onClose }) {
  const [disputed, setDisputed] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleDispute = async () => {
    setLoading(true);
    try {
      await apiRequest('/api/v1/payments/dispute', {
        method: 'POST',
        body: JSON.stringify({
          transaction_id: transaction.id,
          notes: "Customer confirmed identity via 'This was me' prompt."
        })
      });
      setDisputed(true);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
      <div className="bg-white dark:bg-slate-900 rounded-card max-w-md w-full p-6 shadow-2xl border border-slate-200 dark:border-slate-800 animate-slide-down">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2.5 text-rose-600">
            <div className="p-2 bg-rose-50 dark:bg-rose-950/60 rounded-full">
              <AlertOctagon className="w-6 h-6 text-rose-600" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">Payment Declined</h3>
              <p className="text-xs text-slate-500">Protection triggered for your safety</p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 bg-rose-50/70 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/60 rounded-lg mb-4 text-xs text-rose-900 dark:text-rose-200 leading-relaxed">
          This payment of <strong>Rs {Number(transaction.amount).toLocaleString('en-IN')}</strong> to <strong>{transaction.payee}</strong> was blocked because our machine learning fraud engine detected high-risk anomaly indicators (unfamiliar device or extreme deviation from your spending profile).
        </div>

        <div className="space-y-3 mb-5">
          <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Next steps:</h4>
          
          <div className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-800 rounded-lg text-xs">
            <PhoneCall className="w-4 h-4 text-brand-600 shrink-0" />
            <div>
              <p className="font-semibold text-slate-800 dark:text-slate-200">Call 24x7 Security Helpline</p>
              <p className="text-slate-500">1800-420-SMART (Toll-Free)</p>
            </div>
          </div>

          <div className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-800 rounded-lg text-xs">
            <HelpCircle className="w-4 h-4 text-brand-600 shrink-0" />
            <div>
              <p className="font-semibold text-slate-800 dark:text-slate-200">Reference Case ID</p>
              <p className="font-mono text-slate-500">#{transaction.id}</p>
            </div>
          </div>
        </div>

        {disputed ? (
          <div className="flex items-center gap-2 p-3 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-lg text-xs font-medium">
            <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>Dispute logged! A fraud analyst has been notified to verify your account.</span>
          </div>
        ) : (
          <div className="space-y-2">
            <button
              onClick={handleDispute}
              disabled={loading}
              className="w-full py-2.5 bg-brand-600 hover:bg-brand-500 text-white rounded-btn text-xs font-semibold shadow transition"
            >
              {loading ? 'Submitting dispute...' : 'This Was Me — Request Analyst Review'}
            </button>
            <button
              onClick={onClose}
              className="w-full py-2 text-xs font-medium text-slate-500 hover:text-slate-700"
            >
              Close
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
