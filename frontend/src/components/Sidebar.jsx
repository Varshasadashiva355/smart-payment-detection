import React from 'react';
import { 
  LayoutDashboard, 
  Receipt, 
  ShieldAlert, 
  FolderKanban, 
  LineChart, 
  Sliders, 
  Moon, 
  Sun,
  ShieldCheck,
  Send,
  BrainCircuit
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

export default function Sidebar({ activeTab, onSelectTab, darkMode, onToggleDarkMode }) {
  const { user } = useAuth();
  const { isNude } = useTheme();

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'bigdata', label: 'Big Data Pipeline', icon: LineChart, badge: 'Kafka/HDFS' },
    { id: 'transactions', label: 'Live Records & Graph', icon: Receipt, badge: 'Live' },
    { id: 'queue', label: 'Review Queue', icon: FolderKanban },
    { id: 'customer-pay', label: 'Pay Now (Customer)', icon: Send },
    { id: 'analytics', label: 'Model Health', icon: BrainCircuit, badge: 'ML' },
    { id: 'settings', label: 'Policy & Settings', icon: Sliders },
  ];

  return (
    <aside className={`w-64 flex flex-col justify-between shrink-0 border-r transition-colors ${
      isNude ? "bg-white text-nude-800 border-nude-200 shadow-sm" : "bg-slate-900 text-slate-300 border-slate-800"
    }`}>
      <div>
        {/* Brand Header */}
        <div className={`p-5 flex items-center gap-3 border-b ${isNude ? "border-nude-200" : "border-slate-800"}`}>
          <div className={`w-9 h-9 rounded-lg flex items-center justify-center shadow-md ${
            isNude ? "bg-nude-800 text-white shadow-nude-800/20" : "bg-brand-600 shadow-brand-600/30 text-white"
          }`}>
            <ShieldCheck className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className={`font-bold text-base leading-tight tracking-tight ${isNude ? "text-nude-950" : "text-white"}`}>SmartPay</h1>
            <p className={`text-[11px] font-semibold tracking-wider uppercase ${isNude ? "text-amber-700" : "text-brand-400"}`}>Guard Platform</p>
          </div>
        </div>

        {/* Navigation list */}
        <nav className="p-3 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onSelectTab(item.id)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-btn text-xs font-semibold transition-all ${
                  isActive
                    ? isNude
                      ? 'bg-nude-800 text-white shadow-sm'
                      : 'bg-brand-600 text-white shadow-md shadow-brand-600/30'
                    : isNude
                      ? 'text-nude-700 hover:text-nude-950 hover:bg-nude-100'
                      : 'text-slate-400 hover:text-white hover:bg-slate-800/80'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </div>
                {item.badge && (
                  <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold ${
                    isActive 
                      ? (isNude ? 'bg-nude-900 text-nude-100' : 'bg-brand-800 text-brand-200')
                      : (isNude ? 'bg-amber-100 text-amber-800' : 'bg-brand-500/20 text-brand-400')
                  }`}>
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Footer controls: theme toggle + active role indicator */}
      <div className={`p-4 border-t space-y-3 transition-colors ${
        isNude ? "border-nude-200 bg-nude-50/50" : "border-slate-800"
      }`}>
        <button
          onClick={onToggleDarkMode}
          className={`w-full flex items-center justify-between px-3 py-2 rounded-btn text-xs font-medium transition ${
            isNude 
              ? "bg-white hover:bg-nude-100 text-nude-800 border border-nude-200 shadow-sm" 
              : "bg-slate-800/80 hover:bg-slate-800 text-slate-300"
          }`}
        >
          <div className="flex items-center gap-2">
            {darkMode ? <Sun className="w-4 h-4 text-amber-500" /> : <Moon className="w-4 h-4 text-slate-400" />}
            <span>{darkMode ? 'Light Surface' : 'Dark Console'}</span>
          </div>
          <span className={`text-[10px] font-mono ${isNude ? "text-nude-500" : "text-slate-500"}`}>Theme</span>
        </button>

        <div className="flex items-center gap-2.5 px-2 py-1.5 text-xs">
          <div className={`w-7 h-7 rounded-full flex items-center justify-center font-bold text-xs uppercase ${
            isNude ? "bg-nude-200 text-nude-800" : "bg-brand-500/20 text-brand-300"
          }`}>
            {user?.full_name ? user.full_name[0] : 'A'}
          </div>
          <div className="overflow-hidden">
            <p className={`font-semibold truncate leading-snug ${isNude ? "text-nude-950" : "text-slate-200"}`}>
              {user?.full_name || 'Alex Chen'}
            </p>
            <p className={`text-[10px] capitalize ${isNude ? "text-nude-600" : "text-slate-400"}`}>
              {user?.role || 'Fraud Analyst'}
            </p>
          </div>
        </div>
      </div>
    </aside>
  );
}
