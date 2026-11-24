import React, { useState, useEffect } from "react";
import { BrowserRouter, Routes, Route, Navigate, Link } from "react-router-dom";
import Login from "./pages/Login";
import Pay from "./pages/Pay";
import Dashboard from "./pages/Dashboard";
import SplashScreen from "./components/SplashScreen";

// Rich analyst console components for Section 4 high-fidelity design
import Sidebar from "./components/Sidebar";
import Header from "./components/Header";
import LiveDashboard from "./pages/LiveDashboard";
import ReviewQueueScreen from "./pages/ReviewQueueScreen";
import SettingsScreen from "./pages/SettingsScreen";
import BigDataScreen from "./pages/BigDataScreen";
import ModelHealthScreen from "./pages/ModelHealthScreen";
import LiveTransactionsGraph from "./components/LiveTransactionsGraph";
import { ThemeProvider } from "./context/ThemeContext";
import { AlertWebSocket } from "./api";

const Guard = ({ roles, children }) => {
  const token = localStorage.getItem("spd_token") || localStorage.getItem("smartpay_token");
  const role = localStorage.getItem("spd_role") || "customer";
  if (!token) return <Navigate to="/login" replace />;
  // If role is analyst or admin, allow accessing test/demo customer payment forms
  const effectiveRoles = (role === "admin" || role === "analyst") ? [...roles, "customer", "analyst", "admin"] : roles;
  return effectiveRoles.includes(role) ? children : <Navigate to={role === "customer" ? "/pay" : "/dashboard"} replace />;
};

// Rich Interactive Analyst Console (Section 4 Wireframes + Big Data Pipeline)
function AnalystConsole({ initialTab = "dashboard" }) {
  const [activeTab, setActiveTab] = useState(initialTab);
  const [darkMode, setDarkMode] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [wsConnected, setWsConnected] = useState(false);
  const [latestWsTx, setLatestWsTx] = useState(null);
  const [selectedCaseId, setSelectedCaseId] = useState(null);

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [darkMode]);

  useEffect(() => {
    const wsClient = new AlertWebSocket(
      (message) => {
        if (message.type === "NEW_TRANSACTION" || message.transaction) {
          setLatestWsTx(message.transaction || message);
        }
      },
      (status) => setWsConnected(status)
    );
    wsClient.connect();
    return () => wsClient.close();
  }, []);

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-slate-100 dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-sans">
      <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        darkMode={darkMode}
        onToggleDarkMode={() => setDarkMode(!darkMode)}
      />
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <Header
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          wsConnected={wsConnected}
          onSimulateTx={() => {}}
        />
        <main className="flex-1 overflow-y-auto bg-slate-50 dark:bg-slate-950 transition-colors">
          {activeTab === "dashboard" && (
            <LiveDashboard
              onSelectCase={(tx) => {
                setSelectedCaseId(tx.id);
                setActiveTab("queue");
              }}
              newWebSocketTx={latestWsTx}
            />
          )}
          {activeTab === "bigdata" && <BigDataScreen />}
          {activeTab === "transactions" && (
            <div className="p-6 max-w-7xl mx-auto">
              <LiveTransactionsGraph />
            </div>
          )}
          {activeTab === "queue" && (
            <ReviewQueueScreen
              initialCaseId={selectedCaseId}
              onCaseUpdated={() => {}}
            />
          )}
          {activeTab === "customer-pay" && <Pay />}
          {activeTab === "analytics" && <ModelHealthScreen />}
          {activeTab === "settings" && <SettingsScreen />}
        </main>
      </div>
    </div>
  );
}

export default function App() {
  const [showSplash, setShowSplash] = useState(true);

  return (
    <ThemeProvider>
      {showSplash && <SplashScreen onComplete={() => setShowSplash(false)} />}

      <BrowserRouter>
        {/* Floating Boot Sequence Trigger for Demo & Presentations */}
        <button
          onClick={() => setShowSplash(true)}
          title="Replay System Boot Sequence"
          className="fixed bottom-4 right-4 z-40 flex items-center gap-2 px-3 py-1.5 rounded-full bg-nude-800 text-nude-100 border border-nude-600/40 text-xs font-mono shadow-xl hover:border-nude-400 hover:text-white hover:bg-nude-900 transition-all backdrop-blur-md group"
        >
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500"></span>
          </span>
          <span className="group-hover:tracking-wider transition-all">Replay Splash</span>
        </button>

        <Routes>
          <Route path="/login" element={<Login />} />
          <Route
            path="/pay"
            element={
              <Guard roles={["customer"]}>
                <Pay />
              </Guard>
            }
          />
          {/* Standard Blueprint Section 9 Dashboard */}
          <Route
            path="/dashboard"
            element={
              <Guard roles={["analyst", "admin"]}>
                <Dashboard />
              </Guard>
            }
          />
          {/* Full High-Fidelity Analyst Console from Section 4 */}
          <Route
            path="/console"
            element={
              <Guard roles={["analyst", "admin"]}>
                <AnalystConsole />
              </Guard>
            }
          />
          {/* Big Data Architecture Pipeline Route */}
          <Route
            path="/bigdata"
            element={
              <Guard roles={["analyst", "admin"]}>
                <AnalystConsole initialTab="bigdata" />
              </Guard>
            }
          />
          {/* Live History & Graph Detection Direct Routes */}
          <Route
            path="/history"
            element={
              <Guard roles={["analyst", "admin"]}>
                <AnalystConsole initialTab="transactions" />
              </Guard>
            }
          />
          <Route
            path="/graph"
            element={
              <Guard roles={["analyst", "admin"]}>
                <AnalystConsole initialTab="transactions" />
              </Guard>
            }
          />
          {/* Model Health Standout Routes */}
          <Route
            path="/model-health"
            element={
              <Guard roles={["analyst", "admin"]}>
                <AnalystConsole initialTab="analytics" />
              </Guard>
            }
          />
          <Route
            path="/analytics"
            element={
              <Guard roles={["analyst", "admin"]}>
                <AnalystConsole initialTab="analytics" />
              </Guard>
            }
          />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  );
}
