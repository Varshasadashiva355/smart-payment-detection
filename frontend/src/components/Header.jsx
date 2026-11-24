import React from 'react';
import { Search, Zap, LogOut, UserCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import ThemeToggle from './ThemeToggle';
import { apiRequest } from '../api';

export default function Header({ searchQuery, onSearchChange, wsConnected, onSimulateTx }) {
  const { user, loginAs, logout } = useAuth();
  const { isNude } = useTheme();

  const handleSimulate = async () => {
    try {
      await apiRequest('/api/v1/simulate/random-tx', { method: 'POST' });
      if (onSimulateTx) onSimulateTx();
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <header className={`h-16 flex items-center justify-between px-6 shrink-0 transition-colors border-b ${
      isNude ? "bg-white border-nude-200 text-nude-900 shadow-sm" : "bg-white dark:bg-slate-900 border-slate-200/80 dark:border-slate-800"
    }`}>
      {/* Search Bar */}
      <div className="relative w-80 md:w-96">
        <Search className={`w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 ${isNude ? "text-nude-400" : "text-slate-400"}`} />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search transaction, user, merchant..."
          className={`w-full text-xs pl-9 pr-4 py-2 rounded-lg transition-all outline-none border ${
            isNude 
              ? "bg-nude-50 border-nude-200 text-nude-900 placeholder-nude-400 focus:border-nude-500 focus:ring-1 focus:ring-nude-500" 
              : "border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500"
          }`}
        />
      </div>

      {/* Right controls */}
      <div className="flex items-center gap-3">
        {/* Nude Theme Toggle */}
        <ThemeToggle />

        {/* Real-time WebSocket connection indicator */}
        <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${
          isNude ? "bg-nude-50 border-nude-200" : "bg-slate-100 dark:bg-slate-800 border-transparent"
        }`}>
          <span className={`w-2 h-2 rounded-full ${wsConnected ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'}`} />
          <span className={`text-[11px] ${isNude ? "text-nude-700 font-semibold" : "text-slate-600 dark:text-slate-300"}`}>
            {wsConnected ? 'Live Feed (WS)' : 'Connecting...'}
          </span>
        </div>

        {/* Live Simulator Button */}
        <button
          onClick={handleSimulate}
          title="Emit a live realistic transaction into the WebSocket stream"
          className={`flex items-center gap-1 px-3 py-1.5 rounded-btn text-xs font-semibold shadow-sm transition-all border ${
            isNude 
              ? "bg-nude-100 hover:bg-nude-200 text-nude-900 border-nude-300" 
              : "bg-brand-50 hover:bg-brand-100 dark:bg-brand-950/50 dark:hover:bg-brand-900/50 text-brand-700 dark:text-brand-300 border-brand-200 dark:border-brand-800"
          }`}
        >
          <Zap className={`w-3.5 h-3.5 ${isNude ? "text-amber-700" : "text-brand-600"}`} />
          <span>Simulate Tx</span>
        </button>

        {/* Quick Role Switcher */}
        <div className={`flex items-center gap-1 p-0.5 rounded-lg text-xs border ${
          isNude ? "bg-nude-100 border-nude-200" : "bg-slate-100 dark:bg-slate-800 border-transparent"
        }`}>
          <button
            onClick={() => loginAs('customer')}
            className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition ${
              user?.role === 'customer' 
                ? (isNude ? 'bg-white text-nude-900 shadow-sm border border-nude-200' : 'bg-white dark:bg-slate-700 text-brand-600 shadow-sm')
                : (isNude ? 'text-nude-600 hover:text-nude-900' : 'text-slate-600 dark:text-slate-300 hover:text-slate-900')
            }`}
          >
            Customer
          </button>
          <button
            onClick={() => loginAs('analyst')}
            className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition ${
              user?.role !== 'customer' 
                ? (isNude ? 'bg-white text-nude-900 shadow-sm border border-nude-200' : 'bg-white dark:bg-slate-700 text-brand-600 shadow-sm')
                : (isNude ? 'text-nude-600 hover:text-nude-900' : 'text-slate-600 dark:text-slate-300 hover:text-slate-900')
            }`}
          >
            Analyst
          </button>
        </div>

        {/* Profile Avatar / Logout */}
        <button
          onClick={logout}
          title="Sign out"
          className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg transition"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
}
