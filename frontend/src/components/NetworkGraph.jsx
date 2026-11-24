import React, { useState } from "react";
import { ShieldAlert, Smartphone, User, Globe, AlertCircle } from "lucide-react";
import { useTheme } from "../context/ThemeContext";

export default function NetworkGraph() {
  const { isNude } = useTheme();
  const [selectedNode, setSelectedNode] = useState(null);

  // Nodes in the money-laundering / fraud ring graph
  const nodes = [
    { id: "usr-1", label: "Priya Sharma", type: "user", x: 120, y: 140, risk: 0.15, status: "LEGITIMATE", details: "Primary Account (Bengaluru)" },
    { id: "usr-2", label: "Mule Account #402", type: "user", x: 120, y: 280, risk: 0.88, status: "COMPROMISED", details: "Rapid UPI drain detected" },
    { id: "dev-1", label: "iPhone 14 (Trusted)", type: "device", x: 280, y: 110, risk: 0.05, status: "SAFE", details: "Fingerprint: 8a91fbc3" },
    { id: "dev-2", label: "Android Chrome (Shared)", type: "device", x: 290, y: 220, risk: 0.94, status: "HIGH_RISK_SHARED", details: "Fingerprint: 9c2b44e1 (Linked to 3 IPs)" },
    { id: "pay-1", label: "Swiggy India", type: "payee", x: 460, y: 90, risk: 0.05, status: "SAFE", details: "Verified Merchant" },
    { id: "pay-2", label: "CryptoEx-Intl", type: "payee", x: 480, y: 210, risk: 0.96, status: "FRAUD_HUB", details: "Offshore Wallet • 14 Disputes" },
    { id: "pay-3", label: "Unknown VPA", type: "payee", x: 470, y: 310, risk: 0.89, status: "FRAUD_HUB", details: "Brand New Payee • Rs 48,000 Burst" },
  ];

  const edges = [
    { from: "usr-1", to: "dev-1", label: "Primary Device", type: "safe" },
    { from: "usr-1", to: "pay-1", label: "Rs 640 (Food)", type: "safe" },
    { from: "usr-1", to: "dev-2", label: "Takeover Attempt", type: "danger" },
    { from: "usr-2", to: "dev-2", label: "Shared Device Ring", type: "danger" },
    { from: "dev-2", to: "pay-2", label: "Rs 48,000 Transfer", type: "danger" },
    { from: "dev-2", to: "pay-3", label: "Rs 25,000 Transfer", type: "danger" },
  ];

  const getNodeColor = (node) => {
    if (node.status === "SAFE" || node.status === "LEGITIMATE") return "#10B981"; // Emerald
    if (node.status === "HIGH_RISK_SHARED" || node.status === "FRAUD_HUB" || node.status === "COMPROMISED") return "#F43F5E"; // Rose
    return "#F59E0B"; // Amber
  };

  const getNodeIcon = (type) => {
    if (type === "user") return <User className="w-3.5 h-3.5" />;
    if (type === "device") return <Smartphone className="w-3.5 h-3.5" />;
    return <Globe className="w-3.5 h-3.5" />;
  };

  return (
    <div className={`rounded-2xl p-5 border space-y-4 transition-all ${
      isNude ? "bg-white border-nude-200 shadow-sm text-nude-900" : "bg-slate-900/90 border-slate-800 shadow-xl text-white"
    }`}>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
        <div>
          <div className="flex items-center gap-2">
            <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
              isNude ? "bg-rose-50 text-rose-800 border border-rose-300" : "bg-rose-950/80 text-rose-400 border border-rose-800"
            }`}>
              FRAUD RING DETECTOR
            </span>
            <span className={`text-xs font-mono ${isNude ? "text-nude-600" : "text-slate-400"}`}>Standout Feature #5</span>
          </div>
          <h3 className={`text-base font-bold mt-1 ${isNude ? "text-nude-950" : "text-white"}`}>
            Entity & Device Sharing Network Graph
          </h3>
          <p className={`text-xs ${isNude ? "text-nude-600" : "text-slate-400"}`}>
            Exposes multi-account syndicate operations sharing device fingerprints and destination VPAs.
          </p>
        </div>

        <div className="flex items-center gap-4 text-xs font-mono">
          <span className="flex items-center gap-1.5 text-emerald-600 font-semibold">
            <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
            Verified
          </span>
          <span className="flex items-center gap-1.5 text-rose-600 font-bold">
            <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping"></span>
            Fraud Ring Node
          </span>
        </div>
      </div>

      {/* SVG Canvas */}
      <div className={`relative w-full h-80 rounded-xl border overflow-hidden ${
        isNude ? "bg-[#FAF7F2] border-nude-200 nude-grid" : "bg-slate-950/80 border-slate-800/80 cyber-grid"
      }`}>
        <svg className="w-full h-full" viewBox="0 0 600 380">
          <defs>
            <linearGradient id="edge-safe" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#10B981" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#10B981" stopOpacity="0.2" />
            </linearGradient>
            <linearGradient id="edge-danger" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#F43F5E" stopOpacity="1" />
              <stop offset="100%" stopColor="#EF4444" stopOpacity="0.4" />
            </linearGradient>
          </defs>

          {/* Draw connecting edges */}
          {edges.map((e, idx) => {
            const fromNode = nodes.find((n) => n.id === e.from);
            const toNode = nodes.find((n) => n.id === e.to);
            if (!fromNode || !toNode) return null;
            const isDanger = e.type === "danger";

            return (
              <g key={idx}>
                <line
                  x1={fromNode.x}
                  y1={fromNode.y}
                  x2={toNode.x}
                  y2={toNode.y}
                  stroke={isDanger ? "#F43F5E" : "#10B981"}
                  strokeWidth={isDanger ? "2.5" : "1.5"}
                  strokeDasharray={isDanger ? "4 3" : "none"}
                  opacity={isDanger ? "0.9" : "0.5"}
                />
                {/* Midpoint flow particle */}
                {isDanger && (
                  <circle
                    cx={(fromNode.x + toNode.x) / 2}
                    cy={(fromNode.y + toNode.y) / 2}
                    r="3.5"
                    fill="#F43F5E"
                    className="animate-pulse"
                  />
                )}
              </g>
            );
          })}

          {/* Draw interactive Nodes */}
          {nodes.map((n) => {
            const isSelected = selectedNode?.id === n.id;
            const color = getNodeColor(n);
            const isDanger = n.status.includes("FRAUD") || n.status.includes("HIGH") || n.status.includes("COMPROMISED");

            return (
              <g
                key={n.id}
                transform={`translate(${n.x}, ${n.y})`}
                onClick={() => setSelectedNode(n)}
                className="cursor-pointer group"
              >
                {/* Node outer glow ring */}
                {isDanger && (
                  <circle
                    r="24"
                    fill="none"
                    stroke={color}
                    strokeWidth="1.5"
                    opacity="0.4"
                    className="animate-pulse"
                  />
                )}

                <circle
                  r={isSelected ? "18" : "15"}
                  fill="#0F172A"
                  stroke={color}
                  strokeWidth={isSelected ? "3" : "2"}
                  className="transition-all duration-200"
                />

                <text
                  y="4"
                  textAnchor="middle"
                  fill="#FFFFFF"
                  fontSize="9"
                  fontFamily="monospace"
                  fontWeight="bold"
                >
                  {n.type === "user" ? "USR" : n.type === "device" ? "DEV" : "PAY"}
                </text>

                {/* Node Label Below */}
                <text
                  y="28"
                  textAnchor="middle"
                  fill={isDanger ? "#FDA4AF" : "#94A3B8"}
                  fontSize="10"
                  fontFamily="sans-serif"
                  fontWeight="600"
                >
                  {n.label}
                </text>
              </g>
            );
          })}
        </svg>

        {/* Floating selected node inspector */}
        {selectedNode && (
          <div className="absolute bottom-3 right-3 max-w-xs bg-slate-900/95 border border-slate-700/80 rounded-xl p-3 shadow-2xl backdrop-blur-md text-xs space-y-1 font-mono">
            <div className="flex justify-between items-center">
              <span className="font-bold text-white flex items-center gap-1.5">
                {getNodeIcon(selectedNode.type)}
                {selectedNode.label}
              </span>
              <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                selectedNode.risk >= 0.75 ? 'bg-red-950 text-red-400 border border-red-800' : 'bg-emerald-950 text-emerald-400'
              }`}>
                Risk: {Math.round(selectedNode.risk * 100)}%
              </span>
            </div>
            <p className="text-[11px] text-slate-400 font-sans">{selectedNode.details}</p>
            <div className="text-[10px] text-slate-500 pt-1 border-t border-slate-800 flex justify-between">
              <span>Status: {selectedNode.status}</span>
              <button 
                onClick={() => setSelectedNode(null)} 
                className="text-indigo-400 hover:text-white"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
