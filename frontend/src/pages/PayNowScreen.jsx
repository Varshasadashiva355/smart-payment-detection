import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, 
  Lock, 
  CheckCircle2, 
  AlertTriangle, 
  XOctagon, 
  CreditCard, 
  Smartphone, 
  Wallet,
  ArrowRight,
  Clock,
  ExternalLink
} from 'lucide-react';
import { apiRequest } from '../api';
import OtpModal from '../components/OtpModal';
import BlockedModal from '../components/BlockedModal';
import RiskChip from '../components/RiskChip';

export default function PayNowScreen({ onTransactionCreated }) {
  const [payee, setPayee] = useState('priya@okbank');
  const [amount, setAmount] = useState('12500');
  const [method, setMethod] = useState('UPI'); // 'UPI', 'Card', 'Wallet'
  
  // Live dynamic risk check
  const [liveRisk, setLiveRisk] = useState({
    risk_score: 0.12,
    risk_percent: 12,
    risk_level: 'LOW',
    status_hint: 'Looks safe',
    color: 'emerald'
  });

  const [loading, setLoading] = useState(false);
  const [lastResult, setLastResult] = useState(null);
  const [recentPayments, setRecentPayments] = useState([]);

  // Modals for inline outcomes
  const [activeOtpTx, setActiveOtpTx] = useState(null);
  const [activeBlockedTx, setActiveBlockedTx] = useState(null);

  const quickPayees = [
    { name: 'Priya Sharma', vpa: 'priya@okbank', category: 'P2P' },
    { name: 'Rahul Varma', vpa: 'rahul@axis', category: 'P2P' },
    { name: 'Swiggy Food', vpa: 'swiggy@icici', category: 'FOOD' },
    { name: 'Amazon India', vpa: 'amazon@pay', category: 'ECOMMERCE' },
    { name: 'Unknown Receiver', vpa: 'unknown@crypto', category: 'CRYPTO' },
  ];

  // Fetch live risk check whenever amount or payee changes
  useEffect(() => {
    const numAmount = parseFloat(amount) || 0;
    if (numAmount <= 0) return;

    const timer = setTimeout(async () => {
      try {
        const isNewPayee = payee.includes('unknown') || payee.includes('crypto');
        const res = await apiRequest('/api/v1/payments/live-check', {
          method: 'POST',
          body: JSON.stringify({
            amount: numAmount,
            payee: payee,
            payment_method: method,
            is_new_payee: isNewPayee
          })
        });
        setLiveRisk(res);
      } catch (e) {
        // Fallback calculation if offline
        const ratio = numAmount / 2500.0;
        const score = Math.min(0.95, Math.max(0.08, (ratio > 4 ? 0.65 : 0.12)));
        setLiveRisk({
          risk_score: score,
          risk_percent: Math.round(score * 100),
          risk_level: score < 0.4 ? 'LOW' : (score <= 0.75 ? 'MEDIUM' : 'HIGH'),
          status_hint: score < 0.4 ? 'Looks safe' : 'Elevated risk detected',
          color: score < 0.4 ? 'emerald' : (score <= 0.75 ? 'amber' : 'red')
        });
      }
    }, 180);

    return () => clearTimeout(timer);
  }, [amount, payee, method]);

  // Load recent history
  const loadHistory = async () => {
    try {
      const hist = await apiRequest('/api/v1/payments/history');
      setRecentPayments(hist);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    loadHistory();
  }, []);

  const handlePay = async (e) => {
    e.preventDefault();
    const numAmount = parseFloat(amount);
    if (!numAmount || numAmount <= 0) return;

    setLoading(true);
    setLastResult(null);

    try {
      const isNewPayee = payee.includes('unknown') || payee.includes('crypto');
      const isNovelty = numAmount > 30000;

      const res = await apiRequest('/api/v1/payments', {
        method: 'POST',
        body: JSON.stringify({
          amount: numAmount,
          payee: payee,
          payment_method: method,
          category: payee.includes('swiggy') ? 'FOOD' : (payee.includes('amazon') ? 'ECOMMERCE' : 'P2P'),
          is_new_payee: isNewPayee,
          is_new_device: isNovelty,
          is_new_city: isNovelty,
          velocity_5m: isNovelty ? 3 : 1
        })
      });

      setLastResult(res);
      loadHistory();
      if (onTransactionCreated) onTransactionCreated(res);

      if (res.status === 'REVIEW') {
        setActiveOtpTx(res);
      } else if (res.status === 'BLOCKED') {
        setActiveBlockedTx(res);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleOtpSuccess = (otpRes) => {
    setActiveOtpTx(null);
    setLastResult(prev => ({
      ...prev,
      status: 'APPROVED',
      status_label: 'SAFE'
    }));
    loadHistory();
  };

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-8 animate-slide-down">
      
      {/* Blueprint Figure 3 Card: 3-column split view */}
      <div className="bg-white dark:bg-slate-900 rounded-card shadow-md border border-slate-200/80 dark:border-slate-800 p-6 md:p-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Column: Why this is safe */}
          <div className="lg:col-span-3 space-y-4 pr-2 border-b lg:border-b-0 lg:border-r border-slate-100 dark:border-slate-800 pb-6 lg:pb-0">
            <h3 className="font-bold text-slate-900 dark:text-white text-base">Why this is safe</h3>
            
            <div className="space-y-4 text-xs text-slate-600 dark:text-slate-300">
              <div className="flex gap-2.5">
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <p>Every payment is risk-scored in under 300 ms</p>
              </div>

              <div className="flex gap-2.5">
                <Lock className="w-4 h-4 text-brand-600 shrink-0 mt-0.5" />
                <p>Unusual activity triggers OTP / biometric check</p>
              </div>

              <div className="flex gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                <p>You can report fraud in one tap</p>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
              <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block mb-2">
                Simulate Scenario:
              </span>
              <div className="space-y-1.5">
                <button
                  type="button"
                  onClick={() => { setAmount('1250'); setPayee('priya@okbank'); }}
                  className="w-full text-left text-xs p-2 rounded bg-slate-50 dark:bg-slate-800 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 text-slate-700 dark:text-slate-300 hover:text-emerald-700 transition"
                >
                  🟢 Normal UPI: Rs 1,250
                </button>
                <button
                  type="button"
                  onClick={() => { setAmount('9800'); setPayee('newpayee@hdfc'); }}
                  className="w-full text-left text-xs p-2 rounded bg-slate-50 dark:bg-slate-800 hover:bg-amber-50 dark:hover:bg-amber-950/40 text-slate-700 dark:text-slate-300 hover:text-amber-700 transition"
                >
                  🟡 Elevated Risk (OTP): Rs 9,800
                </button>
                <button
                  type="button"
                  onClick={() => { setAmount('48000'); setPayee('unknown@crypto'); }}
                  className="w-full text-left text-xs p-2 rounded bg-slate-50 dark:bg-slate-800 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-slate-700 dark:text-slate-300 hover:text-rose-700 transition"
                >
                  🔴 High-Risk Block: Rs 48,000
                </button>
              </div>
            </div>
          </div>

          {/* Center Column: Send money form */}
          <div className="lg:col-span-5 space-y-5">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">Send money</h2>

            <form onSubmit={handlePay} className="space-y-5">
              {/* To field with quick chips */}
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
                  To (UPI ID or Payee)
                </label>
                <input
                  type="text"
                  required
                  value={payee}
                  onChange={(e) => setPayee(e.target.value)}
                  placeholder="priya@okbank"
                  className="w-full text-sm px-3.5 py-2.5 border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 rounded-btn text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500"
                />

                {/* Recent Payees Chips */}
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {quickPayees.map((p, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setPayee(p.vpa)}
                      className={`text-[11px] px-2.5 py-1 rounded-full border transition ${
                        payee === p.vpa 
                          ? 'bg-brand-50 dark:bg-brand-950 border-brand-500 text-brand-700 dark:text-brand-300 font-semibold' 
                          : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50'
                      }`}
                    >
                      {p.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* Large Amount field with currency prefix */}
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
                  Amount
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-xl font-bold text-slate-400">
                    Rs
                  </span>
                  <input
                    type="number"
                    required
                    min="1"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="12,500"
                    className="w-full pl-14 pr-4 py-3 text-2xl font-bold tabular-nums border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 rounded-btn text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500"
                  />
                </div>
              </div>

              {/* Payment Method Pills */}
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                  Payment Method
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'UPI', label: 'UPI', icon: Smartphone },
                    { id: 'Card', label: 'Card', icon: CreditCard },
                    { id: 'Wallet', label: 'Wallet', icon: Wallet },
                  ].map((m) => {
                    const Icon = m.icon;
                    const isSelected = method === m.id;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setMethod(m.id)}
                        className={`flex items-center justify-center gap-2 py-2 px-3 rounded-btn border text-xs font-semibold transition ${
                          isSelected
                            ? 'bg-brand-600 text-white border-brand-600 shadow-sm'
                            : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50'
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                        <span>{m.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Live Risk Check Progress Bar (Figure 3: Live risk check: LOW 12%) */}
              <div className="p-3 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-lg space-y-2">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="text-slate-600 dark:text-slate-300">
                    Live risk check: <span className={`uppercase font-bold ${
                      liveRisk.risk_level === 'LOW' ? 'text-emerald-600 dark:text-emerald-400' :
                      (liveRisk.risk_level === 'MEDIUM' ? 'text-amber-600 dark:text-amber-400' : 'text-rose-600 dark:text-rose-400')
                    }`}>{liveRisk.risk_level} ({liveRisk.risk_percent}%)</span>
                  </span>
                  <span className="text-[11px] text-slate-400 font-normal">
                    {liveRisk.status_hint}
                  </span>
                </div>

                <div className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                  <div
                    className={`h-full transition-all duration-300 ease-out rounded-full ${
                      liveRisk.risk_level === 'LOW' ? 'bg-emerald-500' :
                      (liveRisk.risk_level === 'MEDIUM' ? 'bg-amber-500' : 'bg-rose-500')
                    }`}
                    style={{ width: `${Math.max(5, liveRisk.risk_percent)}%` }}
                  />
                </div>
              </div>

              {/* Pay securely button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 px-6 bg-brand-600 hover:bg-brand-500 active:bg-brand-700 disabled:opacity-50 text-white rounded-btn text-sm font-semibold shadow-md shadow-brand-600/20 transition-all flex items-center justify-center gap-2"
              >
                <Lock className="w-4 h-4" />
                <span>{loading ? 'Risk Scoring in Progress...' : 'Pay securely'}</span>
              </button>
            </form>
          </div>

          {/* Right Column: Three Result States (Figure 3) */}
          <div className="lg:col-span-4 space-y-3.5 border-t lg:border-t-0 lg:border-l border-slate-100 dark:border-slate-800 pt-6 lg:pt-0 lg:pl-6">
            <h3 className="font-bold text-slate-900 dark:text-white text-base">Three result states</h3>

            {/* Approved State Preview */}
            <div className={`p-4 rounded-xl border-2 transition-all ${
              lastResult?.status === 'APPROVED' 
                ? 'bg-emerald-50/80 dark:bg-emerald-950/40 border-emerald-500 ring-2 ring-emerald-500/20 shadow-md' 
                : 'bg-white dark:bg-slate-800/40 border-emerald-300 dark:border-emerald-800/60 opacity-80'
            }`}>
              <div className="flex items-center gap-3">
                <div className="w-7 h-7 rounded-full bg-emerald-500 flex items-center justify-center text-white shrink-0">
                  <CheckCircle2 className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 dark:text-white text-sm">Approved</h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Payment sent immediately (&lt;300ms)</p>
                </div>
              </div>
            </div>

            {/* Verify State Preview */}
            <div className={`p-4 rounded-xl border-2 transition-all ${
              lastResult?.status === 'REVIEW' 
                ? 'bg-amber-50/80 dark:bg-amber-950/40 border-amber-500 ring-2 ring-amber-500/20 shadow-md' 
                : 'bg-white dark:bg-slate-800/40 border-amber-300 dark:border-amber-800/60 opacity-80'
            }`}>
              <div className="flex items-center gap-3">
                <div className="w-7 h-7 rounded-full bg-amber-500 flex items-center justify-center text-white shrink-0">
                  <AlertTriangle className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 dark:text-white text-sm">Verify it's you</h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400">OTP / face check challenge</p>
                </div>
              </div>
            </div>

            {/* Blocked State Preview */}
            <div className={`p-4 rounded-xl border-2 transition-all ${
              lastResult?.status === 'BLOCKED' 
                ? 'bg-rose-50/80 dark:bg-rose-950/40 border-rose-500 ring-2 ring-rose-500/20 shadow-md' 
                : 'bg-white dark:bg-slate-800/40 border-rose-300 dark:border-rose-800/60 opacity-80'
            }`}>
              <div className="flex items-center gap-3">
                <div className="w-7 h-7 rounded-full bg-rose-500 flex items-center justify-center text-white shrink-0">
                  <XOctagon className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 dark:text-white text-sm">Blocked</h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Contact support / Dispute option</p>
                </div>
              </div>
            </div>

            {lastResult && (
              <div className="mt-4 p-3 bg-slate-50 dark:bg-slate-800 rounded-lg text-xs space-y-1">
                <div className="flex justify-between text-slate-500">
                  <span>Engine Latency:</span>
                  <span className="font-semibold text-slate-800 dark:text-slate-200 tabular-nums">
                    {lastResult.latency_ms} ms
                  </span>
                </div>
                <div className="flex justify-between text-slate-500">
                  <span>Assessed Risk:</span>
                  <span className="font-semibold text-slate-800 dark:text-slate-200">
                    {(lastResult.risk_score * 100).toFixed(0)}%
                  </span>
                </div>
              </div>
            )}
          </div>

        </div>
      </div>

      {/* Customer Payment History */}
      <div className="bg-white dark:bg-slate-900 rounded-card shadow-sm border border-slate-200/80 dark:border-slate-800 p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold text-slate-900 dark:text-white text-base">Your Recent Payments</h3>
          <span className="text-xs text-slate-400">Real-time settlement status</span>
        </div>

        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {recentPayments.map((tx) => (
            <div key={tx.id} className="py-3 flex items-center justify-between text-xs">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-600 dark:text-slate-300 font-bold">
                  {tx.payee[0].toUpperCase()}
                </div>
                <div>
                  <p className="font-semibold text-slate-900 dark:text-white">{tx.payee}</p>
                  <p className="text-[11px] text-slate-400">{tx.created_at} • {tx.payment_method}</p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <span className="font-bold text-slate-900 dark:text-white tabular-nums text-sm">
                  Rs {Number(tx.amount).toLocaleString('en-IN')}
                </span>
                <RiskChip score={tx.risk_score} status={tx.status} size="sm" />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Inline OTP Modal for REVIEW state */}
      {activeOtpTx && (
        <OtpModal
          transaction={activeOtpTx}
          onSuccess={handleOtpSuccess}
          onClose={() => setActiveOtpTx(null)}
        />
      )}

      {/* Blocked Resolution Modal for BLOCKED state */}
      {activeBlockedTx && (
        <BlockedModal
          transaction={activeBlockedTx}
          onClose={() => setActiveBlockedTx(null)}
        />
      )}

    </div>
  );
}
