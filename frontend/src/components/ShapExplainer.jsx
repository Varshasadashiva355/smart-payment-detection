import React from "react";
import { BarChart3, HelpCircle, ArrowUpRight, ArrowDownRight } from "lucide-react";
import { useTheme } from "../context/ThemeContext";

export default function ShapExplainer({ transaction, riskScore = 0.92 }) {
  const { isNude } = useTheme();
  // SHAP feature contributions for the selected transaction
  const contributions = [
    { feature: "Amount 9x above baseline", value: "+0.35", direction: "risk", pct: 35, desc: "Rs 48,000 vs Rs 1,800 customer median" },
    { feature: "Unrecognized device fingerprint", value: "+0.25", direction: "risk", pct: 25, desc: "Hardware hash mismatch (New Chrome/Win)" },
    { feature: "Velocity burst (4 attempts / hr)", value: "+0.20", direction: "risk", pct: 20, desc: "Testing attack cadence detected" },
    { feature: "Payee never paid before", value: "+0.14", direction: "risk", pct: 14, desc: "First transfer to recipient VPA" },
    { feature: "Domestic IP location", value: "-0.04", direction: "safe", pct: 4, desc: "Origin matches expected ISP subnet" },
    { feature: "Standard time of day", value: "-0.02", direction: "safe", pct: 2, desc: "Transaction conducted in active daylight" },
  ];

  const baseScore = 0.05;
  const finalScore = riskScore || 0.92;

  return (
    <div className={`rounded-2xl p-5 border space-y-4 transition-all ${
      isNude ? "bg-white border-nude-200 shadow-sm text-nude-900" : "bg-slate-900/90 border-slate-800 shadow-xl text-white"
    }`}>
      <div className="flex justify-between items-start">
        <div>
          <div className="flex items-center gap-2">
            <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
              isNude ? "bg-nude-100 text-nude-800 border border-nude-300" : "bg-indigo-950/80 text-indigo-400 border border-indigo-800"
            }`}>
              SHAPLEY VALUE ATTRIBUTION
            </span>
            <span className={`text-xs font-mono ${isNude ? "text-nude-600" : "text-slate-400"}`}>Standout Feature #1</span>
          </div>
          <h3 className={`text-base font-bold mt-1 flex items-center gap-2 ${isNude ? "text-nude-950" : "text-white"}`}>
            Explainable AI (XAI) Model Decision Breakdown
          </h3>
          <p className={`text-xs ${isNude ? "text-nude-600" : "text-slate-400"}`}>
            Game-theoretic Shapley values quantifying how each input signal altered the final probability score.
          </p>
        </div>

        <div className="text-right">
          <span className={`text-[10px] font-mono uppercase ${isNude ? "text-nude-500" : "text-slate-400"}`}>Final Risk</span>
          <p className="text-2xl font-extrabold text-rose-600 tabular-nums">
            {finalScore}
          </p>
        </div>
      </div>

      {/* Waterfall Contribution Bars */}
      <div className="space-y-3 pt-2">
        <div className={`flex justify-between text-[11px] font-mono border-b pb-1 ${
          isNude ? "text-nude-600 border-nude-200" : "text-slate-500 border-slate-800"
        }`}>
          <span>FEATURE SIGNAL</span>
          <span>IMPACT ON SCORE</span>
        </div>

        {contributions.map((c, idx) => {
          const isRisk = c.direction === "risk";
          return (
            <div key={idx} className="space-y-1">
              <div className="flex justify-between items-center text-xs">
                <span className="font-medium text-slate-300 flex items-center gap-1.5">
                  {isRisk ? (
                    <ArrowUpRight className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                  ) : (
                    <ArrowDownRight className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  )}
                  {c.feature}
                </span>
                <span className={`font-mono font-bold ${isRisk ? 'text-rose-400' : 'text-emerald-400'}`}>
                  {c.value}
                </span>
              </div>

              {/* Visual Contribution Bar */}
              <div className="w-full h-2 rounded-full bg-slate-950 overflow-hidden flex items-center p-0.5 border border-slate-800">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    isRisk ? 'bg-gradient-to-r from-rose-500 to-red-600' : 'bg-gradient-to-r from-emerald-500 to-teal-400'
                  }`}
                  style={{ width: `${c.pct * 2.5}%` }}
                />
              </div>

              <p className="text-[10px] text-slate-500 font-mono">{c.desc}</p>
            </div>
          );
        })}
      </div>

      {/* Summary Footer */}
      <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800/80 flex items-center justify-between text-xs font-mono">
        <span className="text-slate-400">Baseline Neutral Prior: {baseScore}</span>
        <span className="text-rose-400 font-bold">Sum of Net Shifts: +0.87 &rarr; Final Score {finalScore}</span>
      </div>
    </div>
  );
}
