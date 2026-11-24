import React from "react";
import { Plane, AlertTriangle, Compass, MapPin } from "lucide-react";
import { useTheme } from "../context/ThemeContext";

export default function GeoVelocityRadar() {
  const { isNude } = useTheme();
  const trip = {
    origin: "Bengaluru, IN (Primary Device)",
    origin_time: "14:10:22 UTC",
    dest: "London, UK (Unrecognized IP)",
    dest_time: "14:14:18 UTC",
    delta_minutes: 3.9,
    distance_km: 8028,
    required_speed_kmh: 123507,
    status: "IMPOSSIBLE_TRAVEL_ANOMALY"
  };

  return (
    <div className={`rounded-2xl p-5 border space-y-4 transition-all ${
      isNude ? "bg-white border-nude-200 shadow-sm text-nude-900" : "bg-slate-900/90 border-slate-800 shadow-xl text-white"
    }`}>
      <div className="flex justify-between items-start">
        <div>
          <div className="flex items-center gap-2">
            <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
              isNude ? "bg-amber-100 text-amber-800 border border-amber-300" : "bg-amber-950/80 text-amber-400 border border-amber-800"
            }`}>
              GEO-VELOCITY RADAR
            </span>
            <span className={`text-xs font-mono ${isNude ? "text-nude-600" : "text-slate-400"}`}>Standout Feature #2</span>
          </div>
          <h3 className={`text-base font-bold mt-1 ${isNude ? "text-nude-950" : "text-white"}`}>
            Physical Velocity & Impossible Travel Check
          </h3>
          <p className={`text-xs ${isNude ? "text-nude-600" : "text-slate-400"}`}>
            Calculates geographic displacement divided by elapsed delta time to detect remote proxy relay attacks.
          </p>
        </div>

        <span className={`px-2.5 py-1 rounded-full text-xs font-bold border ${
          isNude ? "bg-rose-100 text-rose-800 border-rose-300 animate-pulse" : "bg-rose-950 text-rose-400 border border-rose-800 animate-pulse"
        }`}>
          PHYSICAL IMPOSSIBILITY
        </span>
      </div>

      {/* Visual Distance Map Card */}
      <div className={`p-4 rounded-xl border space-y-3 font-mono ${
        isNude ? "bg-nude-50/80 border-nude-200 text-nude-900" : "bg-slate-950/80 border-slate-800 text-white"
      }`}>
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div className="flex items-center gap-3">
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold ${
              isNude ? "bg-emerald-100 border border-emerald-300 text-emerald-800" : "bg-emerald-950/80 border border-emerald-700 text-emerald-400"
            }`}>
              <MapPin className="w-4 h-4" />
            </div>
            <div>
              <p className={`text-xs font-bold ${isNude ? "text-nude-950" : "text-white"}`}>{trip.origin}</p>
              <p className={`text-[10px] ${isNude ? "text-nude-500" : "text-slate-500"}`}>{trip.origin_time}</p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-rose-400 text-xs font-bold">
            <Plane className="w-4 h-4 animate-bounce" />
            <span>&Delta; 3.9 minutes &bull; 8,028 km</span>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-rose-950/80 border border-rose-700 flex items-center justify-center text-rose-400 font-bold">
              <MapPin className="w-4 h-4" />
            </div>
            <div>
              <p className="text-xs font-bold text-white">{trip.dest}</p>
              <p className="text-[10px] text-slate-500">{trip.dest_time}</p>
            </div>
          </div>
        </div>

        {/* Calculated Speed Breakdown */}
        <div className="pt-2 border-t border-slate-800/80 flex flex-wrap justify-between items-center text-xs text-slate-400">
          <span>Required velocity: <strong className="text-rose-400">{trip.required_speed_kmh.toLocaleString()} km/h</strong></span>
          <span>Max commercial flight velocity: <strong>920 km/h</strong></span>
          <span className="text-rose-400 font-bold">Violation: 134x Mach 1 (Flagged)</span>
        </div>
      </div>
    </div>
  );
}
