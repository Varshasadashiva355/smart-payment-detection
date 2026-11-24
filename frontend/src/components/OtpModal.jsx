import React, { useState } from 'react';
import { ShieldCheck, Lock, X } from 'lucide-react';
import { apiRequest } from '../api';

export default function OtpModal({ transaction, onSuccess, onClose }) {
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleVerify = async (e) => {
    e.preventDefault();
    if (otp.length !== 6) {
      setError('Please enter a valid 6-digit code');
      return;
    }
    setLoading(true);
    setError('');

    try {
      const res = await apiRequest('/api/v1/payments/verify-otp', {
        method: 'POST',
        body: JSON.stringify({
          transaction_id: transaction.id,
          otp: otp
        })
      });
      onSuccess(res);
    } catch (err) {
      setError(err.message || 'OTP verification failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
      <div className="bg-white dark:bg-slate-900 rounded-card max-w-md w-full p-6 shadow-2xl border border-slate-200 dark:border-slate-800 animate-slide-down">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2.5 text-brand-600">
            <div className="p-2 bg-brand-50 dark:bg-brand-950/60 rounded-full">
              <Lock className="w-5 h-5 text-brand-600" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">Verify It's You</h3>
              <p className="text-xs text-slate-500">Extra security check required</p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-3.5 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-lg mb-5 text-sm">
          <div className="flex justify-between items-center mb-1">
            <span className="text-xs text-slate-500">Transferring:</span>
            <span className="font-bold text-slate-900 dark:text-white tabular-nums">
              Rs {Number(transaction.amount).toLocaleString('en-IN')}
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-xs text-slate-500">Payee:</span>
            <span className="font-semibold text-slate-800 dark:text-slate-200">{transaction.payee}</span>
          </div>
        </div>

        <form onSubmit={handleVerify} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-1.5">
              Enter 6-Digit OTP (Use: 123456)
            </label>
            <input
              type="text"
              maxLength={6}
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
              placeholder="123456"
              className="w-full text-center text-2xl tracking-[0.4em] font-mono py-2.5 border-2 border-slate-200 dark:border-slate-700 rounded-lg focus:border-brand-600 focus:outline-none dark:bg-slate-800 dark:text-white"
              autoFocus
            />
            {error && <p className="text-xs text-rose-600 mt-1.5">{error}</p>}
          </div>

          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Didn't get code? Resend in 28s</span>
            <span className="text-brand-600 font-semibold cursor-pointer">Use Biometrics</span>
          </div>

          <button
            type="submit"
            disabled={loading || otp.length !== 6}
            className="w-full py-2.5 bg-brand-600 hover:bg-brand-500 active:bg-brand-700 disabled:opacity-50 text-white rounded-btn text-sm font-semibold shadow transition"
          >
            {loading ? 'Verifying...' : 'Confirm & Authorize Payment'}
          </button>
        </form>
      </div>
    </div>
  );
}
