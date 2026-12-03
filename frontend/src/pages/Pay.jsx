import React, { useState, useEffect } from "react";
import { 
  ShieldCheck, 
  Send, 
  AlertTriangle, 
  CheckCircle2, 
  XCircle, 
  Lock, 
  ArrowRight, 
  Fingerprint, 
  Smartphone, 
  CreditCard, 
  Wallet,
  RefreshCw,
  LogOut,
  HelpCircle,
  Activity
} from "lucide-react";
import { pay, apiRequest } from "../api";
import BiometricsTracker from "../components/BiometricsTracker";
import { translations } from "../i18n";
import { useTheme } from "../context/ThemeContext";
import ThemeToggle from "../components/ThemeToggle";

export default function Pay() {
  const { isNude } = useTheme();
  const [form, setForm] = useState({ payee: "priya@okbank", amount: "1250", method: "UPI" });
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [otpValue, setOtpValue] = useState("");
  const [otpVerified, setOtpVerified] = useState(false);
  const [disputeFiled, setDisputeFiled] = useState(false);
  const [keyFlightTime, setKeyFlightTime] = useState(115);
  const [lastKeyTime, setLastKeyTime] = useState(0);

  // Track keystroke flight time for behavioural biometrics
  const handleKeyDown = () => {
    const now = performance.now();
    if (lastKeyTime > 0) {
      const diff = Math.min(Math.round(now - lastKeyTime), 400);
      setKeyFlightTime(diff);
    }
    setLastKeyTime(now);
  };

  async function submit(e) {
    if (e) e.preventDefault();
    setBusy(true);
    setError("");
    setResult(null);
    setOtpVerified(false);
    setDisputeFiled(false);

    try {
      const numAmount = Number(form.amount);
      if (isNaN(numAmount) || numAmount <= 0) {
        throw new Error("Please enter a valid amount greater than Rs 0");
      }
      if (!form.payee || form.payee.trim().length < 2) {
        throw new Error("Please enter a valid recipient VPA or phone number (minimum 2 characters)");
      }

      const r = await pay({
        payee: form.payee.trim(),
        amount: numAmount,
        method: form.method || "UPI",
        device: "MacBook Pro M3 (Known Device)",
        city: "Bengaluru"
      });
      setResult(r);
    } catch (ex) {
      let msg = ex?.message || "Payment processing failed.";
      if (typeof msg === "object") {
        try {
          msg = JSON.stringify(msg);
        } catch (_) {
          msg = String(msg);
        }
      }
      if (msg === "[object Object]") {
        msg = "Payment request failed. Please check payment details.";
      }
      setError(msg);
    } finally {
      setBusy(false);
    }
  }

  const handleVerifyOtp = async () => {
    if (!otpValue || otpValue.length < 4) {
      alert("Please enter the 6-digit OTP sent to your phone (e.g. 482910)");
      return;
    }
    try {
      await apiRequest("/payments/verify-otp", {
        method: "POST",
        body: { transaction_id: result.id, otp: otpValue }
      });
      setOtpVerified(true);
    } catch (err) {
      alert("OTP Verification error: " + err.message);
    }
  };

  const handleDispute = async () => {
    try {
      await apiRequest("/payments/dispute", {
        method: "POST",
        body: { transaction_id: result.id, reason: "Customer says: This was me" }
      });
      setDisputeFiled(true);
    } catch (err) {
      alert("Dispute error: " + err.message);
    }
  };

  const currentRisk = result ? (result.risk_score || result.risk || 0) : 0.12;

  return (
    <div className={`min-h-screen w-screen flex flex-col justify-between overflow-x-hidden transition-colors duration-200 ${
      isNude 
        ? "bg-nude-50 text-nude-900 nude-grid selection:bg-nude-700 selection:text-white" 
        : "bg-slate-950 text-white cyber-grid selection:bg-indigo-500 selection:text-white"
    }`}>
      {/* Top Header */}
      <header className={`w-full border-b px-6 py-3 flex justify-between items-center text-xs font-mono transition-colors ${
        isNude 
          ? "bg-white/90 border-nude-200 shadow-sm text-nude-900" 
          : "bg-slate-950/70 border-slate-800 text-slate-400"
      }`}>
        <div className="flex items-center gap-3">
          <div className={`w-7 h-7 rounded-lg flex items-center justify-center ${
            isNude ? "bg-nude-800 text-white shadow-sm" : "bg-indigo-600 glow-indigo text-white"
          }`}>
            <ShieldCheck className="w-4 h-4" />
          </div>
          <span className={`font-bold tracking-wide ${isNude ? "text-nude-900" : "text-white"}`}>
            SmartPay Guard &bull; Customer Gateway
          </span>
          <span className={`px-2 py-0.5 rounded-full font-semibold text-[10px] border ${
            isNude ? "bg-emerald-50 text-emerald-800 border-emerald-300" : "bg-emerald-950 text-emerald-400 border border-emerald-800"
          }`}>
            TLS 1.3 SECURE
          </span>
        </div>

        <div className="flex items-center gap-3">
          <ThemeToggle />

          <button
            onClick={() => window.location.href = "/dashboard"}
            className={`px-2.5 py-1 rounded-lg border font-semibold transition-colors flex items-center gap-1.5 text-xs ${
              isNude 
                ? "bg-white border-nude-200 text-nude-800 hover:bg-nude-100 hover:border-nude-300" 
                : "bg-slate-900 border-slate-700 text-slate-300 hover:text-white hover:border-slate-600"
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5 text-amber-700 dark:text-indigo-400" />
            <span>Dashboard</span>
          </button>

          <button
            onClick={() => {
              localStorage.clear();
              window.location.href = "/login";
            }}
            className={`flex items-center gap-1.5 transition-colors ${
              isNude ? "text-nude-600 hover:text-nude-900" : "text-slate-400 hover:text-white"
            }`}
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 flex items-center justify-center p-6 md:p-10">
        <div className="w-full max-w-4xl grid md:grid-cols-12 gap-8 items-start">
          
          {/* Left Column: Guarantees & Biometrics (5 cols) */}
          <div className="md:col-span-5 space-y-4">
            <div className={`p-5 rounded-2xl border space-y-3 transition-all ${
              isNude ? "bg-white border-nude-200 shadow-sm text-nude-900" : "glass-panel border-slate-800 text-white"
            }`}>
              <span className={`text-[10px] font-mono font-bold uppercase tracking-wider ${
                isNude ? "text-amber-800" : "text-indigo-400"
              }`}>
                TRANSACTION PROTECTION
              </span>
              <h2 className={`text-xl font-bold ${isNude ? "text-nude-950" : "text-white"}`}>Why this payment is safe</h2>
              <p className={`text-xs leading-relaxed ${isNude ? "text-nude-600" : "text-slate-400"}`}>
                Every payment undergoes continuous feature analysis combining your habitual velocity, device fingerprint, and neural risk scoring in under <strong>300 ms</strong>.
              </p>

              <div className={`space-y-2 pt-2 text-xs font-mono ${isNude ? "text-nude-700" : "text-slate-300"}`}>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Real-time anomaly scoring (&lt; 300 ms)</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Instant 2FA challenge on new locations</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>1-Tap "This Was Me" dispute resolution</span>
                </div>
              </div>
            </div>

            {/* Behavioural Biometrics Tracker */}
            <BiometricsTracker typingSpeed={keyFlightTime} humanProbability={98.8} />

            {/* Quick Presets for Demo / Testing */}
            <div className={`p-4 rounded-xl border space-y-2 text-xs ${
              isNude ? "bg-white border-nude-200 shadow-sm" : "bg-slate-900/60 border-slate-800/80"
            }`}>
              <p className={`text-[10px] font-mono uppercase font-semibold ${isNude ? "text-nude-600" : "text-slate-400"}`}>
                Test Vectors (Blueprint Sec. 4 & 11):
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setForm({ payee: "priya@okbank", amount: "500", method: "UPI" })}
                  className={`px-2.5 py-1 rounded-lg border text-xs font-mono transition-colors ${
                    isNude 
                      ? "bg-emerald-50 border-emerald-300 text-emerald-800 hover:bg-emerald-100" 
                      : "bg-emerald-950/80 border-emerald-800 text-emerald-300 hover:bg-emerald-900/60"
                  }`}
                >
                  Safe: Rs 500 (Swiggy)
                </button>
                <button
                  type="button"
                  onClick={() => setForm({ payee: "giftcard-vendor-pune", amount: "8500", method: "CARD" })}
                  className={`px-2.5 py-1 rounded-lg border text-xs font-mono transition-colors ${
                    isNude 
                      ? "bg-amber-50 border-amber-300 text-amber-800 hover:bg-amber-100" 
                      : "bg-amber-950/80 border-amber-800 text-amber-300 hover:bg-amber-900/60"
                  }`}
                >
                  Review: Rs 8,500 (OTP)
                </button>
                <button
                  type="button"
                  onClick={() => setForm({ payee: "crypto-intl-hub", amount: "48000", method: "CARD" })}
                  className={`px-2.5 py-1 rounded-lg border text-xs font-mono transition-colors ${
                    isNude 
                      ? "bg-rose-50 border-rose-300 text-rose-800 hover:bg-rose-100" 
                      : "bg-rose-950/80 border-rose-800 text-rose-300 hover:bg-rose-900/60"
                  }`}
                >
                  Blocked: Rs 48,000
                </button>
              </div>
            </div>
          </div>

          {/* Right Column: Interactive Send Money Card (7 cols) */}
          <div className="md:col-span-7">
            <div className={`rounded-3xl p-6 sm:p-7 border shadow-xl space-y-5 transition-all ${
              isNude 
                ? "bg-white border-nude-200 text-nude-900" 
                : "glass-panel-glow border-slate-800 text-white"
            }`}>
              
              <div className="flex justify-between items-center">
                <h3 className={`text-xl font-bold flex items-center gap-2 ${isNude ? "text-nude-950" : "text-white"}`}>
                  <Send className={`w-5 h-5 ${isNude ? "text-amber-700" : "text-indigo-400"}`} />
                  Send Money
                </h3>
                <span className={`text-xs font-mono ${isNude ? "text-nude-600" : "text-slate-400"}`}>
                  Account: Priya Sharma (Savings)
                </span>
              </div>

              <form onSubmit={submit} className="space-y-4">
                {/* Payee VPA / Account */}
                <div>
                  <label className={`block text-xs font-mono font-medium mb-1.5 ${isNude ? "text-nude-700" : "text-slate-300"}`}>
                    RECIPIENT VPA / PHONE / ACCOUNT
                  </label>
                  <input
                    required
                    value={form.payee}
                    onKeyDown={handleKeyDown}
                    onChange={(e) => setForm({ ...form, payee: e.target.value })}
                    placeholder="priya@okbank"
                    className={`w-full px-3.5 py-2.5 rounded-xl text-xs font-mono outline-none border transition-colors ${
                      isNude 
                        ? "bg-nude-50 border-nude-200 text-nude-900 placeholder-nude-400 focus:border-nude-600 focus:ring-1 focus:ring-nude-600" 
                        : "bg-slate-950/80 border-slate-800 text-white placeholder-slate-500 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                    }`}
                  />
                </div>

                {/* Amount with large currency display */}
                <div>
                  <label className={`block text-xs font-mono font-medium mb-1.5 ${isNude ? "text-nude-700" : "text-slate-300"}`}>
                    TRANSFER AMOUNT (INR)
                  </label>
                  <div className="relative">
                    <span className={`absolute left-4 top-1/2 -translate-y-1/2 text-2xl font-bold font-mono ${
                      isNude ? "text-nude-500" : "text-slate-500"
                    }`}>
                      Rs
                    </span>
                    <input
                      required
                      type="number"
                      min="1"
                      value={form.amount}
                      onKeyDown={handleKeyDown}
                      onChange={(e) => setForm({ ...form, amount: e.target.value })}
                      placeholder="12,500"
                      className={`w-full pl-14 pr-4 py-3 rounded-2xl text-3xl font-extrabold font-mono tabular-nums outline-none transition-all border-2 ${
                        isNude 
                          ? "bg-nude-50 border-nude-300 text-nude-950 focus:border-nude-700 glow-nude" 
                          : "bg-slate-950/90 border-indigo-500/80 text-white focus:border-indigo-400 glow-indigo"
                      }`}
                    />
                  </div>
                </div>

                {/* Payment Method Selector */}
                <div className="grid grid-cols-3 gap-2 pt-1">
                  {[
                    { id: "UPI", label: "Instant UPI", icon: Smartphone },
                    { id: "CARD", label: "Debit / Credit", icon: CreditCard },
                    { id: "WALLET", label: "Wallet", icon: Wallet }
                  ].map((m) => {
                    const Icon = m.icon;
                    const isSelected = form.method === m.id;
                    return (
                      <button
                        type="button"
                        key={m.id}
                        onClick={() => setForm({ ...form, method: m.id })}
                        className={`flex items-center justify-center gap-2 py-2 px-3 rounded-xl border text-xs font-mono transition-all ${
                          isSelected
                            ? isNude
                              ? "bg-nude-800 text-white border-nude-800 shadow-sm font-bold"
                              : "bg-indigo-600 text-white border-indigo-500 shadow-md shadow-indigo-600/30 font-bold"
                            : isNude
                              ? "bg-nude-50 border-nude-200 text-nude-700 hover:bg-nude-100"
                              : "bg-slate-950/60 border-slate-800 text-slate-400 hover:text-white hover:border-slate-700"
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                        <span>{m.id}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Dynamic Live Risk Meter */}
                <div className={`p-3 rounded-xl border space-y-1.5 font-mono text-xs ${
                  isNude ? "bg-nude-50 border-nude-200" : "bg-slate-950/70 border-slate-800/80"
                }`}>
                  <div className="flex justify-between items-center">
                    <span className={`flex items-center gap-1.5 ${isNude ? "text-nude-700" : "text-slate-400"}`}>
                      <Activity className="w-3.5 h-3.5 text-emerald-600" />
                      Live Pre-Score Check:
                    </span>
                    <span className="font-bold text-emerald-600">
                      LOW RISK ({Math.round(currentRisk * 100)}%)
                    </span>
                  </div>
                  <div className={`w-full h-1.5 rounded-full overflow-hidden ${isNude ? "bg-nude-200" : "bg-slate-900"}`}>
                    <div 
                      className="h-full bg-gradient-to-r from-emerald-500 via-amber-400 to-rose-500 rounded-full transition-all duration-300" 
                      style={{ width: `${Math.max(currentRisk * 100, 10)}%` }}
                    />
                  </div>
                </div>

                {error && (
                  <div className={`p-3 rounded-xl border text-xs font-mono ${
                    isNude ? "bg-rose-50 border-rose-200 text-rose-800" : "bg-rose-950/50 border-rose-800 text-rose-300"
                  }`}>
                    {typeof error === "string" ? error : JSON.stringify(error)}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={busy}
                  className={`w-full py-3.5 rounded-xl font-mono font-bold tracking-wider text-xs uppercase transition-all flex items-center justify-center gap-2 disabled:opacity-50 ${
                    isNude 
                      ? "bg-nude-800 hover:bg-nude-900 text-white shadow-md shadow-nude-800/20" 
                      : "bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-600 text-white shadow-lg shadow-indigo-600/30"
                  }`}
                >
                  {busy ? "Evaluating Neural Risk Engine..." : "Pay Securely"}
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>

              {/* THREE OUTCOME STATES (Blueprint Section 4.2) */}
              {result && (
                <div className="pt-2 animate-slide-down">
                  {/* STATE 1: APPROVED */}
                  {result.status === "APPROVED" && (
                    <div className="p-5 rounded-2xl bg-emerald-950/50 border-2 border-emerald-500/80 glow-emerald space-y-3">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-emerald-500 flex items-center justify-center text-slate-950 font-bold">
                          <CheckCircle2 className="w-5 h-5" />
                        </div>
                        <div>
                          <h4 className="text-base font-bold text-white">Payment Sent Instantly</h4>
                          <p className="text-xs text-emerald-300 font-mono">Status: APPROVED &bull; Transaction #{result.id}</p>
                        </div>
                      </div>
                      <p className="text-xs text-slate-300">
                        Funds dispatched to <strong>{result.payee}</strong> via {result.method}. All security checks passed.
                      </p>
                    </div>
                  )}

                  {/* STATE 2: REVIEW (OTP CHALLENGE) */}
                  {result.status === "REVIEW" && (
                    <div className="p-5 rounded-2xl bg-amber-950/50 border-2 border-amber-500/80 glow-amber space-y-3">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-amber-500 flex items-center justify-center text-slate-950 font-bold">
                          <AlertTriangle className="w-5 h-5" />
                        </div>
                        <div>
                          <h4 className="text-base font-bold text-white">Quick Check Needed (2FA)</h4>
                          <p className="text-xs text-amber-300 font-mono">Status: REVIEW &bull; Risk Score: {result.risk_score}</p>
                        </div>
                      </div>

                      <p className="text-xs text-slate-300">
                        Unusual activity detected ({result.reasons?.join(", ") || "New recipient"}). Enter the 6-digit SMS code to confirm transfer:
                      </p>

                      {!otpVerified ? (
                        <div className="flex gap-2 items-center pt-1 font-mono">
                          <input
                            type="text"
                            maxLength="6"
                            placeholder="482910"
                            value={otpValue}
                            onChange={(e) => setOtpValue(e.target.value)}
                            className="w-32 px-3 py-2 bg-slate-950 border border-amber-500/60 rounded-xl text-center text-sm font-bold tracking-widest text-white outline-none focus:border-amber-400"
                          />
                          <button
                            type="button"
                            onClick={handleVerifyOtp}
                            className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs transition-colors"
                          >
                            Verify & Dispatch
                          </button>
                        </div>
                      ) : (
                        <div className="p-2.5 rounded-lg bg-emerald-950 text-emerald-300 text-xs font-mono font-bold flex items-center gap-2">
                          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                          OTP Confirmed! Transaction marked APPROVED.
                        </div>
                      )}
                    </div>
                  )}

                  {/* STATE 3: BLOCKED */}
                  {result.status === "BLOCKED" && (
                    <div className="p-5 rounded-2xl bg-rose-950/50 border-2 border-rose-500/80 glow-rose space-y-3">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-rose-500 flex items-center justify-center text-white font-bold">
                          <XCircle className="w-5 h-5" />
                        </div>
                        <div>
                          <h4 className="text-base font-bold text-white">Payment Stopped For Your Safety</h4>
                          <p className="text-xs text-rose-300 font-mono">Status: BLOCKED &bull; Risk Score: {result.risk_score}</p>
                        </div>
                      </div>

                      <p className="text-xs text-slate-300">
                        High anomaly signals detected:
                      </p>
                      <ul className="text-xs text-rose-300 font-mono list-disc list-inside space-y-0.5">
                        {result.reasons?.map((r, i) => (
                          <li key={i}>{r}</li>
                        ))}
                      </ul>

                      {/* Standout Feature #4: Customer feedback loop "This was me" */}
                      <div className="pt-2 border-t border-slate-800 flex items-center gap-3 font-mono">
                        {!disputeFiled ? (
                          <button
                            type="button"
                            onClick={handleDispute}
                            className="px-3.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-slate-200 border border-slate-700 font-bold transition-colors"
                          >
                            &ldquo;This was me&rdquo; (Raise Dispute)
                          </button>
                        ) : (
                          <span className="text-xs text-amber-400 font-bold">
                            &check; Dispute filed. Sent as fresh label to Retraining Pipeline.
                          </span>
                        )}
                        <span className="text-[11px] text-slate-400">Call Support: 1800-SMARTPAY</span>
                      </div>
                    </div>
                  )}
                </div>
              )}

            </div>
          </div>

        </div>
      </main>

      <footer className="border-t border-slate-900 bg-slate-950/80 px-6 py-2.5 text-center text-slate-600 text-[11px] font-mono">
        Bank-Grade Real-Time Payment Guard &bull; Calibrated Decision Engine &bull; PCI-DSS Ready
      </footer>
    </div>
  );
}
