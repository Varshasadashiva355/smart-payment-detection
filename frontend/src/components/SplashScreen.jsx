import React, { useState, useEffect } from "react";
import { ShieldCheck, Cpu, Radio, HardDrive, Database, Zap, ArrowRight } from "lucide-react";
import { useTheme } from "../context/ThemeContext";

export default function SplashScreen({ onComplete }) {
  const { isNude } = useTheme();
  const [progress, setProgress] = useState(0);
  const [currentStep, setCurrentStep] = useState(0);

  const steps = [
    { title: "Initializing Neural Engine & Security Kernel", icon: Cpu, detail: "Loading RandomForest weights (PR-AUC 0.9999)..." },
    { title: "Connecting Apache Kafka Event Bus", icon: Radio, detail: "Subscribing to topics: payment-transactions, fraud-alerts..." },
    { title: "Mounting Apache Hadoop HDFS Lakehouse", icon: HardDrive, detail: "Verifying 3x replicated Parquet partitions (128 MB blocks)..." },
    { title: "Synchronizing Apache Hive SQL Engine", icon: Database, detail: "Binding external table 'transactions_parquet' catalog..." },
    { title: "SmartPay Guard AI Active", icon: ShieldCheck, detail: "Sub-300ms real-time payment defense operational." }
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(timer);
          setTimeout(() => {
            if (onComplete) onComplete();
          }, 400);
          return 100;
        }
        const next = prev + 2;
        if (next >= 85) setCurrentStep(4);
        else if (next >= 65) setCurrentStep(3);
        else if (next >= 40) setCurrentStep(2);
        else if (next >= 20) setCurrentStep(1);
        else setCurrentStep(0);
        return next;
      });
    }, 35);

    return () => clearInterval(timer);
  }, [onComplete]);

  const StepIcon = steps[currentStep]?.icon || ShieldCheck;

  return (
    <div className={`fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden select-none transition-colors duration-200 ${
      isNude ? "bg-[#FAF7F2] text-nude-950 nude-grid" : "bg-slate-950 text-white cyber-grid"
    }`}>
      {/* Background ambient radial glow */}
      <div className={`absolute w-[600px] h-[600px] rounded-full blur-[140px] pointer-events-none animate-pulse-glow ${
        isNude ? "bg-amber-400/10" : "bg-indigo-600/15"
      }`} />
      <div className={`absolute w-[450px] h-[450px] rounded-full blur-[120px] pointer-events-none translate-x-32 -translate-y-20 ${
        isNude ? "bg-nude-400/10" : "bg-emerald-500/10"
      }`} />

      {/* Cyber / Nude radar scan ring */}
      <div className="relative mb-8">
        <div className={`w-32 h-32 rounded-full flex items-center justify-center relative border ${
          isNude ? "border-nude-300" : "border-indigo-500/30"
        }`}>
          {/* Rotating radar ray */}
          <div className={`absolute inset-0 rounded-full border-t-2 animate-radar ${
            isNude ? "border-amber-700" : "border-indigo-400"
          }`} />
          <div className={`absolute inset-2 rounded-full border ${isNude ? "border-amber-500/20" : "border-emerald-500/20"}`} />
          <div className={`absolute inset-4 rounded-full border ${isNude ? "border-nude-300/50" : "border-slate-700/50"}`} />
          
          {/* Center shield */}
          <div className={`w-16 h-16 rounded-2xl flex items-center justify-center shadow-xl ${
            isNude 
              ? "bg-nude-800 text-white shadow-nude-800/30" 
              : "bg-gradient-to-tr from-indigo-600 to-indigo-500 text-white shadow-indigo-500/30 glow-indigo"
          }`}>
            <StepIcon className="w-8 h-8 text-white transition-all transform duration-300 scale-105" />
          </div>
        </div>

        {/* Live status badge */}
        <div className={`absolute -bottom-2 left-1/2 -translate-x-1/2 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-semibold tracking-wider uppercase shadow-md border ${
          isNude ? "bg-white border-nude-300 text-nude-800" : "bg-slate-900 border-indigo-500/40 text-indigo-300"
        }`}>
          v2.0 PRO
        </div>
      </div>

      {/* Brand Title */}
      <div className="text-center space-y-2 mb-8">
        <h1 className={`text-3xl sm:text-4xl font-extrabold tracking-tight ${
          isNude 
            ? "text-nude-950 font-serif" 
            : "bg-gradient-to-r from-white via-indigo-100 to-slate-400 bg-clip-text text-transparent"
        }`}>
          SmartPay Guard
        </h1>
        <p className={`text-xs sm:text-sm font-mono tracking-widest uppercase ${
          isNude ? "text-amber-800 font-semibold" : "text-indigo-300/80"
        }`}>
          AI & Big Data Fraud Detection Fabric
        </p>
      </div>

      {/* Dynamic Progress & Steps Box */}
      <div className="w-full max-w-md px-6 space-y-4">
        {/* Progress Bar */}
        <div className="space-y-1.5">
          <div className={`flex justify-between text-xs font-mono ${isNude ? "text-nude-700" : "text-slate-400"}`}>
            <span className={`flex items-center gap-1.5 font-semibold ${isNude ? "text-nude-900" : "text-indigo-300"}`}>
              <Zap className={`w-3.5 h-3.5 animate-pulse ${isNude ? "text-amber-700" : "text-indigo-400"}`} />
              {steps[currentStep]?.title}
            </span>
            <span className={`font-bold tabular-nums ${isNude ? "text-emerald-700" : "text-emerald-400"}`}>{progress}%</span>
          </div>

          <div className={`w-full h-1.5 rounded-full overflow-hidden border ${
            isNude ? "bg-nude-200 border-nude-300" : "bg-slate-900 border-slate-800"
          }`}>
            <div 
              className={`h-full transition-all duration-75 rounded-full ${
                isNude 
                  ? "bg-gradient-to-r from-amber-700 via-nude-600 to-emerald-600" 
                  : "bg-gradient-to-r from-indigo-500 via-cyan-400 to-emerald-400 shadow-sm shadow-indigo-500/50"
              }`}
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Sub-detail log */}
        <div className="h-6 flex items-center justify-center">
          <p className={`text-[11px] font-mono text-center truncate ${isNude ? "text-nude-600" : "text-slate-500"}`}>
            {steps[currentStep]?.detail}
          </p>
        </div>

        {/* Big Data Stack Badges */}
        <div className="pt-2 flex justify-center items-center gap-2 flex-wrap">
          {["Kafka 3.6", "Hadoop HDFS", "Hive 3.1", "RandomForest ML", "WebSocket"].map((tech) => (
            <span 
              key={tech} 
              className={`px-2 py-0.5 rounded text-[10px] font-mono border ${
                isNude ? "bg-white border-nude-200 text-nude-700" : "bg-slate-900/90 border-slate-800 text-slate-400"
              }`}
            >
              {tech}
            </span>
          ))}
        </div>

        {/* Skip button */}
        <div className="pt-4 flex justify-center">
          <button
            onClick={() => onComplete && onComplete()}
            className={`group flex items-center gap-1.5 px-3 py-1 rounded-full text-xs border transition-all ${
              isNude 
                ? "text-nude-600 hover:text-nude-950 hover:bg-white border-nude-200 shadow-sm" 
                : "text-slate-500 hover:text-indigo-300 hover:bg-slate-900/60 border-transparent hover:border-slate-800"
            }`}
          >
            <span>Skip to Console</span>
            <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
