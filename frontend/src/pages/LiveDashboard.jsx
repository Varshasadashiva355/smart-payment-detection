import React, { useState, useEffect, useRef } from 'react';
import { 
  ResponsiveContainer, 
  ComposedChart, 
  Line, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  CartesianGrid, 
  Legend 
} from 'recharts';
import { Radio, Pause, Play, ChevronRight, Activity } from 'lucide-react';
import KpiCard from '../components/KpiCard';
import LiveFeedRow from '../components/LiveFeedRow';
import { apiRequest } from '../api';

export default function LiveDashboard({ onSelectCase, newWebSocketTx }) {
  const [kpis, setKpis] = useState({
    transactions_today: { value: 12480, trend: '+8.2%', label: 'Transactions today' },
    fraud_blocked: { value: 'Rs 4.2L', cases: '37 cases', label: 'Fraud blocked' },
    avg_risk_score: { value: '0.18', level: 'Low', label: 'Avg risk score' },
    model_accuracy: { value: '98.7%', subtext: 'Recall 94%', label: 'Model accuracy' }
  });

  const [trendData, setTrendData] = useState([]);
  const [liveFeed, setLiveFeed] = useState([]);
  const [isPaused, setIsPaused] = useState(false);
  const [queuedTxs, setQueuedTxs] = useState([]);

  // Fetch initial KPIs and Feed
  const loadDashboardData = async () => {
    try {
      const [kpiRes, trendRes, feedRes] = await Promise.all([
        apiRequest('/api/v1/dashboard/kpis'),
        apiRequest('/api/v1/dashboard/trend'),
        apiRequest('/api/v1/dashboard/live-feed')
      ]);
      setKpis(kpiRes);
      setTrendData(trendRes);
      setLiveFeed(feedRes);
    } catch (e) {
      console.error('Error loading dashboard data:', e);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, []);

  // Handle incoming live websocket transaction
  useEffect(() => {
    if (!newWebSocketTx) return;

    if (isPaused) {
      // Buffer in queue
      setQueuedTxs(prev => [newWebSocketTx, ...prev]);
    } else {
      // Prepend directly to feed
      setLiveFeed(prev => [newWebSocketTx, ...prev.slice(0, 19)]);
    }
  }, [newWebSocketTx, isPaused]);

  // Resume feed and flush buffered transactions
  const handleResume = () => {
    setIsPaused(false);
    if (queuedTxs.length > 0) {
      setLiveFeed(prev => [...queuedTxs, ...prev].slice(0, 20));
      setQueuedTxs([]);
    }
  };

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto animate-slide-down">
      
      {/* 4 KPI Cards (F-pattern top) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          label={kpis.transactions_today.label}
          value={Number(kpis.transactions_today.value).toLocaleString('en-IN')}
          trend={kpis.transactions_today.trend}
          trendDirection="up"
        />

        <KpiCard
          label={kpis.fraud_blocked.label}
          value={kpis.fraud_blocked.value}
          subtext={kpis.fraud_blocked.cases}
        />

        <KpiCard
          label={kpis.avg_risk_score.label}
          value={kpis.avg_risk_score.value}
          subtext={`Current risk profile: ${kpis.avg_risk_score.level}`}
        />

        <KpiCard
          label={kpis.model_accuracy.label}
          value={kpis.model_accuracy.value}
          subtext={kpis.model_accuracy.subtext}
        />
      </div>

      {/* Main Grid: 7-day Trend Chart (Left) + Live Transactions Feed (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left: Trend Chart */}
        <div className="lg:col-span-7 bg-white dark:bg-slate-900 rounded-card p-6 shadow-sm border border-slate-200/80 dark:border-slate-800">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Transactions vs fraud (last 7 days)
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Daily volume and detected fraud interventions
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs">
              <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                <span className="w-2.5 h-2.5 rounded-sm bg-brand-600" />
                Tx Volume
              </span>
              <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                <span className="w-2.5 h-2.5 rounded-sm bg-rose-500" />
                Fraud Blocked
              </span>
            </div>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={trendData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" opacity={0.6} />
                <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <YAxis yAxisId="left" tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#0F172A', 
                    borderRadius: '8px', 
                    border: 'none', 
                    color: '#fff', 
                    fontSize: '12px' 
                  }} 
                />
                <Bar yAxisId="right" dataKey="fraud_cases" name="Fraud Cases" fill="#EF4444" barSize={18} radius={[4, 4, 0, 0]} />
                <Line yAxisId="left" type="monotone" dataKey="transactions" name="Transactions" stroke="#4F46E5" strokeWidth={3} dot={{ r: 4, fill: '#4F46E5' }} activeDot={{ r: 6 }} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Right: Live Transactions Feed */}
        <div 
          className="lg:col-span-5 bg-white dark:bg-slate-900 rounded-card p-6 shadow-sm border border-slate-200/80 dark:border-slate-800"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => {
            // keep paused indicator briefly or auto-resume if no queue
            if (queuedTxs.length === 0) setIsPaused(false);
          }}
        >
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
              </span>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Live transactions
              </h3>
            </div>

            {/* Hover pause indicator as specified in blueprint UX details */}
            {isPaused ? (
              <button 
                onClick={handleResume}
                className="flex items-center gap-1.5 px-2.5 py-1 bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border border-amber-200 rounded-full text-xs font-semibold hover:bg-amber-100 transition animate-pulse"
              >
                <Play className="w-3 h-3 fill-current" />
                <span>{queuedTxs.length > 0 ? `${queuedTxs.length} new (Click to Resume)` : 'Paused on hover'}</span>
              </button>
            ) : (
              <span className="text-[11px] text-slate-400 flex items-center gap-1">
                <Pause className="w-3 h-3" />
                Hover to pause
              </span>
            )}
          </div>

          {/* Live Feed Rows */}
          <div className="space-y-2.5 max-h-[380px] overflow-y-auto pr-1">
            {liveFeed.map((tx, idx) => (
              <LiveFeedRow
                key={`${tx.id}-${idx}`}
                tx={tx}
                onClick={onSelectCase}
                isNew={idx === 0}
              />
            ))}
          </div>
        </div>

      </div>

    </div>
  );
}
