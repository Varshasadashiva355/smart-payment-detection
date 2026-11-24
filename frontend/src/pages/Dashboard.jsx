import React, { useEffect, useState } from "react";
import { 
  ShieldCheck, 
  Activity, 
  AlertTriangle, 
  CheckCircle2, 
  XCircle, 
  ArrowRight, 
  Radio, 
  HardDrive, 
  Layers, 
  LogOut,
  RefreshCw,
  Search,
  Filter,
  BrainCircuit
} from "lucide-react";
import { getStats, getAlerts, decide, apiRequest } from "../api";
import useLiveFeed from "../hooks/useLiveFeed";
import NetworkGraph from "../components/NetworkGraph";
import ShapExplainer from "../components/ShapExplainer";
import GeoVelocityRadar from "../components/GeoVelocityRadar";
import LiveTransactionsGraph from "../components/LiveTransactionsGraph";
import ModelHealthScreen from "./ModelHealthScreen";
import { useTheme } from "../context/ThemeContext";
import ThemeToggle from "../components/ThemeToggle";

const PILL = {
  APPROVED: "bg-emerald-950/80 text-emerald-400 border border-emerald-800",
  REVIEW: "bg-amber-950/80 text-amber-400 border border-amber-800",
  BLOCKED: "bg-rose-950/80 text-rose-400 border border-rose-800"
};

const inr = (n) => "Rs " + Number(n || 0).toLocaleString("en-IN");

