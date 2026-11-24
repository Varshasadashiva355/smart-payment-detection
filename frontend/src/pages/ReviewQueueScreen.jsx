import React, { useState, useEffect } from 'react';
import { 
  Check, 
  XOctagon, 
  ShieldAlert, 
  RotateCcw, 
  Keyboard, 
  MapPin, 
  Smartphone, 
  CreditCard,
  Clock,
  Sparkles,
  AlertTriangle
} from 'lucide-react';
import RiskChip from '../components/RiskChip';
import ReasonList from '../components/ReasonList';
import DecisionButtons from '../components/DecisionButtons';
import UndoToast from '../components/UndoToast';
import { apiRequest } from '../api';

export default function ReviewQueueScreen({ initialCaseId, onCaseUpdated }) {
  const [filter, setFilter] = useState('all'); // 'all', 'high_risk', 'today'
  const [cases, setCases] = useState([]);
  const [selectedCase, setSelectedCase] = useState(null);
  const [loading, setLoading] = useState(false);
  const [lastUndoData, setLastUndoData] = useState(null);

  // Load cases from API
  const loadCases = async (filterVal = filter) => {
    setLoading(true);
    try {
      const data = await apiRequest(`/api/v1/cases?filter=${filterVal}`);
      setCases(data);

      if (data.length > 0) {
        // If an initial case was requested or current selected is not in list
        const found = initialCaseId ? data.find(c => c.id === initialCaseId) : null;
        setSelectedCase(found || data[0]);
      } else {
        setSelectedCase(null);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCases(filter);
  }, [filter]);

  // Handle decisions: Approve, Block, Escalate
  const handleDecision = async (decision, note = '') => {
    if (!selectedCase) return;

    try {
      const res = await apiRequest(`/api/v1/cases/${selectedCase.id}/decision`, {
        method: 'POST',
        body: JSON.stringify({ decision, note })
      });

      // Show 8-second undo toast as required by blueprint
      setLastUndoData({
        caseId: selectedCase.id,
        decision: decision
      });

      // Update local state
      setCases(prev => prev.map(c => c.id === selectedCase.id ? { ...c, status: decision } : c));
      setSelectedCase(prev => ({ ...prev, status: decision }));

      if (onCaseUpdated) onCaseUpdated();
    } catch (e) {
      console.error(e);
    }
  };

  // Handle 8-second Undo
  const handleUndo = async (caseId) => {
    try {
      const res = await apiRequest(`/api/v1/cases/${caseId}/undo`, {
        method: 'POST'
      });
      setCases(prev => prev.map(c => c.id === caseId ? { ...c, status: res.restored_status } : c));
      if (selectedCase?.id === caseId) {
        setSelectedCase(prev => ({ ...prev, status: res.restored_status }));
      }
      setLastUndoData(null);
      if (onCaseUpdated) onCaseUpdated();
    } catch (e) {
      console.error(e);
    }
  };

  // Keyboard shortcuts as specified in Section 4.4 UX Details:
  // "J / K move between rows, A approve, B block, E escalate"
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Don't trigger if typing in an input
      if (['INPUT', 'TEXTAREA'].includes(e.target.tagName)) return;

      const key = e.key.toLowerCase();
      if (!cases.length) return;

      const currentIndex = cases.findIndex(c => c.id === selectedCase?.id);

      if (key === 'j') { // move down
        e.preventDefault();
        const nextIdx = Math.min(cases.length - 1, (currentIndex >= 0 ? currentIndex + 1 : 0));
        setSelectedCase(cases[nextIdx]);
      } else if (key === 'k') { // move up
        e.preventDefault();
        const prevIdx = Math.max(0, (currentIndex >= 0 ? currentIndex - 1 : 0));
        setSelectedCase(cases[prevIdx]);
      } else if (key === 'a') { // Approve
        e.preventDefault();
        handleDecision('APPROVE');
      } else if (key === 'b') { // Block
        e.preventDefault();
        handleDecision('BLOCK');
      } else if (key === 'e') { // Escalate
        e.preventDefault();
        handleDecision('ESCALATE');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [cases, selectedCase]);

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto animate-slide-down">
      
      {/* Top filter bar + Keyboard shortcuts hint */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white mr-4">Review queue</h2>

          <div className="flex items-center gap-1 bg-white dark:bg-slate-800 p-1 rounded-lg border border-slate-200 dark:border-slate-700 shadow-sm text-xs font-semibold">
            {[
              { id: 'all', label: 'All' },
              { id: 'high_risk', label: 'High risk' },
              { id: 'today', label: 'Today' }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setFilter(tab.id)}
                className={`px-3 py-1.5 rounded-md transition ${
                  filter === tab.id
                    ? 'bg-brand-600 text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Keyboard shortcut hint pill */}
        <div className="flex items-center gap-2 text-xs text-slate-500 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3 py-1.5 rounded-full shadow-sm">
          <Keyboard className="w-3.5 h-3.5 text-brand-600" />
          <span>Hotkeys:</span>
          <span className="font-mono bg-slate-100 dark:bg-slate-700 px-1 py-0.5 rounded text-[11px] font-bold">J</span>
          <span className="font-mono bg-slate-100 dark:bg-slate-700 px-1 py-0.5 rounded text-[11px] font-bold">K</span>
          <span>navigate</span>
          <span className="mx-1">•</span>
          <span className="font-mono bg-slate-100 dark:bg-slate-700 px-1 py-0.5 rounded text-[11px] font-bold text-emerald-600">A</span>
          <span>approve</span>
          <span className="font-mono bg-slate-100 dark:bg-slate-700 px-1 py-0.5 rounded text-[11px] font-bold text-rose-600">B</span>
          <span>block</span>
          <span className="font-mono bg-slate-100 dark:bg-slate-700 px-1 py-0.5 rounded text-[11px] font-bold text-amber-600">E</span>
          <span>escalate</span>
        </div>
      </div>

      {/* Main Grid: Queue Table (Left) + Case Detail Inspector (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left: Review Queue Table */}
        <div className="lg:col-span-7 bg-white dark:bg-slate-900 rounded-card shadow-sm border border-slate-200/80 dark:border-slate-800 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 uppercase tracking-wider text-[11px] font-semibold border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="py-3 px-4">ID</th>
                  <th className="py-3 px-4">Amount</th>
                  <th className="py-3 px-4">Merchant / Payee</th>
                  <th className="py-3 px-4">Risk</th>
                  <th className="py-3 px-4 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {cases.map((c) => {
                  const isSelected = selectedCase?.id === c.id;
                  const score = c.risk_score;
                  const barColor = score > 0.75 ? 'bg-rose-500' : (score >= 0.40 ? 'bg-amber-500' : 'bg-emerald-500');

                  return (
                    <tr
                      key={c.id}
                      onClick={() => setSelectedCase(c)}
                      className={`hover:bg-slate-50 dark:hover:bg-slate-800/60 cursor-pointer transition select-none ${
                        isSelected 
                          ? 'bg-brand-50/70 dark:bg-brand-950/40 ring-1 ring-inset ring-brand-500/40' 
                          : ''
                      }`}
                    >
                      <td className="py-3.5 px-4 font-mono font-semibold text-slate-900 dark:text-white">
                        #{c.id}
                      </td>
                      <td className="py-3.5 px-4 font-bold text-slate-900 dark:text-white tabular-nums">
                        Rs {Number(c.amount).toLocaleString('en-IN')}
                      </td>
                      <td className="py-3.5 px-4 font-medium text-slate-700 dark:text-slate-300">
                        {c.payee}
                        {c.is_disputed && (
                          <span className="ml-1.5 px-1.5 py-0.5 bg-rose-100 text-rose-800 rounded text-[10px] font-bold">
                            Disputed
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="w-24">
                          <div className="h-2 w-full bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                            <div 
                              className={`h-full ${barColor}`} 
                              style={{ width: `${Math.max(8, score * 100)}%` }}
                            />
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <RiskChip score={c.risk_score} status={c.tx_status || c.status} size="sm" />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right: Case Detail Inspector Panel */}
        <div className="lg:col-span-5 bg-white dark:bg-slate-900 rounded-card p-6 shadow-sm border border-slate-200/80 dark:border-slate-800 sticky top-6">
          {selectedCase ? (
            <div className="space-y-6">
              
              {/* Header */}
              <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
                <div>
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                    Case #{selectedCase.id}
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Rs {Number(selectedCase.amount).toLocaleString('en-IN')} to {selectedCase.payee} • {selectedCase.time_ago}
                  </p>
                </div>
                <RiskChip score={selectedCase.risk_score} status={selectedCase.tx_status || selectedCase.status} size="md" />
              </div>

              {/* Risk Score Meter (Figure 5: Large 0.94 + Red Meter) */}
              <div>
                <div className="flex items-baseline justify-between mb-1.5">
                  <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Risk score</span>
                  <span className={`text-3xl font-extrabold tabular-nums ${
                    selectedCase.risk_score > 0.75 ? 'text-rose-600' :
                    (selectedCase.risk_score >= 0.40 ? 'text-amber-500' : 'text-emerald-500')
                  }`}>
                    {selectedCase.risk_score.toFixed(2)}
                  </span>
                </div>

                <div className="w-full h-3 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      selectedCase.risk_score > 0.75 ? 'bg-rose-500' :
                      (selectedCase.risk_score >= 0.40 ? 'bg-amber-500' : 'bg-emerald-500')
                    }`}
                    style={{ width: `${Math.max(5, selectedCase.risk_score * 100)}%` }}
                  />
                </div>
              </div>

              {/* Explainability Breakdown: "Why was it flagged?" */}
              <div>
                <div className="flex items-center gap-1.5 mb-2.5">
                  <Sparkles className="w-3.5 h-3.5 text-brand-600" />
                  <h4 className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                    Why was it flagged?
                  </h4>
                </div>

                <ReasonList reasons={selectedCase.reasons} />
              </div>

              {/* Transaction Metadata */}
              <div className="grid grid-cols-2 gap-2 p-3 bg-slate-50 dark:bg-slate-800/60 rounded-lg text-xs">
                <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                  <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span>City: {selectedCase.city || 'Bengaluru'}</span>
                </div>
                <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                  <Smartphone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span className="truncate">Device: {selectedCase.device || 'Android'}</span>
                </div>
                <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                  <CreditCard className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span>Method: {selectedCase.payment_method || 'UPI'}</span>
                </div>
                <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                  <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span>Logged: {selectedCase.time_ago}</span>
                </div>
              </div>

              {/* Decision Action Buttons */}
              <div className="pt-2">
                <DecisionButtons
                  caseId={selectedCase.id}
                  onDecision={handleDecision}
                />
              </div>

            </div>
          ) : (
            <div className="text-center py-12 text-slate-400 text-xs">
              Select a case from the queue to view explainability breakdown.
            </div>
          )}
        </div>

      </div>

      {/* 8-Second Undo Toast */}
      <UndoToast
        actionData={lastUndoData}
        onUndo={handleUndo}
        onClose={() => setLastUndoData(null)}
      />

    </div>
  );
}
