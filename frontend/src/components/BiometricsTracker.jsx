import React from "react";
import { Fingerprint, Activity, MousePointer, ShieldCheck } from "lucide-react";

export default function BiometricsTracker({ typingSpeed = 120, humanProbability = 98.4 }) {
  return (
    <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 text-xs font-mono space-y-2">
      <div className="flex justify-between items-center">
        <span className="flex items-center gap-1.5 text-indigo-400 font-bold">
          <Fingerprint className="w-4 h-4 text-indigo-400" />
          SILENT BEHAVIOURAL BIOMETRICS
        </span>
        <span className="px-2 py-0.5 rounded text-[10px] bg-emerald-950 text-emerald-400 font-bold border border-emerald-800">
          HUMAN CADENCE: {humanProbability}%
        </span>
      </div>

      <div className="grid grid-cols-3 gap-2 pt-1 text-[11px] text-slate-400">
        <div className="bg-slate-950 p-2 rounded border border-slate-800/80">
          <p className="text-[10px] text-slate-500">Key Flight Time</p>
          <p className="font-bold text-white mt-0.5">{typingSpeed} ms (Natural)</p>
        </div>
        <div className="bg-slate-950 p-2 rounded border border-slate-800/80">
          <p className="text-[10px] text-slate-500">Mouse Jitter Dynamics</p>
          <p className="font-bold text-emerald-400 mt-0.5">Organic Curves</p>
        </div>
        <div className="bg-slate-950 p-2 rounded border border-slate-800/80">
          <p className="text-[10px] text-slate-500">Paste Detection</p>
          <p className="font-bold text-white mt-0.5">Manual Entry (0%)</p>
        </div>
      </div>
    </div>
  );
}