export default function Dashboard() {
  const { theme, isNude } = useTheme();
  const [stats, setStats] = useState(null);
  const [alerts, setAlerts] = useState([]);
  const [selectedAlert, setSelectedAlert] = useState(null);
  const [filterType, setFilterType] = useState("all");
  const [undoToast, setUndoToast] = useState(null);
  const [viewMode, setViewMode] = useState("graph_history"); // "graph_history" or "overview"
  const { events, online } = useLiveFeed();

  const PILL = isNude ? {
    APPROVED: "bg-emerald-50 text-emerald-800 border border-emerald-300 font-bold",
    REVIEW: "bg-amber-50 text-amber-800 border border-amber-300 font-bold",
    BLOCKED: "bg-rose-50 text-rose-800 border border-rose-300 font-bold"
  } : {
    APPROVED: "bg-emerald-950/80 text-emerald-400 border border-emerald-800",
    REVIEW: "bg-amber-950/80 text-amber-400 border border-amber-800",
    BLOCKED: "bg-rose-950/80 text-rose-400 border border-rose-800"
  };

  const load = () => {
    getStats().then(setStats).catch(() => {});
    getAlerts().then((res) => {
      setAlerts(res || []);
      if (res && res.length > 0 && !selectedAlert) {
        setSelectedAlert(res[0]);
      }
    }).catch(() => {});
  };

  useEffect(() => {
    load();
  }, []);

  useEffect(() => {
    if (events.length && events[0]?.status !== "APPROVED") {
      getAlerts().then(setAlerts).catch(() => {});
    }
  }, [events]);

  // Handle undo toast timer (8 seconds as in Blueprint Section 3 & 4.4)
  useEffect(() => {
    if (undoToast) {
      const timer = setTimeout(() => {
        setUndoToast(null);
      }, 8000);
      return () => clearTimeout(timer);
    }
  }, [undoToast]);

  async function act(id, action) {
    try {
      await decide(id, action, `Analyst action: ${action.toUpperCase()}`);
      const actedAlert = alerts.find((x) => (x.alert_id || x.id) === id);
      setUndoToast({ id, action, title: `Alert #${id} marked as ${action.toUpperCase()}` });
      setAlerts((a) => a.filter((x) => (x.alert_id || x.id) !== id));
      getStats().then(setStats).catch(() => {});
    } catch (err) {
      alert("Decision error: " + err.message);
    }
  }

  const handleUndo = async () => {
    if (!undoToast) return;
    try {
      await apiRequest(`/alerts/${undoToast.id}/undo`, { method: "POST" });
      setUndoToast(null);
      load();
    } catch (err) {
      alert("Undo error: " + err.message);
    }
  };

  const filteredAlerts = alerts.filter((a) => {
    if (filterType === "high_risk") return (a.risk || a.risk_score || 0) >= 0.75;
    return true;
  });

  return (
    <div className={`min-h-screen w-screen flex flex-col justify-between overflow-x-hidden transition-colors duration-200 ${
      isNude 
        ? "bg-nude-50 text-nude-900 nude-grid selection:bg-nude-700 selection:text-white" 
        : "bg-slate-950 text-white cyber-grid selection:bg-indigo-500 selection:text-white"
    }`}>
      {/* Top Command Bar */}
      <header className={`w-full border-b px-6 py-3 flex justify-between items-center text-xs font-mono transition-colors ${
        isNude 
          ? "bg-white/90 border-nude-200 shadow-sm backdrop-blur-md text-nude-900" 
          : "bg-slate-950/80 border-slate-800 text-white backdrop-blur-md"
      }`}>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <div className={`w-7 h-7 rounded-lg flex items-center justify-center ${
              isNude ? "bg-nude-800 text-white shadow-sm" : "bg-indigo-600 glow-indigo text-white"
            }`}>
              <ShieldCheck className="w-4 h-4" />
            </div>
            <span className={`font-bold text-sm ${isNude ? "text-nude-900" : "text-white"}`}>
              SmartPay Guard &bull; Executive Command Console
            </span>
          </div>

          <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
            online 
              ? (isNude ? 'bg-emerald-50 text-emerald-800 border border-emerald-300' : 'bg-emerald-950 text-emerald-400 border border-emerald-800') 
              : (isNude ? 'bg-amber-50 text-amber-800 border border-amber-300' : 'bg-amber-950 text-amber-400 border border-amber-800')
          }`}>
            <span className={`h-2 w-2 rounded-full ${online ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'}`}></span>
            {online ? "WebSocket Active" : "Reconnecting..."}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {/* Nude Luxury Theme Switcher */}
          <ThemeToggle className="mr-1" />

          <button
            onClick={() => window.location.href = "/pay"}
            className={`px-2.5 py-1.5 rounded-lg border font-semibold transition-colors flex items-center gap-1.5 text-xs ${
              isNude 
                ? "bg-white border-nude-200 text-nude-800 hover:bg-nude-100 hover:border-nude-300" 
                : "bg-slate-900 border-slate-700 text-slate-300 hover:text-white hover:border-slate-600"
            }`}
          >
            <span>Customer Pay</span>
          </button>

          <button
            onClick={() => window.location.href = "/console"}
            className={`px-2.5 py-1.5 rounded-lg border font-semibold transition-colors flex items-center gap-1.5 text-xs ${
              isNude 
                ? "bg-white border-nude-200 text-nude-800 hover:bg-nude-100 hover:border-nude-300" 
                : "bg-slate-900 border-slate-700 text-slate-300 hover:text-white hover:border-slate-600"
            }`}
          >
            <Layers className="w-3.5 h-3.5 text-amber-700 dark:text-indigo-400" />
            <span>Analyst Console</span>
          </button>

          <button
            onClick={() => window.location.href = "/bigdata"}
            className={`px-3 py-1.5 rounded-lg border font-bold transition-colors flex items-center gap-1.5 text-xs ${
              isNude 
                ? "bg-nude-200/80 border-nude-300 text-nude-900 hover:bg-nude-300" 
                : "bg-indigo-950/80 border-indigo-700 text-indigo-300 hover:bg-indigo-900"
            }`}
          >
            <Radio className="w-3.5 h-3.5 text-amber-700 dark:text-indigo-400" />
            <span>Big Data Fabric</span>
          </button>

          <button
            onClick={() => setViewMode("model_health")}
            className={`px-3 py-1.5 rounded-lg border font-bold transition-colors flex items-center gap-1.5 text-xs ${
              viewMode === "model_health"
                ? isNude
                  ? "bg-nude-800 text-white border-nude-800"
                  : "bg-indigo-600 text-white border-indigo-500"
                : isNude 
                  ? "bg-amber-100/90 border-amber-300 text-amber-950 hover:bg-amber-200" 
                  : "bg-indigo-950/80 border-indigo-700 text-indigo-300 hover:bg-indigo-900"
            }`}
          >
            <BrainCircuit className="w-3.5 h-3.5 text-amber-700 dark:text-indigo-400" />
            <span>Model Health</span>
          </button>

          <button
            onClick={() => {
              localStorage.clear();
              window.location.href = "/login";
            }}
            className={`flex items-center gap-1 transition-colors ml-2 ${
              isNude ? "text-nude-600 hover:text-nude-900" : "text-slate-400 hover:text-white"
            }`}
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 p-6 max-w-7xl mx-auto w-full space-y-6">
        
        {/* KPI Cards Row with Nude Luxury Palette */}
        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className={`p-4 rounded-2xl border space-y-1 transition-all ${
            isNude 
              ? "bg-white border-nude-200 shadow-sm hover:border-nude-300" 
              : "bg-slate-900/90 border-slate-800 shadow-xl"
          }`}>
            <span className={`text-[11px] font-mono uppercase ${isNude ? "text-nude-600 font-bold" : "text-slate-400"}`}>
              Transactions Scored (7d)
            </span>
            <p className={`text-3xl font-extrabold tabular-nums ${isNude ? "text-nude-900" : "text-white"}`}>
              {stats?.total || 12480}
            </p>
            <span className="text-[10px] font-mono text-emerald-600 font-semibold">&uarr; +8.2% volume surge</span>
          </div>

          <div className={`p-4 rounded-2xl border space-y-1 transition-all ${
            isNude 
              ? "bg-white border-nude-200 shadow-sm hover:border-nude-300" 
              : "bg-slate-900/90 border-slate-800 shadow-xl"
          }`}>
            <span className={`text-[11px] font-mono uppercase ${isNude ? "text-nude-600 font-bold" : "text-slate-400"}`}>
              Fraud Losses Prevented
            </span>
            <p className="text-3xl font-extrabold text-emerald-600 tabular-nums">
              {stats ? inr(stats.blocked_amount) : "Rs 4,20,000"}
            </p>
            <span className={`text-[10px] font-mono ${isNude ? "text-nude-500" : "text-slate-400"}`}>
              {stats?.blocked || 2} accounts blocked
            </span>
          </div>

          <div className={`p-4 rounded-2xl border space-y-1 transition-all ${
            isNude 
              ? "bg-white border-nude-200 shadow-sm hover:border-nude-300" 
              : "bg-slate-900/90 border-slate-800 shadow-xl"
          }`}>
            <span className={`text-[11px] font-mono uppercase ${isNude ? "text-nude-600 font-bold" : "text-slate-400"}`}>
              Mean Anomaly Score
            </span>
            <p className="text-3xl font-extrabold text-amber-600 tabular-nums">
              {stats?.avg_risk || 0.18}
            </p>
            <span className={`text-[10px] font-mono ${isNude ? "text-nude-500" : "text-slate-400"}`}>
              Baseline Target &lt; 0.20
            </span>
          </div>

          <div className={`p-4 rounded-2xl border space-y-1 transition-all ${
            isNude 
              ? "bg-white border-nude-200 shadow-sm hover:border-nude-300" 
              : "bg-slate-900/90 border-slate-800 shadow-xl"
          }`}>
            <span className={`text-[11px] font-mono uppercase ${isNude ? "text-nude-600 font-bold" : "text-slate-400"}`}>
              Active Review Queue
            </span>
            <p className="text-3xl font-extrabold text-rose-600 tabular-nums">
              {alerts.length}
            </p>
            <span className="text-[10px] font-mono text-rose-600 font-semibold">Triage &lt; 45s target</span>
          </div>
        </section>

        {/* View Mode Segmented Switch: Live Records & Graph Detection vs Executive Standouts */}
        <div className={`flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b pb-3 ${
          isNude ? "border-nude-200" : "border-slate-800"
        }`}>
          <div className={`flex rounded-xl p-1 text-xs font-mono border shadow-inner ${
            isNude ? "bg-nude-100 border-nude-200" : "bg-slate-900 border-slate-800"
          }`}>
            <button
              onClick={() => setViewMode("graph_history")}
              className={`px-4 py-2 rounded-lg font-bold flex items-center gap-2 transition-all ${
                viewMode === "graph_history"
                  ? isNude
                    ? "bg-nude-800 text-white shadow-sm"
                    : "bg-indigo-600 text-white shadow-lg shadow-indigo-600/30"
                  : isNude
                    ? "text-nude-700 hover:text-nude-950"
                    : "text-slate-400 hover:text-white"
              }`}
            >
              <Activity className="w-4 h-4 text-amber-500 dark:text-indigo-300" />
              <span>Live Records & Graph Detection</span>
            </button>
            <button
              onClick={() => setViewMode("overview")}
              className={`px-4 py-2 rounded-lg font-bold flex items-center gap-2 transition-all ${
                viewMode === "overview"
                  ? isNude
                    ? "bg-nude-800 text-white shadow-sm"
                    : "bg-indigo-600 text-white shadow-lg shadow-indigo-600/30"
                  : isNude
                    ? "text-nude-700 hover:text-nude-950"
                    : "text-slate-400 hover:text-white"
              }`}
            >
              <ShieldCheck className="w-4 h-4 text-amber-500 dark:text-indigo-300" />
              <span>Executive Radar & Review Queue</span>
            </button>
            <button
              onClick={() => setViewMode("model_health")}
              className={`px-4 py-2 rounded-lg font-bold flex items-center gap-2 transition-all ${
                viewMode === "model_health"
                  ? isNude
                    ? "bg-nude-800 text-white shadow-sm"
                    : "bg-indigo-600 text-white shadow-lg shadow-indigo-600/30"
                  : isNude
                    ? "text-nude-700 hover:text-nude-950"
                    : "text-slate-400 hover:text-white"
              }`}
            >
              <BrainCircuit className="w-4 h-4 text-amber-500 dark:text-indigo-300" />
              <span>Model Health & Drift</span>
            </button>
          </div>

          <div className={`text-xs font-mono flex items-center gap-2 ${isNude ? "text-nude-600" : "text-slate-400"}`}>
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
            <span>Real-time Stream Engine Active</span>
          </div>
        </div>

        {/* VIEW 1: Live Transactions Records in History with Timings & Graph Detection */}
        {viewMode === "graph_history" && (
          <LiveTransactionsGraph />
        )}

        {/* VIEW 2: Executive Standouts (Geo Radar, SHAP Explainer, Review Queue) */}
        {viewMode === "overview" && (
          <>
            {/* Big Data Standout Section 1: Network Graph & Geo-Velocity */}
            <section className="grid lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7">
                <NetworkGraph />
              </div>
              <div className="lg:col-span-5 space-y-6">
                <GeoVelocityRadar />
                <ShapExplainer 
                  transaction={selectedAlert} 
                  riskScore={selectedAlert?.risk || selectedAlert?.risk_score || 0.94} 
                />
              </div>
            </section>

            {/* Two-Column Section: Analyst Review Queue & Live WebSocket Feed */}
            <section className="grid lg:grid-cols-12 gap-6 items-start">
              {/* Left: Review Queue (8 cols) */}
              <div className="lg:col-span-8 bg-slate-900/90 rounded-2xl p-5 border border-slate-800 shadow-xl space-y-4">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  Review Queue & Case Inspector
                  <span className="px-2 py-0.5 rounded-full text-xs font-mono bg-indigo-950 text-indigo-400 border border-indigo-800">
                    {filteredAlerts.length} Cases
                  </span>
                </h3>
                <p className="text-xs text-slate-400">Sort by risk score &bull; One-click triage</p>
              </div>

              {/* Filter Tabs */}
              <div className="flex gap-1.5 font-mono text-xs">
                {["all", "high_risk"].map((f) => (
                  <button
                    key={f}
                    onClick={() => setFilterType(f)}
                    className={`px-3 py-1 rounded-lg transition-colors ${
                      filterType === f
                        ? "bg-indigo-600 text-white font-bold"
                        : "bg-slate-950 text-slate-400 hover:text-white"
                    }`}
                  >
                    {f === "all" ? "All Cases" : "High Risk (≥ 0.75)"}
                  </button>
                ))}
              </div>
            </div>

            {filteredAlerts.length === 0 ? (
              <p className="text-xs font-mono text-slate-500 py-10 text-center">
                All clear — zero pending fraud cases in queue.
              </p>
            ) : (
              <div className="space-y-2.5">
                {filteredAlerts.map((a) => {
                  const aid = a.alert_id || a.id;
                  const isSelected = selectedAlert && (selectedAlert.alert_id || selectedAlert.id) === aid;
                  const reasons = Array.isArray(a.reasons) ? a.reasons : [];

                  return (
                    <div
                      key={aid}
                      onClick={() => setSelectedAlert(a)}
                      className={`p-3.5 rounded-xl border transition-all cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                        isSelected
                          ? "bg-slate-850 border-indigo-500 glow-indigo"
                          : "bg-slate-950/60 border-slate-800/80 hover:bg-slate-850 hover:border-slate-700"
                      }`}
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 font-mono text-xs">
                          <span className="font-bold text-white text-sm">{inr(a.amount)}</span>
                          <span className="text-slate-500">&rarr;</span>
                          <span className="font-semibold text-slate-200">{a.payee}</span>
                          <span className="text-slate-500">#{aid}</span>
                        </div>
                        <p className="text-[11px] text-slate-400 font-mono">
                          {reasons.slice(0, 2).join(" &bull; ") || "Anomaly pattern"}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 font-mono">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${PILL[a.status] || PILL.REVIEW}`}>
                          {a.status} {Math.round((a.risk || a.risk_score || 0) * 100)}%
                        </span>

                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            act(aid, "approve");
                          }}
                          className="px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-colors"
                        >
                          Approve
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            act(aid, "block");
                          }}
                          className="px-3 py-1 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold transition-colors"
                        >
                          Block
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Right: Real-Time Kafka Stream Ticker (4 cols) */}
          <div className="lg:col-span-4 bg-slate-900/90 rounded-2xl p-5 border border-slate-800 shadow-xl space-y-3">
            <div className="flex justify-between items-center border-b border-slate-800 pb-2">
              <h3 className="text-sm font-bold text-white flex items-center gap-2 font-mono">
                <Radio className="w-4 h-4 text-indigo-400 animate-pulse" />
                Live Kafka Stream Feed
              </h3>
              <span className="text-[10px] font-mono text-slate-400">WebSocket /ws/alerts</span>
            </div>

            {events.length === 0 ? (
              <p className="text-xs font-mono text-slate-500 py-8 text-center">
                Listening for incoming payments on Kafka bus...
              </p>
            ) : (
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {events.map((e, idx) => (
                  <div
                    key={e.id || idx}
                    className="p-2.5 rounded-xl bg-slate-950/80 border border-slate-800 text-xs font-mono flex items-center justify-between"
                  >
                    <div>
                      <span className="font-bold text-white">{inr(e.amount)}</span>
                      <p className="text-[10px] text-slate-400">{e.payee || "Direct Transfer"}</p>
                    </div>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${PILL[e.status] || "bg-slate-800 text-slate-300"}`}>
                      {e.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

            </section>
          </>
        )}

        {/* VIEW 3: Machine Learning Model Health & Drift Monitor (Blueprint Standout Feature #6) */}
        {viewMode === "model_health" && (
          <ModelHealthScreen />
        )}

      </main>

      {/* 8-Second Decision Undo Toast (Blueprint Section 3 & 4.4) */}
      {undoToast && (
        <div className="fixed bottom-6 right-6 z-50 p-4 rounded-2xl bg-indigo-950/95 border-2 border-indigo-500 shadow-2xl glow-indigo flex items-center gap-4 text-xs font-mono animate-slide-down">
          <div>
            <p className="font-bold text-white">{undoToast.title}</p>
            <p className="text-[10px] text-indigo-300">Written to tamper-evident audit log</p>
          </div>
          <button
            onClick={handleUndo}
            className="px-3 py-1.5 rounded-lg bg-indigo-500 hover:bg-indigo-400 text-slate-950 font-bold transition-colors"
          >
            Undo (8s)
          </button>
        </div>
      )}

      {/* Footer */}
      <footer className="border-t border-slate-900 bg-slate-950/80 px-6 py-2.5 text-center text-slate-600 text-[11px] font-mono">
        SmartPay Guard &bull; Neural Fraud Defense System &bull; Apache Kafka &bull; Apache Hadoop HDFS &bull; Apache Hive
      </footer>
    </div>
  );
}
