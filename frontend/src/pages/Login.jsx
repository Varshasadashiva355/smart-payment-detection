import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { 
  ShieldCheck, 
  Lock, 
  Mail, 
  ArrowRight, 
  Activity, 
  Radio, 
  Cpu, 
  HardDrive, 
  Eye, 
  EyeOff, 
  Globe 
} from "lucide-react";
import { login } from "../api";
import { translations } from "../i18n";
import { useTheme } from "../context/ThemeContext";
import ThemeToggle from "../components/ThemeToggle";

export default function Login() {
  const { isNude } = useTheme();
  const nav = useNavigate();
  const [f, setF] = useState({ email: "analyst@smartpay.com", password: "Password123!" });
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [lang, setLang] = useState("en");

  const t = translations[lang] || translations.en;

  async function submit(e) {
    if (e) e.preventDefault();
    setBusy(true);
    setErr("");
    try {
      const r = await login(f.email, f.password);
      localStorage.setItem("spd_token", r.access_token);
      localStorage.setItem("spd_role", r.role);
      localStorage.setItem("smartpay_token", r.access_token);
      localStorage.setItem("smartpay_user", JSON.stringify({ email: f.email, role: r.role }));
      nav(r.role === "customer" ? "/pay" : "/dashboard");
    } catch (ex) {
      setErr(ex.message || "Failed to authenticate. Please check your credentials.");
    } finally {
      setBusy(false);
    }
  }

  const handleQuickLogin = (email, role) => {
    setF({ email, password: "Password123!" });
    setBusy(true);
    login(email, "Password123!")
      .then((r) => {
        localStorage.setItem("spd_token", r.access_token);
        localStorage.setItem("spd_role", r.role);
        localStorage.setItem("smartpay_token", r.access_token);
        localStorage.setItem("smartpay_user", JSON.stringify({ email, role: r.role }));
        nav(r.role === "customer" ? "/pay" : "/dashboard");
      })
      .catch((ex) => setErr(ex.message))
      .finally(() => setBusy(false));
  };

  return (
    <div className={`min-h-screen w-screen flex flex-col justify-between overflow-x-hidden transition-colors duration-200 ${
      isNude 
        ? "bg-nude-50 text-nude-900 nude-grid selection:bg-nude-700 selection:text-white" 
        : "bg-slate-950 text-white cyber-grid selection:bg-indigo-500 selection:text-white"
    }`}>
      {/* Background ambient lighting */}
      <div className={`fixed -top-40 -left-40 w-96 h-96 rounded-full blur-[140px] pointer-events-none ${
        isNude ? "bg-amber-400/10" : "bg-indigo-600/20"
      }`} />
      <div className={`fixed top-1/2 -right-40 w-96 h-96 rounded-full blur-[140px] pointer-events-none ${
        isNude ? "bg-emerald-500/10" : "bg-emerald-600/15"
      }`} />

      {/* Top Telemetry Ticker */}
      <header className={`w-full border-b px-6 py-2.5 flex justify-between items-center text-xs font-mono transition-colors ${
        isNude ? "bg-white/90 border-nude-200 shadow-sm text-nude-900" : "bg-slate-950/70 border-slate-800 text-slate-400"
      }`}>
        <div className="flex items-center gap-4 overflow-x-auto">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
            <span className={`font-bold ${isNude ? "text-nude-950" : "text-white"}`}>SMARTPAY AI KERNEL</span>
          </div>
          <span className="hidden sm:inline">•</span>
          <span className={`hidden sm:inline flex items-center gap-1.5 ${isNude ? "text-amber-800 font-semibold" : "text-indigo-300"}`}>
            <Radio className="w-3.5 h-3.5 text-amber-600 dark:text-indigo-400" />
            Kafka: 480 msg/s
          </span>
          <span className="hidden sm:inline">•</span>
          <span className={`hidden sm:inline flex items-center gap-1.5 ${isNude ? "text-nude-700 font-semibold" : "text-amber-300"}`}>
            <HardDrive className="w-3.5 h-3.5 text-amber-600" />
            HDFS: 1.0 TB Parquet
          </span>
          <span className="hidden sm:inline">•</span>
          <span className={`hidden sm:inline flex items-center gap-1.5 ${isNude ? "text-emerald-700 font-semibold" : "text-emerald-300"}`}>
            <Cpu className="w-3.5 h-3.5 text-emerald-600" />
            Latency: &lt; 8ms
          </span>
        </div>

        {/* Right Controls: Theme Toggle & Language selector */}
        <div className="flex items-center gap-3">
          <ThemeToggle />

          <div className="flex items-center gap-1.5">
            <Globe className={`w-3.5 h-3.5 ${isNude ? "text-nude-500" : "text-slate-400"}`} />
            <div className={`flex rounded-lg p-0.5 text-[11px] border ${
              isNude ? "bg-nude-100 border-nude-200" : "bg-slate-900 border-slate-800"
            }`}>
              <button 
                onClick={() => setLang("en")} 
                className={`px-2 py-0.5 rounded font-bold transition-colors ${
                  lang === 'en' 
                    ? (isNude ? 'bg-nude-800 text-white shadow-sm' : 'bg-indigo-600 text-white') 
                    : (isNude ? 'text-nude-600 hover:text-nude-950' : 'text-slate-400 hover:text-white')
                }`}
              >
                EN
              </button>
              <button 
                onClick={() => setLang("hi")} 
                className={`px-2 py-0.5 rounded font-bold transition-colors ${
                  lang === 'hi' 
                    ? (isNude ? 'bg-nude-800 text-white shadow-sm' : 'bg-indigo-600 text-white') 
                    : (isNude ? 'text-nude-600 hover:text-nude-950' : 'text-slate-400 hover:text-white')
                }`}
              >
                हिन्दी
              </button>
              <button 
                onClick={() => setLang("kn")} 
                className={`px-2 py-0.5 rounded font-bold transition-colors ${
                  lang === 'kn' 
                    ? (isNude ? 'bg-nude-800 text-white shadow-sm' : 'bg-indigo-600 text-white') 
                    : (isNude ? 'text-nude-600 hover:text-nude-950' : 'text-slate-400 hover:text-white')
                }`}
              >
                ಕನ್ನಡ
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Grid View */}
      <main className="flex-1 flex items-center justify-center p-6 md:p-12">
        <div className="w-full max-w-5xl grid lg:grid-cols-12 gap-8 items-center">
          
          {/* Left Column: Brand, Radar Scan & System Capabilities (7 cols) */}
          <div className="lg:col-span-7 space-y-6">
            <div className="flex items-center gap-3">
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shadow-md ${
                isNude ? "bg-nude-800 text-white shadow-nude-800/20" : "bg-gradient-to-tr from-indigo-600 to-indigo-500 glow-indigo text-white"
              }`}>
                <ShieldCheck className="w-7 h-7" />
              </div>
              <div>
                <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white flex items-center gap-2">
                  {t.brand_title}
                  <span className="px-2 py-0.5 text-[10px] font-mono font-bold bg-indigo-950 text-indigo-400 border border-indigo-800 rounded-full">
                    ENTERPRISE
                  </span>
                </h1>
                <p className="text-xs sm:text-sm text-indigo-300 font-mono">
                  {t.brand_tagline}
                </p>
              </div>
            </div>

            <p className="text-slate-300 text-sm leading-relaxed max-w-xl">
              High-velocity payment defense platform scoring every UPI, Card, and Wallet transaction under <strong>300 ms</strong>. Powered by an enterprise <strong>Apache Kafka</strong> streaming bus, <strong>Hadoop HDFS</strong> lakehouse, and <strong>Apache Hive</strong> analytical feature aggregations.
            </p>

            {/* Live Security Feature Tags */}
            <div className="grid grid-cols-2 gap-3 max-w-lg text-xs font-mono">
              <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 flex items-center gap-2.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0"></span>
                <span className="text-slate-200">Hybrid ML + Rules (40/60)</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 flex items-center gap-2.5">
                <span className="w-2 h-2 rounded-full bg-indigo-400 shrink-0"></span>
                <span className="text-slate-200">Explainable AI (SHAP XAI)</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 flex items-center gap-2.5">
                <span className="w-2 h-2 rounded-full bg-cyan-400 shrink-0"></span>
                <span className="text-slate-200">Fraud Ring Network Graph</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 flex items-center gap-2.5">
                <span className="w-2 h-2 rounded-full bg-amber-400 shrink-0"></span>
                <span className="text-slate-200">Geo-Velocity Radar Check</span>
              </div>
            </div>

            {/* Quick 1-Click Persona Cards */}
            <div className="pt-2">
              <p className={`text-xs font-mono uppercase tracking-wider mb-2.5 font-semibold ${
                isNude ? "text-nude-600" : "text-slate-400"
              }`}>
                One-Click Demo Credentials:
              </p>
              <div className="grid sm:grid-cols-3 gap-2.5 max-w-xl">
                <button
                  type="button"
                  onClick={() => handleQuickLogin("analyst@smartpay.com", "analyst")}
                  className={`p-3 rounded-xl border text-left group transition-all ${
                    isNude 
                      ? "bg-white border-nude-200 hover:border-nude-400 hover:bg-nude-50 shadow-sm" 
                      : "bg-slate-900/90 border-indigo-500/40 hover:border-indigo-400 hover:bg-slate-850"
                  }`}
                >
                  <div className="flex justify-between items-center mb-1">
                    <span className={`text-xs font-bold ${isNude ? "text-nude-900 group-hover:text-amber-800" : "text-white group-hover:text-indigo-300"}`}>
                      Alex Chen
                    </span>
                    <span className={`text-[9px] font-mono px-1.5 py-0.5 rounded font-bold ${
                      isNude ? "bg-nude-100 text-nude-800 border border-nude-200" : "bg-indigo-950 text-indigo-400"
                    }`}>
                      ANALYSIS
                    </span>
                  </div>
                  <p className={`text-[11px] ${isNude ? "text-nude-600" : "text-slate-400"}`}>Live Dashboard & Queue</p>
                </button>

                <button
                  type="button"
                  onClick={() => handleQuickLogin("priya.sharma@example.com", "customer")}
                  className={`p-3 rounded-xl border text-left group transition-all ${
                    isNude 
                      ? "bg-white border-nude-200 hover:border-emerald-300 hover:bg-nude-50 shadow-sm" 
                      : "bg-slate-900/90 border-slate-800 hover:border-emerald-500/60 hover:bg-slate-850"
                  }`}
                >
                  <div className="flex justify-between items-center mb-1">
                    <span className={`text-xs font-bold ${isNude ? "text-nude-900 group-hover:text-emerald-700" : "text-white group-hover:text-emerald-300"}`}>
                      Priya Sharma
                    </span>
                    <span className={`text-[9px] font-mono px-1.5 py-0.5 rounded font-bold ${
                      isNude ? "bg-emerald-50 text-emerald-800 border border-emerald-200" : "bg-emerald-950 text-emerald-400"
                    }`}>
                      CUSTOMER
                    </span>
                  </div>
                  <p className={`text-[11px] ${isNude ? "text-nude-600" : "text-slate-400"}`}>Instant Pay & OTP Challenge</p>
                </button>

                <button
                  type="button"
                  onClick={() => handleQuickLogin("admin@smartpay.com", "admin")}
                  className={`p-3 rounded-xl border text-left group transition-all ${
                    isNude 
                      ? "bg-white border-nude-200 hover:border-amber-400 hover:bg-nude-50 shadow-sm" 
                      : "bg-slate-900/90 border-slate-800 hover:border-amber-500/60 hover:bg-slate-850"
                  }`}
                >
                  <div className="flex justify-between items-center mb-1">
                    <span className={`text-xs font-bold ${isNude ? "text-nude-900 group-hover:text-amber-800" : "text-white group-hover:text-amber-300"}`}>
                      Sarah Jenkins
                    </span>
                    <span className={`text-[9px] font-mono px-1.5 py-0.5 rounded font-bold ${
                      isNude ? "bg-amber-50 text-amber-800 border border-amber-200" : "bg-amber-950 text-amber-400"
                    }`}>
                      DIRECTOR
                    </span>
                  </div>
                  <p className={`text-[11px] ${isNude ? "text-nude-600" : "text-slate-400"}`}>Policy Tuning & Hive Lake</p>
                </button>
              </div>
            </div>
          </div>

          {/* Right Column: Sign In Card (5 cols) */}
          <div className="lg:col-span-5">
            <div className={`rounded-3xl p-7 border relative overflow-hidden transition-all ${
              isNude 
                ? "bg-white border-nude-200 shadow-xl text-nude-900" 
                : "glass-panel-glow border-slate-800 shadow-2xl text-white"
            }`}>
              <div className="mb-6">
                <span className={`px-2.5 py-1 rounded-full text-[10px] font-mono border ${
                  isNude ? "bg-nude-100 text-nude-800 border-nude-200 font-semibold" : "bg-slate-800 text-slate-300 border-slate-700"
                }`}>
                  AUTHENTICATION GATEWAY
                </span>
                <h2 className={`text-xl font-bold mt-2 ${isNude ? "text-nude-950" : "text-white"}`}>Sign in to Console</h2>
                <p className={`text-xs ${isNude ? "text-nude-600" : "text-slate-400"}`}>Enter your credentials or use a 1-click persona above.</p>
              </div>

              <form onSubmit={submit} className="space-y-4">
                <div>
                  <label className={`block text-xs font-mono font-medium mb-1.5 ${isNude ? "text-nude-700" : "text-slate-300"}`}>
                    CORPORATE IDENTITY / EMAIL
                  </label>
                  <div className="relative">
                    <Mail className={`w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 ${isNude ? "text-nude-400" : "text-slate-500"}`} />
                    <input
                      type="email"
                      required
                      value={f.email}
                      onChange={(e) => setF({ ...f, email: e.target.value })}
                      placeholder="analyst@smartpay.com"
                      className={`w-full pl-10 pr-3 py-2.5 rounded-xl text-xs font-mono outline-none border transition-colors ${
                        isNude 
                          ? "bg-nude-50 border-nude-200 text-nude-900 placeholder-nude-400 focus:border-nude-600 focus:ring-1 focus:ring-nude-600" 
                          : "bg-slate-950/80 border-slate-800 text-white placeholder-slate-500 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                      }`}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between items-center mb-1.5">
                    <label className={`text-xs font-mono font-medium ${isNude ? "text-nude-700" : "text-slate-300"}`}>
                      ENCRYPTED PASSCODE
                    </label>
                    <span className={`text-[10px] font-mono ${isNude ? "text-nude-400" : "text-slate-500"}`}>256-bit AES</span>
                  </div>
                  <div className="relative">
                    <Lock className={`w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 ${isNude ? "text-nude-400" : "text-slate-500"}`} />
                    <input
                      type={showPass ? "text" : "password"}
                      required
                      value={f.password}
                      onChange={(e) => setF({ ...f, password: e.target.value })}
                      className={`w-full pl-10 pr-10 py-2.5 rounded-xl text-xs font-mono outline-none border transition-colors ${
                        isNude 
                          ? "bg-nude-50 border-nude-200 text-nude-900 placeholder-nude-400 focus:border-nude-600 focus:ring-1 focus:ring-nude-600" 
                          : "bg-slate-950/80 border-slate-800 text-white placeholder-slate-500 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPass(!showPass)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
                    >
                      {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {err && (
                  <div className={`p-3 rounded-xl border text-xs font-mono ${
                    isNude ? "bg-rose-50 border-rose-200 text-rose-800" : "bg-rose-950/50 border-rose-800 text-rose-300"
                  }`}>
                    {err}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={busy}
                  className={`w-full py-3 px-4 rounded-xl text-xs font-bold font-mono tracking-wider uppercase transition-all flex items-center justify-center gap-2 disabled:opacity-50 ${
                    isNude 
                      ? "bg-nude-800 hover:bg-nude-900 text-white shadow-md shadow-nude-800/20" 
                      : "bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-600 text-white shadow-lg shadow-indigo-600/30"
                  }`}
                >
                  {busy ? "Authenticating Session..." : "Access Control Center"}
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>

              <div className={`mt-6 pt-4 border-t flex justify-between items-center text-[10px] font-mono ${
                isNude ? "border-nude-200 text-nude-500" : "border-slate-800/80 text-slate-500"
              }`}>
                <span>SOC-2 TYPE II COMPLIANT</span>
                <span>TLS 1.3 ENCRYPTION</span>
              </div>
            </div>
          </div>

        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-900 bg-slate-950/80 px-6 py-3 text-center text-slate-600 text-[11px] font-mono">
        SmartPay Guard Platform &bull; Apache Kafka &bull; Apache Hadoop HDFS &bull; Apache Hive &bull; Scikit-Learn
      </footer>
    </div>
  );
}
