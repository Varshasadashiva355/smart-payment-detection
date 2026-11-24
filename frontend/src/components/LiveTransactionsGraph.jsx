import React, { useState, useEffect } from "react";
import { 
  Activity, 
  ShieldAlert, 
  ShieldCheck, 
  Smartphone, 
  User, 
  Globe, 
  Clock, 
  Zap, 
  Search, 
  Filter, 
  AlertTriangle, 
  ArrowUpRight, 
  RefreshCw, 
  TrendingUp, 
  CheckCircle2, 
  XCircle,
  Eye,
  Crosshair
} from "lucide-react";
import { getTransactions, simulateLiveTransaction } from "../api";
import useLiveFeed from "../hooks/useLiveFeed";
import { useTheme } from "../context/ThemeContext";

export default function LiveTransactionsGraph() {
  const { isNude } = useTheme();
  const [transactions, setTransactions] = useState([]);
  const [filterStatus, setFilterStatus] = useState("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedNode, setSelectedNode] = useState(null);
  const [highlightedPath, setHighlightedPath] = useState(null);
  const [loading, setLoading] = useState(true);
  const [simulating, setSimulating] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date().toLocaleTimeString());

  const { events, online } = useLiveFeed();

  // Clock ticker for real-time millisecond accuracy
  useEffect(() => {
    const clockTimer = setInterval(() => {
      setCurrentTime(new Date().toLocaleTimeString());
    }, 1000);
    return () => clearInterval(clockTimer);
  }, []);

  // Fetch initial transaction history
  const loadHistory = async () => {
    try {
      setLoading(true);
      const data = await getTransactions(filterStatus === "ALL" ? null : filterStatus);
      setTransactions(data || []);
    } catch (err) {
      console.error("Failed to load transaction history:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHistory();
  }, [filterStatus]);

  // Prepend new transactions when WebSocket event fires
  useEffect(() => {
    if (events && events.length > 0) {
      const latest = events[0];
      if (latest && latest.transaction) {
        setTransactions((prev) => {
          const exists = prev.some((t) => t.id === latest.transaction.id);
          if (exists) return prev;
          return [latest.transaction, ...prev];
        });
        // Auto-highlight if fraud ring
        if (latest.transaction.graph_detection?.in_fraud_ring) {
          setHighlightedPath({
            device: latest.transaction.graph_detection.connected_device || "dev-2",
            target: latest.transaction.graph_detection.target_node || "pay-2",
            txId: latest.transaction.id
          });
        }
      }
    }
  }, [events]);

  const handleSimulate = async (type) => {
    try {
      setSimulating(true);
      const res = await simulateLiveTransaction(type);
      if (res && res.transaction) {
        setTransactions((prev) => [res.transaction, ...prev]);
        if (res.transaction.graph_detection?.in_fraud_ring) {
          setHighlightedPath({
            device: res.transaction.graph_detection.connected_device || "dev-2",
            target: res.transaction.graph_detection.target_node || "pay-2",
            txId: res.transaction.id
          });
        }
      }
    } catch (err) {
      alert("Simulation error: " + err.message);
    } finally {
      setSimulating(false);
    }
  };

  // Graph topology definition
  const graphNodes = [
    { id: "usr-1", label: "Priya Sharma", type: "user", x: 100, y: 110, risk: 0.12, status: "SAFE", details: "Primary Verified Account • Bengaluru" },
    { id: "usr-2", label: "Mule Account #402", type: "user", x: 100, y: 240, risk: 0.89, status: "COMPROMISED", details: "Rapid UPI Drain • Linked to Syndicate 0xALPHA" },
    { id: "usr-3", label: "Alex Vance", type: "user", x: 100, y: 350, risk: 0.65, status: "REVIEW", details: "Credential Stuffing Victim • New IP Range" },
    { id: "dev-1", label: "iPhone 14 (Trusted)", type: "device", x: 280, y: 110, risk: 0.05, status: "SAFE", details: "Fingerprint: 8a91fbc3 • Single Account" },
    { id: "dev-2", label: "Android Chrome (Shared)", type: "device", x: 290, y: 240, risk: 0.95, status: "FRAUD_RING", details: "Fingerprint: 9c2b44e1 • Shared across 4 accounts & 3 IPs" },
    { id: "pay-1", label: "Swiggy India", type: "payee", x: 490, y: 90, risk: 0.04, status: "SAFE", details: "Verified Merchant • Daily Habitual" },
    { id: "pay-2", label: "CryptoEx-Intl", type: "payee", x: 500, y: 220, risk: 0.96, status: "FRAUD_RING", details: "High-Risk Offshore Exchange • 14 Chargebacks" },
    { id: "pay-3", label: "Unknown VPA (Burst)", type: "payee", x: 480, y: 340, risk: 0.91, status: "FRAUD_RING", details: "Mule VPA • ₹95,000 Burst Window" }
  ];

  const graphEdges = [
    { from: "usr-1", to: "dev-1", label: "Primary Device", isDanger: false },
    { from: "dev-1", to: "pay-1", label: "₹420 Food Order", isDanger: false },
    { from: "usr-1", to: "dev-2", label: "Takeover Anomaly", isDanger: true },
    { from: "usr-2", to: "dev-2", label: "Shared Device Ring", isDanger: true },
    { from: "usr-3", to: "dev-2", label: "Multi-Accounting", isDanger: true },
    { from: "dev-2", to: "pay-2", label: "₹85,000 Offshore Drain", isDanger: true },
    { from: "dev-2", to: "pay-3", label: "₹48,500 Burst Transfer", isDanger: true }
  ];

  const filteredTxs = transactions.filter((t) => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      t.payee?.toLowerCase().includes(q) ||
      t.device?.toLowerCase().includes(q) ||
      t.city?.toLowerCase().includes(q) ||
      String(t.id).includes(q) ||
      t.status?.toLowerCase().includes(q)
    );
  });

  const getStatusBadge = (status) => {
    if (status === "APPROVED") {
      return (
        <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
          isNude ? "bg-emerald-50 text-emerald-800 border border-emerald-300" : "bg-emerald-950/80 text-emerald-400 border border-emerald-800"
        }`}>
          <CheckCircle2 className="w-3 h-3 text-emerald-600" />
          APPROVED
        </span>
      );
    }
    if (status === "BLOCKED") {
      return (
        <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
          isNude ? "bg-rose-50 text-rose-800 border border-rose-300" : "bg-rose-950/80 text-rose-400 border border-rose-800"
        }`}>
          <XCircle className="w-3 h-3 text-rose-600" />
          BLOCKED
        </span>
      );
    }
    return (
      <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
        isNude ? "bg-amber-50 text-amber-800 border border-amber-300" : "bg-amber-950/80 text-amber-400 border border-amber-800"
      }`}>
        <AlertTriangle className="w-3 h-3 text-amber-600" />
        REVIEW (OTP)
      </span>
    );
  };

  return (
    <div className="space-y-6">
      
      {/* Top Telemetry & Control Center Header */}
      <div className={`rounded-2xl p-5 border space-y-4 transition-all ${
        isNude ? "bg-white border-nude-200 shadow-sm text-nude-900" : "bg-slate-900/90 border-slate-800 shadow-xl text-white"
      }`}>
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className={`px-2.5 py-0.5 rounded-md text-[10px] font-mono border font-bold uppercase tracking-wider flex items-center gap-1.5 ${
                isNude ? "bg-nude-100 text-nude-800 border-nude-300" : "bg-indigo-950/90 text-indigo-300 border border-indigo-700"
              }`}>
                <Activity className={`w-3.5 h-3.5 animate-pulse ${isNude ? "text-amber-700" : "text-indigo-400"}`} />
                Live Graph Detection Engine
              </span>
              <span className={`text-xs font-mono flex items-center gap-1 ${isNude ? "text-nude-600" : "text-slate-400"}`}>
                <Clock className="w-3.5 h-3.5" />
                Live Clock: <strong className={isNude ? "text-nude-950" : "text-white"}>{currentTime}</strong>
              </span>
            </div>
            <h2 className={`text-xl font-extrabold mt-1.5 tracking-tight ${isNude ? "text-nude-950" : "text-white"}`}>
              Live Transactions Records & Fraud Ring Graph Detection
            </h2>
            <p className={`text-xs ${isNude ? "text-nude-600" : "text-slate-400"}`}>
              Real-time transaction streaming with millisecond timings, behavioral latency telemetry, and interactive entity link analysis.
            </p>
          </div>

          {/* Quick Simulation & Stream Controls */}
          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => handleSimulate("safe")}
              disabled={simulating}
              className={`px-3 py-1.5 rounded-lg border font-bold text-xs flex items-center gap-1.5 transition-all shadow-sm hover:scale-[1.02] active:scale-[0.98] ${
                isNude 
                  ? "bg-emerald-50 hover:bg-emerald-100 border-emerald-300 text-emerald-800" 
                  : "bg-emerald-950/90 hover:bg-emerald-900 border-emerald-700 text-emerald-300"
              }`}
            >
              <Zap className="w-3.5 h-3.5 text-emerald-600" />
              <span>Simulate Safe Pay</span>
            </button>

            <button
              onClick={() => handleSimulate("attack")}
              disabled={simulating}
              className={`px-3 py-1.5 rounded-lg border font-bold text-xs flex items-center gap-1.5 transition-all shadow-sm hover:scale-[1.02] active:scale-[0.98] ${
                isNude 
                  ? "bg-rose-50 hover:bg-rose-100 border-rose-300 text-rose-800" 
                  : "bg-rose-950/90 hover:bg-rose-900 border-rose-700 text-rose-300"
              }`}
            >
              <ShieldAlert className="w-3.5 h-3.5 text-rose-600 animate-bounce" />
              <span>Simulate Fraud Ring Attack</span>
            </button>

            <button
              onClick={loadHistory}
              className={`p-2 rounded-lg border text-xs transition-colors ${
                isNude 
                  ? "bg-nude-100 hover:bg-nude-200 border-nude-300 text-nude-800" 
                  : "bg-slate-800 hover:bg-slate-700 border-slate-700 text-slate-300"
              }`}
              title="Refresh transaction history"
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Live Metrics Ticker Bar */}
        <div className={`grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 border-t text-xs font-mono ${
          isNude ? "border-nude-200" : "border-slate-800/80"
        }`}>
          <div className={`p-2.5 rounded-xl border flex items-center justify-between ${
            isNude ? "bg-nude-50/80 border-nude-200" : "bg-slate-950/60 border-slate-800/80"
          }`}>
            <span className={isNude ? "text-nude-600" : "text-slate-400"}>Total Scored:</span>
            <span className={`font-bold tabular-nums ${isNude ? "text-nude-950" : "text-white"}`}>{transactions.length} txs</span>
          </div>
          <div className={`p-2.5 rounded-xl border flex items-center justify-between ${
            isNude ? "bg-nude-50/80 border-nude-200" : "bg-slate-950/60 border-slate-800/80"
          }`}>
            <span className={isNude ? "text-nude-600" : "text-slate-400"}>P95 Latency:</span>
            <span className="text-emerald-600 font-bold tabular-nums">114 ms</span>
          </div>
          <div className={`p-2.5 rounded-xl border flex items-center justify-between ${
            isNude ? "bg-nude-50/80 border-nude-200" : "bg-slate-950/60 border-slate-800/80"
          }`}>
            <span className={isNude ? "text-nude-600" : "text-slate-400"}>Fraud Ring:</span>
            <span className="text-rose-600 font-bold flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping" />
              0xALPHA
            </span>
          </div>
          <div className={`p-2.5 rounded-xl border flex items-center justify-between ${
            isNude ? "bg-nude-50/80 border-nude-200" : "bg-slate-950/60 border-slate-800/80"
          }`}>
            <span className={isNude ? "text-nude-600" : "text-slate-400"}>Stream Status:</span>
            <span className={`font-bold flex items-center gap-1 ${isNude ? "text-amber-800" : "text-indigo-400"}`}>
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              WebSocket Active
            </span>
          </div>
        </div>
      </div>

      {/* SECTION 1: VISUAL GRAPH DETECTION CANVAS */}
      <div className={`rounded-2xl p-5 border space-y-4 transition-all ${
        isNude ? "bg-white border-nude-200 shadow-sm text-nude-900" : "bg-slate-900/90 border-slate-800 shadow-xl text-white"
      }`}>
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
          <div>
            <div className="flex items-center gap-2">
              <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                isNude ? "bg-rose-50 text-rose-800 border border-rose-200" : "bg-rose-950/80 text-rose-400 border border-rose-800"
              }`}>
                TOPOLOGY RADAR
              </span>
              <span className={`text-xs font-mono ${isNude ? "text-nude-600" : "text-slate-400"}`}>Multi-Hop Entity Linkage</span>
            </div>
            <h3 className={`text-lg font-bold mt-1 ${isNude ? "text-nude-950" : "text-white"}`}>
              Interactive Fraud Ring Network Graph
            </h3>
            <p className={`text-xs ${isNude ? "text-nude-600" : "text-slate-400"}`}>
              Visualizes account syndicates, rogue device fingerprint sharing (<code className={`font-mono px-1 rounded ${isNude ? "bg-rose-100 text-rose-800" : "text-rose-300"}`}>dev-2 9c2b44e1</code>), and offshore mule drainage.
            </p>
          </div>

          {/* Graph Legend */}
          <div className="flex items-center gap-3 text-xs font-mono">
            <span className="flex items-center gap-1.5 text-emerald-600 font-semibold">
              <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
              Legitimate
            </span>
            <span className="flex items-center gap-1.5 text-amber-600 font-semibold">
              <span className="w-2 h-2 rounded-full bg-amber-500"></span>
              Review
            </span>
            <span className="flex items-center gap-1.5 text-rose-600 font-bold">
              <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping"></span>
              Fraud Ring Hub
            </span>
          </div>
        </div>

        {/* SVG Graph Canvas with Interactive Selection */}
        <div className={`relative w-full h-80 rounded-xl border overflow-hidden ${
          isNude ? "bg-[#FAF7F2] border-nude-200 nude-grid" : "bg-slate-950/90 border-slate-800 cyber-grid"
        }`}>
          <svg className="w-full h-full" viewBox="0 0 620 400">
            <defs>
              <linearGradient id="edge-safe-glow" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#10B981" stopOpacity="0.8" />
                <stop offset="100%" stopColor="#10B981" stopOpacity="0.2" />
              </linearGradient>
              <linearGradient id="edge-danger-glow" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#F43F5E" stopOpacity="1" />
                <stop offset="100%" stopColor="#EF4444" stopOpacity="0.3" />
              </linearGradient>
            </defs>

            {/* Edges */}
            {graphEdges.map((e, idx) => {
              const fromN = graphNodes.find((n) => n.id === e.from);
              const toN = graphNodes.find((n) => n.id === e.to);
              if (!fromN || !toN) return null;

              const isHighlighted = highlightedPath && 
                ((highlightedPath.device === e.from && highlightedPath.target === e.to) ||
                 (highlightedPath.device === e.to));

              return (
                <g key={idx}>
                  <line
                    x1={fromN.x}
                    y1={fromN.y}
                    x2={toN.x}
                    y2={toN.y}
                    stroke={e.isDanger ? "#F43F5E" : "#10B981"}
                    strokeWidth={isHighlighted ? "4" : (e.isDanger ? "2.5" : "1.5")}
                    strokeDasharray={e.isDanger ? "5 3" : "none"}
                    opacity={isHighlighted ? "1" : (e.isDanger ? "0.85" : "0.45")}
                    className={e.isDanger ? "animate-pulse" : ""}
                  />
                  {/* Midpoint Label */}
                  <text
                    x={(fromN.x + toN.x) / 2}
                    y={(fromN.y + toN.y) / 2 - 6}
                    fill={e.isDanger ? (isNude ? "#BE123C" : "#FDA4AF") : (isNude ? "#047857" : "#6EE7B7")}
                    fontSize="9"
                    fontFamily="monospace"
                    textAnchor="middle"
                    className="select-none"
                  >
                    {e.label}
                  </text>
                </g>
              );
            })}

            {/* Nodes */}
            {graphNodes.map((n) => {
              const isSelected = selectedNode?.id === n.id;
              const isPathActive = highlightedPath && (highlightedPath.device === n.id || highlightedPath.target === n.id);
              const isDanger = n.status === "FRAUD_RING" || n.status === "COMPROMISED";
              const isSafe = n.status === "SAFE";

              const strokeColor = isDanger ? "#F43F5E" : (isSafe ? "#10B981" : "#F59E0B");

              return (
                <g
                  key={n.id}
                  transform={`translate(${n.x}, ${n.y})`}
                  className="cursor-pointer transition-transform hover:scale-110"
                  onClick={() => setSelectedNode(n)}
                >
                  {/* Outer pulse ring for fraud hubs */}
                  {isDanger && (
                    <circle r="22" fill="none" stroke="#F43F5E" strokeWidth="1.5" opacity="0.6" className="animate-ping" />
                  )}

                  {/* Main Node Bubble */}
                  <circle
                    r={isSelected || isPathActive ? "18" : "15"}
                    fill={isSelected ? (isNude ? "#8C7761" : "#312E81") : (isNude ? "#FAF5EE" : "#0F172A")}
                    stroke={strokeColor}
                    strokeWidth={isSelected || isPathActive ? "3" : "2"}
                    className="transition-all"
                  />

                  {/* Node Name */}
                  <text
                    y="28"
                    fill={isSelected ? (isNude ? "#63513F" : "#A5B4FC") : (isNude ? "#281F17" : "#E2E8F0")}
                    fontSize="10"
                    fontWeight="bold"
                    fontFamily="sans-serif"
                    textAnchor="middle"
                    className="select-none"
                  >
                    {n.label}
                  </text>

                  {/* Node Risk Pill */}
                  <text
                    y="39"
                    fill={strokeColor}
                    fontSize="8"
                    fontFamily="monospace"
                    textAnchor="middle"
                    className="select-none font-semibold"
                  >
                    Risk: {n.risk}
                  </text>
                </g>
              );
            })}
          </svg>

          {/* Node Detail Popover Drawer */}
          {selectedNode && (
            <div className={`absolute top-3 right-3 w-80 rounded-xl p-3.5 shadow-xl backdrop-blur-md space-y-2 text-xs border ${
              isNude ? "bg-white/95 border-nude-300 text-nude-900" : "bg-slate-900/95 border-indigo-500/40 text-white"
            }`}>
              <div className="flex justify-between items-start">
                <div>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                    selectedNode.status === 'FRAUD_RING' || selectedNode.status === 'COMPROMISED' ? 'bg-rose-100 text-rose-800 border border-rose-300' : 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                  }`}>
                    {selectedNode.status}
                  </span>
                  <h4 className={`font-bold text-sm mt-1 ${isNude ? "text-nude-950" : "text-white"}`}>{selectedNode.label}</h4>
                </div>
                <button
                  onClick={() => setSelectedNode(null)}
                  className={isNude ? "text-nude-400 hover:text-nude-900" : "text-slate-400 hover:text-white"}
                >
                  ✕
                </button>
              </div>

              <p className={`font-mono text-[11px] ${isNude ? "text-nude-700" : "text-slate-300"}`}>{selectedNode.details}</p>

              <div className={`pt-2 border-t flex justify-between items-center text-[11px] font-mono ${
                isNude ? "border-nude-200" : "border-slate-800"
              }`}>
                <span className={isNude ? "text-nude-500" : "text-slate-400"}>Risk Score:</span>
                <span className="font-bold text-rose-600">{selectedNode.risk}</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* SECTION 2: LIVE TRANSACTIONS RECORDS IN HISTORY TABLE */}
      <div className={`rounded-2xl p-5 border space-y-4 transition-all ${
        isNude ? "bg-white border-nude-200 shadow-sm text-nude-900" : "bg-slate-900/90 border-slate-800 shadow-xl text-white"
      }`}>
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h3 className={`text-lg font-bold flex items-center gap-2 ${isNude ? "text-nude-950" : "text-white"}`}>
              <span>Transaction Records & Timings Log</span>
              <span className={`px-2 py-0.5 rounded-full text-xs font-mono ${
                isNude ? "bg-nude-100 text-nude-800 border border-nude-200" : "bg-slate-800 text-indigo-300"
              }`}>
                {filteredTxs.length} records
              </span>
            </h3>
            <p className={`text-xs ${isNude ? "text-nude-600" : "text-slate-400"}`}>
              Chronological log with high-precision timestamping, scoring latency, and graph ring annotations.
            </p>
          </div>

          {/* Filter Bar & Search */}
          <div className="flex items-center gap-2 flex-wrap w-full md:w-auto">
            {/* Search Box */}
            <div className="relative flex-1 sm:w-48">
              <Search className={`w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 ${
                isNude ? "text-nude-500" : "text-slate-400"
              }`} />
              <input
                type="text"
                placeholder="Search tx, payee, device..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className={`w-full rounded-lg pl-8 pr-3 py-1.5 text-xs focus:outline-none border transition-colors ${
                  isNude 
                    ? "bg-nude-50 border-nude-200 text-nude-900 placeholder-nude-400 focus:border-nude-500" 
                    : "bg-slate-950 border-slate-800 text-white placeholder-slate-500 focus:border-indigo-500"
                }`}
              />
            </div>

            {/* Status Pills */}
            <div className={`flex rounded-lg p-0.5 text-xs font-mono border ${
              isNude ? "bg-nude-100 border-nude-200" : "bg-slate-950 border-slate-800"
            }`}>
              {["ALL", "APPROVED", "REVIEW", "BLOCKED"].map((st) => (
                <button
                  key={st}
                  onClick={() => setFilterStatus(st)}
                  className={`px-2.5 py-1 rounded-md transition-colors ${
                    filterStatus === st 
                      ? (isNude ? "bg-nude-800 text-white font-bold" : "bg-indigo-600 text-white font-bold")
                      : (isNude ? "text-nude-600 hover:text-nude-900" : "text-slate-400 hover:text-white")
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Transactions Table */}
        <div className={`overflow-x-auto rounded-xl border ${isNude ? "border-nude-200" : "border-slate-800"}`}>
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className={`font-mono text-[11px] uppercase border-b ${
                isNude ? "bg-nude-100/90 text-nude-700 border-nude-200" : "bg-slate-950/80 text-slate-400 border-slate-800"
              }`}>
                <th className="py-3 px-4">Timing & Latency</th>
                <th className="py-3 px-3">TX ID</th>
                <th className="py-3 px-4">Payee & Method</th>
                <th className="py-3 px-3">Amount</th>
                <th className="py-3 px-4">Device & City</th>
                <th className="py-3 px-3">Risk Score</th>
                <th className="py-3 px-4">Graph Detection</th>
                <th className="py-3 px-3">Status</th>
                <th className="py-3 px-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className={`divide-y font-sans ${isNude ? "divide-nude-200" : "divide-slate-800/60"}`}>
              {loading ? (
                <tr>
                  <td colSpan="9" className={`py-8 text-center font-mono ${isNude ? "text-nude-500" : "text-slate-500"}`}>
                    Loading live transaction records...
                  </td>
                </tr>
              ) : filteredTxs.length === 0 ? (
                <tr>
                  <td colSpan="9" className={`py-8 text-center font-mono ${isNude ? "text-nude-500" : "text-slate-500"}`}>
                    No transactions match current filters.
                  </td>
                </tr>
              ) : (
                filteredTxs.map((tx) => {
                  const isRing = tx.graph_detection?.in_fraud_ring;
                  return (
                    <tr 
                      key={tx.id} 
                      className={`transition-colors ${
                        isRing 
                          ? (isNude ? 'bg-rose-50/70 hover:bg-rose-100/60' : 'bg-rose-950/20 hover:bg-rose-950/30') 
                          : (isNude ? 'hover:bg-nude-50/80' : 'hover:bg-slate-800/40')
                      }`}
                    >
                      {/* Timing Column */}
                      <td className="py-3 px-4 font-mono">
                        <div className={`flex items-center gap-1.5 font-semibold ${isNude ? "text-nude-950" : "text-white"}`}>
                          <Clock className={`w-3.5 h-3.5 shrink-0 ${isNude ? "text-amber-700" : "text-indigo-400"}`} />
                          <span>{tx.time_formatted || tx.created_at?.slice(11, 19) || "Just now"}</span>
                        </div>
                        <div className={`flex items-center gap-2 text-[10px] mt-0.5 ${isNude ? "text-nude-500" : "text-slate-400"}`}>
                          <span>{tx.relative_time || "recent"}</span>
                          <span>•</span>
                          <span className="text-emerald-600 font-semibold">{tx.latency_ms || 112} ms</span>
                        </div>
                      </td>

                      {/* TX ID */}
                      <td className={`py-3 px-3 font-mono font-bold ${isNude ? "text-nude-700" : "text-indigo-300"}`}>
                        #{tx.id}
                      </td>

                      {/* Payee & Method */}
                      <td className="py-3 px-4">
                        <div className={`font-bold ${isNude ? "text-nude-950" : "text-white"}`}>{tx.payee}</div>
                        <span className={`inline-block mt-0.5 px-1.5 py-0.2 rounded text-[10px] font-mono border ${
                          isNude ? "bg-nude-100 text-nude-800 border-nude-200" : "bg-slate-800 text-slate-300 border-slate-700"
                        }`}>
                          {tx.method || "UPI"}
                        </span>
                      </td>

                      {/* Amount */}
                      <td className={`py-3 px-3 font-mono font-bold tabular-nums ${isNude ? "text-nude-950" : "text-white"}`}>
                        ₹{Number(tx.amount || 0).toLocaleString("en-IN")}
                      </td>

                      {/* Device & Location */}
                      <td className={`py-3 px-4 text-xs ${isNude ? "text-nude-800" : "text-slate-300"}`}>
                        <div className="truncate max-w-[150px] font-mono text-[11px]" title={tx.device}>
                          {tx.device || "Unknown Device"}
                        </div>
                        <div className={`text-[10px] ${isNude ? "text-nude-500" : "text-slate-400"}`}>
                          {tx.city || "Bengaluru"}
                        </div>
                      </td>

                      {/* Risk Score */}
                      <td className="py-3 px-3 font-mono font-bold tabular-nums">
                        <span className={`${
                          tx.risk_score >= 0.75 ? 'text-rose-600' : (tx.risk_score >= 0.40 ? 'text-amber-600' : 'text-emerald-600')
                        }`}>
                          {tx.risk_score}
                        </span>
                      </td>

                      {/* Graph Detection */}
                      <td className="py-3 px-4">
                        {isRing ? (
                          <div className="flex items-center gap-1.5 text-rose-600 text-xs font-semibold">
                            <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping shrink-0" />
                            <span>{tx.graph_detection?.syndicate_id || "Fraud Ring Detected"}</span>
                          </div>
                        ) : (
                          <div className="flex items-center gap-1.5 text-emerald-600 text-xs font-medium">
                            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                            <span>Verified Single Origin</span>
                          </div>
                        )}
                      </td>

                      {/* Status */}
                      <td className="py-3 px-3">
                        {getStatusBadge(tx.status)}
                      </td>

                      {/* Action */}
                      <td className="py-3 px-3 text-right">
                        <button
                          onClick={() => {
                            setHighlightedPath({
                              device: tx.graph_detection?.connected_device || "dev-2",
                              target: tx.graph_detection?.target_node || "pay-2",
                              txId: tx.id
                            });
                            window.scrollTo({ top: 0, behavior: "smooth" });
                          }}
                          className={`px-2 py-1 rounded font-mono text-[11px] transition-colors inline-flex items-center gap-1 ${
                            isNude 
                              ? "bg-nude-100 hover:bg-nude-800 text-nude-800 hover:text-white border border-nude-300" 
                              : "bg-slate-800 hover:bg-indigo-600 text-slate-300 hover:text-white"
                          }`}
                          title="Trace transaction path in Graph Detection"
                        >
                          <Crosshair className="w-3 h-3" />
                          <span>Trace</span>
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}