import React from "react";
import { Palette, Moon, Sun, Sparkles } from "lucide-react";
import { useTheme } from "../context/ThemeContext";

export default function ThemeToggle({ className = "" }) {
  const { theme, setTheme, isNude } = useTheme();

  return (
    <div className={`inline-flex items-center rounded-xl p-0.5 border text-xs font-mono transition-all ${
      isNude 
        ? "bg-nude-100/90 border-nude-200 text-nude-800 shadow-sm" 
        : "bg-slate-900/90 border-slate-800 text-slate-300"
    } ${className}`}>
      <button
        onClick={() => setTheme("nude")}
        title="Decent & Standard Nude Cashmere Theme"
        className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg font-bold transition-all ${
          theme === "nude"
            ? isNude
              ? "bg-white text-nude-900 shadow-sm border border-nude-200"
              : "bg-nude-200 text-nude-900"
            : "text-slate-400 hover:text-slate-200"
        }`}
      >
        <Sparkles className="w-3.5 h-3.5 text-amber-600" />
        <span>Nude Palette</span>
      </button>

      <button
        onClick={() => setTheme("dark")}
        title="Cyber Command Center Dark Theme"
        className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg font-bold transition-all ${
          theme === "dark"
            ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/30"
            : "text-slate-400 hover:text-slate-200"
        }`}
      >
        <Moon className="w-3.5 h-3.5" />
        <span>Dark</span>
      </button>
    </div>
  );
}