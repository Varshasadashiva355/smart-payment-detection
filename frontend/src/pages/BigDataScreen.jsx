import React, { useState, useEffect } from "react";
import { 
  Server, 
  Database, 
  Cpu, 
  Activity, 
  Play, 
  RefreshCw, 
  Code, 
  Layers, 
  HardDrive, 
  Radio, 
  CheckCircle2, 
  AlertTriangle,
  ArrowDown
} from "lucide-react";
import { apiRequest } from "../api";

export default function BigDataScreen() {
  const [overview, setOverview] = useState(null);
  const [kafkaMetrics, setKafkaMetrics] = useState(null);
  const [hdfsExplorer, setHdfsExplorer] = useState(null);
  const [hiveAnalytics, setHiveAnalytics] = useState(null);
  const [activeTab, setActiveTab] = useState("architecture"); // 'architecture' | 'kafka' | 'hdfs' | 'hive'
  const [loading, setLoading] = useState(true);
  const [simulating, setSimulating] = useState(false);
  const [hiveQuery, setHiveQuery] = useState("SELECT method, COUNT(*) as tx_count, ROUND(SUM(amount), 2) as volume, ROUND(AVG(risk_score), 3) as avg_risk FROM transactions_parquet GROUP BY method ORDER BY volume DESC;");
  const [queryResult, setQueryResult] = useState(null);
  const [queryError, setQueryError] = useState("");
  const [executingQuery, setExecutingQuery] = useState(false);

  const fetchBigDataState = async () => {
    try {
      setLoading(true);
      const [ov, kf, hd, hv] = await Promise.all([
        apiRequest("/bigdata/overview").catch(() => null),
        apiRequest("/bigdata/kafka/metrics").catch(() => null),
        apiRequest("/bigdata/hdfs/explorer").catch(() => null),
        apiRequest("/bigdata/hive/analytics").catch(() => null),
      ]);
      setOverview(ov);
      setKafkaMetrics(kf);
      setHdfsExplorer(hd);
      setHiveAnalytics(hv);
    } catch (err) {
      console.error("Failed to fetch Big Data metrics:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBigDataState();
    const interval = setInterval(fetchBigDataState, 6000);
    return () => clearInterval(interval);
  }, []);

  const handleSimulateStream = async (count = 20) => {
    setSimulating(true);
    try {
      await apiRequest("/bigdata/kafka/simulate-stream", {
        method: "POST",
        body: { count }
      });
      await fetchBigDataState();
    } catch (err) {
      alert("Simulation error: " + err.message);
    } finally {
      setSimulating(false);
    }
  };

  const handleRunHiveQuery = async (customQ) => {
    const qToRun = customQ || hiveQuery;
    setExecutingQuery(true);
    setQueryError("");
    setQueryResult(null);
    try {
      const res = await apiRequest("/bigdata/hive/execute", {
        method: "POST",
        body: { query: qToRun }
      });
      if (res.success) {
        setQueryResult(res);
      } else {
        setQueryError(res.error || "Query execution failed.");
      }
    } catch (err) {
      setQueryError(err.message);
    } finally {
      setExecutingQuery(false);
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-400">
              Big Data Architecture
            </span>
            <span className="flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400 font-medium">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-ping"></span>
              Live Pipeline Active
            </span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white mt-1">
            Enterprise Big Data & Streaming Pipeline
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Real-time Kafka ingestion, distributed HDFS Parquet lake, and Apache Hive analytical queries.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => handleSimulateStream(25)}
            disabled={simulating}
            className="flex items-center gap-2 px-3.5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold transition-colors shadow-sm disabled:opacity-50"
          >
            <Play className="h-3.5 w-3.5 fill-current" />
            {simulating ? "Streaming 25 Tx..." : "Stream 25 Transactions"}
          </button>
          <button
            onClick={fetchBigDataState}
            className="p-2 rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 transition-colors"
            title="Refresh Metrics"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex border-b border-slate-200 dark:border-slate-800 gap-6 text-sm font-medium">
        {[
          { id: "architecture", label: "Architecture Flow", icon: Layers },
          { id: "kafka", label: "Apache Kafka Stream", icon: Radio },
          { id: "hdfs", label: "Hadoop HDFS Lake", icon: HardDrive },
          { id: "hive", label: "Apache Hive SQL", icon: Code }
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 pb-3 border-b-2 transition-colors ${
                activeTab === tab.id
                  ? "border-indigo-600 text-indigo-600 dark:text-indigo-400 font-semibold"
                  : "border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: ARCHITECTURE FLOW (Matching Proposed Big Data Architecture Blueprint) */}
      {activeTab === "architecture" && (
        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-900 rounded-xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-2">
              Proposed Big Data Architecture
            </h2>
            <p className="text-xs text-slate-500 mb-6">
              End-to-end data processing workflow from live customer payment gateways to distributed storage, SQL analytical aggregations, and real-time fraud scoring.
            </p>

            <div className="flex flex-col items-center max-w-2xl mx-auto space-y-3">
              {/* Node 1: Payment Transactions */}
              <div className="w-full bg-slate-50 dark:bg-slate-800/80 rounded-xl p-4 border-2 border-indigo-200 dark:border-indigo-900 shadow-sm text-center">
                <p className="text-base font-bold text-slate-900 dark:text-white">Payment Transactions</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">UPI, Cards, Wallets</p>
                <div className="mt-2 inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-semibold">
                  <span>Throughput: {kafkaMetrics?.throughput_msg_per_sec || 0} msg/s</span>
                </div>
              </div>

              <ArrowDown className="h-5 w-5 text-indigo-500 animate-bounce" />

              {/* Node 2: Apache Kafka */}
              <div className="w-full bg-slate-50 dark:bg-slate-800/80 rounded-xl p-4 border-2 border-indigo-300 dark:border-indigo-800 shadow-sm text-center">
                <div className="flex items-center justify-center gap-2">
                  <Radio className="h-4 w-4 text-indigo-600" />
                  <p className="text-base font-bold text-slate-900 dark:text-white">Apache Kafka</p>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400">Real-time transaction streaming</p>
                <div className="mt-2 flex justify-center gap-3 text-xs text-slate-600 dark:text-slate-300 font-mono">
                  <span>Produced: {kafkaMetrics?.total_produced || 0}</span>
                  <span>•</span>
                  <span>Lag: {kafkaMetrics?.current_lag || 0}</span>
                  <span>•</span>
                  <span>Topics: 3</span>
                </div>
              </div>

              <ArrowDown className="h-5 w-5 text-indigo-500 animate-bounce" />

              {/* Node 3: Apache Hadoop (HDFS) */}
              <div className="w-full bg-slate-50 dark:bg-slate-800/80 rounded-xl p-4 border-2 border-indigo-400 dark:border-indigo-700 shadow-sm text-center">
                <div className="flex items-center justify-center gap-2">
                  <HardDrive className="h-4 w-4 text-amber-600" />
                  <p className="text-base font-bold text-slate-900 dark:text-white">Apache Hadoop (HDFS)</p>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400">Large-scale transaction storage (Snappy Parquet)</p>
                <div className="mt-2 flex justify-center gap-3 text-xs text-slate-600 dark:text-slate-300 font-mono">
                  <span>Partitions: {hdfsExplorer?.partitions_count || 0}</span>
                  <span>•</span>
                  <span>Stored Tx: {hdfsExplorer?.total_transactions_stored || 0}</span>
                  <span>•</span>
                  <span>Replication: 3x</span>
                </div>
              </div>

              <ArrowDown className="h-5 w-5 text-indigo-500 animate-bounce" />

              {/* Node 4: Apache Hive */}
              <div className="w-full bg-slate-50 dark:bg-slate-800/80 rounded-xl p-4 border-2 border-indigo-500 dark:border-indigo-600 shadow-sm text-center">
                <div className="flex items-center justify-center gap-2">
                  <Code className="h-4 w-4 text-cyan-600" />
                  <p className="text-base font-bold text-slate-900 dark:text-white">Apache Hive</p>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400">SQL-based analysis of transaction data</p>
                <div className="mt-2 flex justify-center gap-3 text-xs text-slate-600 dark:text-slate-300 font-mono">
                  <span>Table: transactions_parquet</span>
                  <span>•</span>
                  <span>Status: Catalog Synced</span>
                </div>
              </div>

              <ArrowDown className="h-5 w-5 text-indigo-500 animate-bounce" />

              {/* Node 5: Machine Learning - Fraud Detection */}
              <div className="w-full bg-emerald-50 dark:bg-emerald-950/40 rounded-xl p-4 border-2 border-emerald-400 dark:border-emerald-700 shadow-sm text-center">
                <div className="flex items-center justify-center gap-2">
                  <Cpu className="h-4 w-4 text-emerald-600" />
                  <p className="text-base font-bold text-slate-900 dark:text-white">Machine Learning — Fraud Detection</p>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400">Identify suspicious transaction patterns (Rules + RF Model)</p>
                <div className="mt-2 flex justify-center gap-3 text-xs text-emerald-700 dark:text-emerald-300 font-mono font-semibold">
                  <span>Model: RandomForest (99.8% Acc)</span>
                  <span>•</span>
                  <span>Features: 6 Tabular</span>
                </div>
              </div>

              <ArrowDown className="h-5 w-5 text-indigo-500 animate-bounce" />

              {/* Node 6: React Dashboard */}
              <div className="w-full bg-emerald-50 dark:bg-emerald-950/40 rounded-xl p-4 border-2 border-emerald-500 dark:border-emerald-600 shadow-sm text-center">
                <div className="flex items-center justify-center gap-2">
                  <Activity className="h-4 w-4 text-emerald-600" />
                  <p className="text-base font-bold text-slate-900 dark:text-white">React Dashboard</p>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400">Display fraud alerts and analytics</p>
                <div className="mt-2 inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-emerald-200 text-emerald-900 text-[10px] font-semibold">
                  <span>Connected via WebSocket /ws/alerts</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: APACHE KAFKA STREAMING */}
      {activeTab === "kafka" && (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
              <p className="text-xs text-slate-500 font-medium">Cluster Bootstrap</p>
              <p className="text-base font-bold text-slate-900 dark:text-white mt-1 font-mono">
                {kafkaMetrics?.bootstrap_servers || "localhost:9092"}
              </p>
              <span className="text-[10px] text-emerald-600 font-semibold">ONLINE • 3 Brokers Active</span>
            </div>
            <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
              <p className="text-xs text-slate-500 font-medium">Total Produced</p>
              <p className="text-2xl font-bold text-slate-900 dark:text-white mt-1 tabular-nums">
                {kafkaMetrics?.total_produced || 0}
              </p>
              <span className="text-[10px] text-slate-500">Live streaming transactions</span>
            </div>
            <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
              <p className="text-xs text-slate-500 font-medium">Active Consumer Lag</p>
              <p className="text-2xl font-bold text-indigo-600 dark:text-indigo-400 mt-1 tabular-nums">
                {kafkaMetrics?.current_lag || 0} msgs
              </p>
              <span className="text-[10px] text-slate-500">Staging buffer before HDFS sink</span>
            </div>
            <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
              <p className="text-xs text-slate-500 font-medium">Fraud Alerts Emitted</p>
              <p className="text-2xl font-bold text-red-600 mt-1 tabular-nums">
                {kafkaMetrics?.total_alerts_emitted || 0}
              </p>
              <span className="text-[10px] text-red-500">High severity streamed</span>
            </div>
          </div>

          {/* Topics Table */}
          <div className="bg-white dark:bg-slate-900 rounded-xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm">
            <h3 className="font-semibold text-sm text-slate-900 dark:text-white mb-3">
              Kafka Streaming Topics
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                    <th className="pb-2 font-medium">Topic Name</th>
                    <th className="pb-2 font-medium">Partitions</th>
                    <th className="pb-2 font-medium">Replication</th>
                    <th className="pb-2 font-medium">Total Messages</th>
                    <th className="pb-2 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {kafkaMetrics?.topics?.map((top) => (
                    <tr key={top.name} className="font-mono">
                      <td className="py-2.5 font-semibold text-slate-800 dark:text-slate-200">{top.name}</td>
                      <td className="py-2.5">{top.partitions}</td>
                      <td className="py-2.5">{top.replication_factor}x</td>
                      <td className="py-2.5 font-bold">{top.total_messages}</td>
                      <td className="py-2.5">
                        <span className="px-2 py-0.5 rounded-full text-[10px] bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-400 font-semibold">
                          ACTIVE
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Live Stream Inspector */}
          <div className="bg-white dark:bg-slate-900 rounded-xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm">
            <div className="flex justify-between items-center mb-3">
              <h3 className="font-semibold text-sm text-slate-900 dark:text-white">
                Live Kafka Stream Buffer
              </h3>
              <span className="text-xs text-slate-400 font-mono">
                Buffer size: {kafkaMetrics?.recent_events?.length || 0}
              </span>
            </div>
            <div className="space-y-2 max-h-72 overflow-y-auto">
              {kafkaMetrics?.recent_events?.map((ev, i) => (
                <div key={i} className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800 text-xs font-mono border border-slate-100 dark:border-slate-700">
                  <div className="flex items-center gap-3">
                    <span className="px-1.5 py-0.5 rounded bg-indigo-100 text-indigo-700 dark:bg-indigo-900 dark:text-indigo-300 font-bold">
                      {ev.topic}
                    </span>
                    <span className="text-slate-500">P:{ev.partition} Off:{ev.offset}</span>
                    <span className="font-semibold text-slate-800 dark:text-slate-200">
                      Rs {ev.value?.amount || 0} to {ev.value?.payee || "Payee"}
                    </span>
                  </div>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                    ev.value?.status === 'BLOCKED' ? 'bg-red-500 text-white' : 'bg-emerald-500 text-white'
                  }`}>
                    {ev.value?.status || 'STREAMING'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: HADOOP HDFS LAKE */}
      {activeTab === "hdfs" && (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
              <p className="text-xs text-slate-500 font-medium">HDFS NameNode</p>
              <p className="text-base font-bold text-slate-900 dark:text-white mt-1 font-mono">
                {hdfsExplorer?.namenode || "hdfs://namenode:9000"}
              </p>
              <span className="text-[10px] text-emerald-600 font-semibold">HEALTHY • 3 DataNodes</span>
            </div>
            <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
              <p className="text-xs text-slate-500 font-medium">Transactions Stored</p>
              <p className="text-2xl font-bold text-slate-900 dark:text-white mt-1 tabular-nums">
                {hdfsExplorer?.total_transactions_stored || 0}
              </p>
              <span className="text-[10px] text-slate-500">Columnar Parquet Records</span>
            </div>
            <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
              <p className="text-xs text-slate-500 font-medium">Storage Replicated (3x)</p>
              <p className="text-2xl font-bold text-amber-600 dark:text-amber-400 mt-1 tabular-nums">
                {hdfsExplorer?.used_storage_mb || 0} MB
              </p>
              <span className="text-[10px] text-slate-500">Raw size: {hdfsExplorer?.raw_storage_kb || 0} KB</span>
            </div>
            <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
              <p className="text-xs text-slate-500 font-medium">Active HDFS Blocks</p>
              <p className="text-2xl font-bold text-indigo-600 dark:text-indigo-400 mt-1 tabular-nums">
                {hdfsExplorer?.total_blocks || 0}
              </p>
              <span className="text-[10px] text-slate-500">128 MB Block Size</span>
            </div>
          </div>

          {/* Partitions List */}
          <div className="bg-white dark:bg-slate-900 rounded-xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm">
            <h3 className="font-semibold text-sm text-slate-900 dark:text-white mb-3">
              HDFS Partition Directory Tree (`/user/smartpay/transactions/`)
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                    <th className="pb-2 font-medium">Partition (Date)</th>
                    <th className="pb-2 font-medium">HDFS Path</th>
                    <th className="pb-2 font-medium">File Count</th>
                    <th className="pb-2 font-medium">Records</th>
                    <th className="pb-2 font-medium">Size (KB)</th>
                    <th className="pb-2 font-medium">Format</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-mono">
                  {hdfsExplorer?.partitions?.map((p) => (
                    <tr key={p.partition}>
                      <td className="py-2.5 font-bold text-indigo-600 dark:text-indigo-400">{p.partition}</td>
                      <td className="py-2.5 text-slate-600 dark:text-slate-400">{p.hdfs_path}</td>
                      <td className="py-2.5">{p.file_count}</td>
                      <td className="py-2.5 font-bold">{p.records_count}</td>
                      <td className="py-2.5">{p.size_kb} KB</td>
                      <td className="py-2.5">
                        <span className="px-2 py-0.5 rounded text-[10px] bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold">
                          PARQUET (Snappy)
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: APACHE HIVE SQL WORKBENCH */}
      {activeTab === "hive" && (
        <div className="space-y-6">
          {/* SQL Editor */}
          <div className="bg-white dark:bg-slate-900 rounded-xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm">
            <div className="flex justify-between items-center mb-2">
              <h3 className="font-semibold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                <Code className="h-4 w-4 text-indigo-600" />
                Apache HiveQL Query Workbench
              </h3>
              <span className="text-xs text-slate-400 font-mono">Table: transactions_parquet</span>
            </div>

            <textarea
              rows={4}
              value={hiveQuery}
              onChange={(e) => setHiveQuery(e.target.value)}
              className="w-full p-3 font-mono text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-900 text-emerald-400 focus:ring-2 focus:ring-indigo-500 outline-none"
            />

            <div className="mt-3 flex flex-wrap justify-between items-center gap-2">
              <div className="flex flex-wrap gap-2 text-xs">
                <span className="text-slate-400 self-center">Preset HiveQL:</span>
                <button
                  type="button"
                  onClick={() => {
                    const q = "SELECT method, COUNT(*) as tx_count, ROUND(SUM(amount), 2) as volume, ROUND(AVG(risk_score), 3) as avg_risk FROM transactions_parquet GROUP BY method ORDER BY volume DESC;";
                    setHiveQuery(q);
                    handleRunHiveQuery(q);
                  }}
                  className="px-2 py-1 rounded bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300 font-mono"
                >
                  Method Breakdown
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const q = "SELECT payee, COUNT(*) as tx_count, ROUND(SUM(amount), 2) as total_volume, ROUND(AVG(risk_score), 3) as avg_risk FROM transactions_parquet GROUP BY payee ORDER BY total_volume DESC LIMIT 5;";
                    setHiveQuery(q);
                    handleRunHiveQuery(q);
                  }}
                  className="px-2 py-1 rounded bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300 font-mono"
                >
                  Top Payees
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const q = "SELECT status, COUNT(*) as count, ROUND(AVG(risk_score), 3) as avg_risk, ROUND(SUM(amount), 2) as amount FROM transactions_parquet GROUP BY status;";
                    setHiveQuery(q);
                    handleRunHiveQuery(q);
                  }}
                  className="px-2 py-1 rounded bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300 font-mono"
                >
                  Risk Distribution
                </button>
              </div>

              <button
                onClick={() => handleRunHiveQuery()}
                disabled={executingQuery}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-sm disabled:opacity-50"
              >
                <Play className="h-3.5 w-3.5 fill-current" />
                {executingQuery ? "Executing HiveQL..." : "Execute HiveQL"}
              </button>
            </div>
          </div>

          {/* Query Results */}
          {queryError && (
            <div className="p-4 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-red-700 dark:text-red-300 text-xs font-mono">
              <strong>Hive Error:</strong> {queryError}
            </div>
          )}

          {queryResult && (
            <div className="bg-white dark:bg-slate-900 rounded-xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm">
              <div className="flex justify-between items-center mb-3">
                <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                  Query executed in {queryResult.elapsed_ms} ms ({queryResult.row_count} rows returned)
                </span>
              </div>
              <div className="overflow-x-auto max-h-80">
                <table className="w-full text-left text-xs font-mono">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                      {queryResult.columns.map((col) => (
                        <th key={col} className="pb-2 font-medium">{col}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {queryResult.rows.map((row, idx) => (
                      <tr key={idx} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                        {queryResult.columns.map((col) => (
                          <td key={col} className="py-2 text-slate-800 dark:text-slate-200">{String(row[col])}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Pre-Computed Hive Analytical Aggregations */}
          {hiveAnalytics?.method_breakdown && (
            <div className="grid gap-6 md:grid-cols-2">
              <div className="bg-white dark:bg-slate-900 rounded-xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm">
                <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">
                  Hive Aggregation: Method Fraud Velocity
                </h4>
                <div className="space-y-3">
                  {hiveAnalytics.method_breakdown.map((m) => (
                    <div key={m.method} className="flex justify-between items-center p-3 rounded-lg bg-slate-50 dark:bg-slate-800 text-xs">
                      <div>
                        <span className="font-bold text-slate-900 dark:text-white">{m.method}</span>
                        <p className="text-[10px] text-slate-500">
                          {m.total_tx} txs • Rs {Number(m.total_volume).toLocaleString()} volume
                        </p>
                      </div>
                      <div className="text-right">
                        <span className="font-bold text-red-600">{m.blocked_tx} blocked</span>
                        <p className="text-[10px] text-slate-400">Avg Risk: {m.avg_risk}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white dark:bg-slate-900 rounded-xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm">
                <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">
                  Hive Aggregation: Risk Tier Breakdown
                </h4>
                <div className="space-y-3">
                  {hiveAnalytics.risk_distribution.map((r) => (
                    <div key={r.status} className="flex justify-between items-center p-3 rounded-lg bg-slate-50 dark:bg-slate-800 text-xs">
                      <div>
                        <span className={`px-2 py-0.5 rounded font-bold text-[10px] ${
                          r.status === 'BLOCKED' ? 'bg-red-500 text-white' : r.status === 'REVIEW' ? 'bg-amber-500 text-white' : 'bg-emerald-500 text-white'
                        }`}>
                          {r.status}
                        </span>
                        <p className="text-[10px] text-slate-500 mt-1">
                          {r.count} payments • Rs {Number(r.total_amount).toLocaleString()}
                        </p>
                      </div>
                      <div className="text-right">
                        <span className="font-bold text-slate-800 dark:text-slate-200">Avg: {r.avg_score}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
