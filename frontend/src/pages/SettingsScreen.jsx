import React, { useState, useEffect } from 'react';
import { 
  Sliders, 
  BrainCircuit, 
  FileText, 
  CheckCircle2, 
  RefreshCw, 
  ShieldCheck, 
  AlertCircle,
  Database
} from 'lucide-react';
import { apiRequest } from '../api';

export default function SettingsScreen() {
  const [policy, setPolicy] = useState({
    review_threshold: 0.40,
    block_threshold: 0.75,
    auto_block_enabled: true
  });
  const [modelHealth, setModelHealth] = useState(null);
  const [auditLogs, setAuditLogs] = useState([]);
  const [savingPolicy, setSavingPolicy] = useState(false);
  const [retraining, setRetraining] = useState(false);
  const [message, setMessage] = useState('');

  const loadSettingsData = async () => {
    try {
      const [pol, health, logs] = await Promise.all([
        apiRequest('/api/v1/settings/policy'),
        apiRequest('/api/v1/settings/model-health'),
        apiRequest('/api/v1/dashboard/audit-logs')
      ]);
      setPolicy(pol);
      setModelHealth(health);
      setAuditLogs(logs);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    loadSettingsData();
  }, []);

  const handleSavePolicy = async (e) => {
    e.preventDefault();
    setSavingPolicy(true);
    setMessage('');
    try {
      const res = await apiRequest('/api/v1/settings/policy', {
        method: 'POST',
        body: JSON.stringify(policy)
      });
      setMessage('Policy thresholds updated successfully!');
      setTimeout(() => setMessage(''), 4000);
    } catch (err) {
      setMessage(`Error: ${err.message}`);
    } finally {
      setSavingPolicy(false);
    }
  };

  const handleRetrain = async () => {
    setRetraining(true);
    setMessage('');
    try {
      const res = await apiRequest('/api/v1/settings/retrain', {
        method: 'POST'
      });
      setMessage(res.message);
      loadSettingsData();
      setTimeout(() => setMessage(''), 6000);
    } catch (err) {
      setMessage(`Retraining failed: ${err.message}`);
    } finally {
      setRetraining(false);
    }
  };

  return (
    <div className="p-6 space-y-6 max-w-6xl mx-auto animate-slide-down">
      
      <div>
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">Policy &amp; Model Governance</h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Configure real-time decision thresholds, inspect model accuracy, and view analyst audit logs.
        </p>
      </div>

      {message && (
        <div className="p-3 bg-brand-50 dark:bg-brand-950/60 border border-brand-200 dark:border-brand-800 text-brand-700 dark:text-brand-300 rounded-lg text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-brand-600 shrink-0" />
          <span>{message}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Policy Threshold Tuning Card */}
        <div className="bg-white dark:bg-slate-900 rounded-card p-6 shadow-sm border border-slate-200/80 dark:border-slate-800 space-y-5">
          <div className="flex items-center gap-2">
            <Sliders className="w-5 h-5 text-brand-600" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">Decision Threshold Tuning</h3>
          </div>

          <form onSubmit={handleSavePolicy} className="space-y-5 text-xs">
            {/* Review Threshold Slider */}
            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="font-semibold text-slate-700 dark:text-slate-300">
                  Review Challenge Threshold (OTP / Queue)
                </label>
                <span className="font-mono font-bold text-amber-600 bg-amber-50 dark:bg-amber-950 px-2 py-0.5 rounded">
                  Score ≥ {policy.review_threshold.toFixed(2)}
                </span>
              </div>
              <input
                type="range"
                min="0.20"
                max="0.60"
                step="0.05"
                value={policy.review_threshold}
                onChange={(e) => setPolicy({ ...policy, review_threshold: parseFloat(e.target.value) })}
                className="w-full accent-amber-500 cursor-pointer"
              />
              <p className="text-[11px] text-slate-400 mt-1">
                Payments scoring below this are automatically APPROVED as SAFE.
              </p>
            </div>

            {/* Block Threshold Slider */}
            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="font-semibold text-slate-700 dark:text-slate-300">
                  Hard Block Threshold (Decline Transaction)
                </label>
                <span className="font-mono font-bold text-rose-600 bg-rose-50 dark:bg-rose-950 px-2 py-0.5 rounded">
                  Score &gt; {policy.block_threshold.toFixed(2)}
                </span>
              </div>
              <input
                type="range"
                min="0.60"
                max="0.95"
                step="0.05"
                value={policy.block_threshold}
                onChange={(e) => setPolicy({ ...policy, block_threshold: parseFloat(e.target.value) })}
                className="w-full accent-rose-500 cursor-pointer"
              />
              <p className="text-[11px] text-slate-400 mt-1">
                Payments exceeding this threshold are instantly BLOCKED and rejected.
              </p>
            </div>

            {/* Auto block checkbox */}
            <div className="flex items-center gap-2 pt-2">
              <input
                type="checkbox"
                id="autoBlock"
                checked={policy.auto_block_enabled}
                onChange={(e) => setPolicy({ ...policy, auto_block_enabled: e.target.checked })}
                className="rounded text-brand-600 focus:ring-brand-500 h-4 w-4"
              />
              <label htmlFor="autoBlock" className="font-medium text-slate-700 dark:text-slate-300">
                Enforce automated real-time settlement hold on high-risk breaches
              </label>
            </div>

            <button
              type="submit"
              disabled={savingPolicy}
              className="px-4 py-2 bg-brand-600 hover:bg-brand-500 text-white rounded-btn font-semibold shadow transition"
            >
              {savingPolicy ? 'Saving...' : 'Apply New Thresholds'}
            </button>
          </form>
        </div>

        {/* Machine Learning Model Health Card */}
        <div className="bg-white dark:bg-slate-900 rounded-card p-6 shadow-sm border border-slate-200/80 dark:border-slate-800 space-y-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <BrainCircuit className="w-5 h-5 text-brand-600" />
              <h3 className="text-base font-bold text-slate-900 dark:text-white">ML Model Health</h3>
            </div>
            <button
              onClick={handleRetrain}
              disabled={retraining}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-btn text-xs font-semibold transition"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${retraining ? 'animate-spin' : ''}`} />
              <span>{retraining ? 'Retraining...' : 'Retrain on Analyst Feedback'}</span>
            </button>
          </div>

          {modelHealth ? (
            <div className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-lg">
                  <span className="text-slate-400 block text-[11px] uppercase">Accuracy</span>
                  <span className="text-xl font-extrabold text-slate-900 dark:text-white tabular-nums">
                    {modelHealth.accuracy}%
                  </span>
                  <span className="text-[10px] text-emerald-600 font-semibold block mt-0.5">Target &gt; 95%</span>
                </div>

                <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-lg">
                  <span className="text-slate-400 block text-[11px] uppercase">Fraud Recall</span>
                  <span className="text-xl font-extrabold text-slate-900 dark:text-white tabular-nums">
                    {modelHealth.recall}%
                  </span>
                  <span className="text-[10px] text-emerald-600 font-semibold block mt-0.5">Target &gt; 90%</span>
                </div>

                <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-lg">
                  <span className="text-slate-400 block text-[11px] uppercase">False-Positive Rate</span>
                  <span className="text-xl font-extrabold text-slate-900 dark:text-white tabular-nums">
                    {modelHealth.fpr}%
                  </span>
                  <span className="text-[10px] text-emerald-600 font-semibold block mt-0.5">Target &lt; 2.0%</span>
                </div>

                <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-lg">
                  <span className="text-slate-400 block text-[11px] uppercase">Scoring Latency (p95)</span>
                  <span className="text-xl font-extrabold text-slate-900 dark:text-white tabular-nums">
                    {modelHealth.p95_scoring_latency_ms} ms
                  </span>
                  <span className="text-[10px] text-emerald-600 font-semibold block mt-0.5">Target &lt; 300 ms</span>
                </div>
              </div>

              <div className="p-3 bg-brand-50/50 dark:bg-brand-950/30 border border-brand-100 dark:border-brand-900/60 rounded-lg space-y-1">
                <div className="flex justify-between">
                  <span className="text-slate-500">Architecture:</span>
                  <span className="font-semibold text-slate-800 dark:text-slate-200">{modelHealth.model_architecture}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Analyst Labels Feed:</span>
                  <span className="font-semibold text-slate-800 dark:text-slate-200">{modelHealth.cases_retrained} confirmed cases</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Last retrained:</span>
                  <span className="font-semibold text-slate-800 dark:text-slate-200">{modelHealth.last_retrained_at}</span>
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center py-6 text-slate-400 text-xs">Loading model health...</div>
          )}
        </div>

      </div>

      {/* Audit Trail Log */}
      <div className="bg-white dark:bg-slate-900 rounded-card p-6 shadow-sm border border-slate-200/80 dark:border-slate-800">
        <div className="flex items-center gap-2 mb-4">
          <FileText className="w-5 h-5 text-brand-600" />
          <h3 className="text-base font-bold text-slate-900 dark:text-white">Security &amp; Analyst Audit Log</h3>
        </div>

        <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-72 overflow-y-auto">
          {auditLogs.map((log) => (
            <div key={log.id} className="py-2.5 flex items-center justify-between text-xs">
              <div className="flex items-center gap-3">
                <span className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                  log.action === 'APPROVE' ? 'bg-emerald-100 text-emerald-800' :
                  (log.action === 'BLOCK' ? 'bg-rose-100 text-rose-800' :
                  (log.action === 'UNDO' ? 'bg-indigo-100 text-indigo-800' : 'bg-amber-100 text-amber-800'))
                }`}>
                  {log.action}
                </span>
                <div>
                  <p className="font-semibold text-slate-800 dark:text-slate-200">{log.note}</p>
                  <p className="text-[11px] text-slate-400">By {log.analyst_name} • Tx #{log.transaction_id}</p>
                </div>
              </div>
              <span className="text-slate-400 font-mono text-[11px] shrink-0">{log.timestamp}</span>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}
