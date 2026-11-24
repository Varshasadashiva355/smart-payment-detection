import React, { useState } from 'react';
import { ShieldCheck, Eye, EyeOff, Lock, ArrowRight, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function LoginScreen() {
  const { login } = useAuth();
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState('priya.sharma@example.com');
  const [password, setPassword] = useState('Password123!');
  const [fullName, setFullName] = useState('Priya Sharma');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
    } catch (err) {
      setError(err.message || 'Email or password is incorrect');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickFill = (roleEmail, rolePass, roleName) => {
    setEmail(roleEmail);
    setPassword(rolePass);
    if (roleName) setFullName(roleName);
  };

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
      <div className="max-w-4xl w-full bg-white rounded-card shadow-xl overflow-hidden flex flex-col md:flex-row border border-slate-200">
        
        {/* Left Side: Brand Promise (Indigo card as in Figure 2) */}
        <div className="md:w-5/12 bg-brand-600 text-white p-8 md:p-10 flex flex-col justify-between relative overflow-hidden">
          <div className="absolute -right-10 -bottom-10 w-44 h-44 rounded-full bg-brand-500/30 blur-2xl pointer-events-none" />
          
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-10 h-10 rounded-lg bg-white/10 flex items-center justify-center backdrop-blur-sm">
                <ShieldCheck className="w-6 h-6 text-white" />
              </div>
              <h2 className="text-xl font-bold tracking-tight text-white">SmartPay Guard</h2>
            </div>
            
            <p className="text-brand-100 text-sm font-medium mt-1 mb-8">
              Detect fraud before it happens.
            </p>

            <ul className="space-y-4 text-xs font-medium text-brand-50">
              <li className="flex items-center gap-3">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 shrink-0 shadow-sm" />
                <span>Real-time risk scoring (&lt; 300 ms)</span>
              </li>
              <li className="flex items-center gap-3">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 shrink-0 shadow-sm" />
                <span>Explainable alerts &amp; SHAP contributions</span>
              </li>
              <li className="flex items-center gap-3">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 shrink-0 shadow-sm" />
                <span>Bank-grade security &amp; full audit trails</span>
              </li>
            </ul>
          </div>

          <div className="mt-8 pt-6 border-t border-brand-500/40 text-[11px] text-brand-200">
            Smart Payment Detection Blueprint • v1.0
          </div>
        </div>

        {/* Right Side: Minimal Form */}
        <div className="md:w-7/12 p-8 md:p-10 flex flex-col justify-center bg-white">
          <div className="mb-6">
            <h3 className="text-2xl font-bold text-slate-900 tracking-tight">
              {isRegister ? 'Create an account' : 'Welcome back'}
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              {isRegister ? 'Set up credentials to test the platform' : 'Sign in to continue to SmartPay Guard'}
            </p>
          </div>

          {error && (
            <div className="mb-4 p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-lg flex items-center gap-2">
              <Lock className="w-4 h-4 shrink-0 text-rose-500" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {isRegister && (
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Priya Sharma"
                  className="w-full text-xs px-3.5 py-2.5 border border-slate-300 rounded-btn focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.com"
                className="w-full text-xs px-3.5 py-2.5 border border-slate-300 rounded-btn focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-semibold text-slate-600">Password</label>
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="text-slate-400 hover:text-slate-600 text-xs flex items-center gap-1"
                >
                  {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  <span>{showPassword ? 'Hide' : 'Show'}</span>
                </button>
              </div>
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full text-xs px-3.5 py-2.5 border border-slate-300 rounded-btn focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 px-4 bg-brand-600 hover:bg-brand-500 active:bg-brand-700 disabled:opacity-50 text-white rounded-btn text-xs font-semibold shadow-md shadow-brand-600/20 transition-all flex items-center justify-center gap-2"
            >
              <span>{loading ? 'Authenticating...' : (isRegister ? 'Create Account' : 'Sign In')}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </form>

          {/* Quick Demo Pre-fill helpers */}
          <div className="mt-6 pt-5 border-t border-slate-100">
            <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-2">
              One-Click Demo Access:
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => handleQuickFill('priya.sharma@example.com', 'Password123!', 'Priya Sharma')}
                className="p-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-btn text-left transition"
              >
                <p className="text-xs font-semibold text-slate-800">Customer</p>
                <p className="text-[10px] text-slate-500">priya.sharma@example.com</p>
              </button>

              <button
                type="button"
                onClick={() => handleQuickFill('analyst@smartpay.com', 'Password123!', 'Alex Chen')}
                className="p-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-btn text-left transition"
              >
                <p className="text-xs font-semibold text-slate-800">Fraud Analyst</p>
                <p className="text-[10px] text-slate-500">analyst@smartpay.com</p>
              </button>
            </div>
          </div>

          <div className="mt-4 text-center text-xs text-slate-500">
            <button
              type="button"
              onClick={() => setIsRegister(!isRegister)}
              className="text-brand-600 hover:underline font-semibold"
            >
              {isRegister ? 'Already have an account? Sign in' : 'Create account'}
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
