import { useState, useEffect, useCallback } from "react";
import { LayoutDashboard, ArrowLeftRight, Wallet, Target, BarChart3, Info, LogOut, Sun, Moon } from "lucide-react";
import api from "./api";
import AuthPage from "./pages/AuthPage";
import About from "./pages/About";
import Dashboard from "./pages/Dashboard";
import Transactions from "./pages/Transactions";
import Budgets from "./pages/Budgets";
import Goals from "./pages/Goals";
import Reports from "./pages/Reports";

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good Morning";
  if (hour < 18) return "Good Afternoon";
  return "Good Evening";
}

export default function App() {
  const [user, setUser] = useState(null);
  const [tab, setTab] = useState("dashboard");
  const [transactions, setTransactions] = useState([]);
  const [budgets, setBudgets] = useState([]);
  const [goals, setGoals] = useState([]);
  const [theme, setTheme] = useState(() => localStorage.getItem("fintrack_theme") || "dark");

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("fintrack_theme", theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  };

  useEffect(() => {
    const savedUser = localStorage.getItem("fintrack_user");
    const savedToken = localStorage.getItem("fintrack_token");
    if (savedUser && savedToken) {
      setUser(JSON.parse(savedUser));
    }
  }, []);

  const refreshData = useCallback(async () => {
    try {
      const [tRes, bRes, gRes] = await Promise.all([
        api.get("/transactions"),
        api.get("/budgets"),
        api.get("/goals"),
      ]);
      setTransactions(tRes.data);
      setBudgets(bRes.data);
      setGoals(gRes.data);
    } catch (err) {
      console.error("Failed to fetch data:", err);
    }
  }, []);

  useEffect(() => {
    if (user) {
      refreshData();
    }
  }, [user, refreshData]);

  const handleLogout = () => {
    localStorage.removeItem("fintrack_token");
    localStorage.removeItem("fintrack_user");
    setUser(null);
    setTransactions([]);
    setBudgets([]);
    setGoals([]);
  };

  if (!user) {
    return <AuthPage onLoginSuccess={(u) => setUser(u)} />;
  }

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <div className="brand">FinTrack</div>
        <div className="nav-links">
          <button
            className={`nav-item ${tab === "dashboard" ? "active" : ""}`}
            onClick={() => setTab("dashboard")}
          >
            <LayoutDashboard size={18} /> Dashboard
          </button>
          <button
            className={`nav-item ${tab === "transactions" ? "active" : ""}`}
            onClick={() => setTab("transactions")}
          >
            <ArrowLeftRight size={18} /> Transactions
          </button>
          <button
            className={`nav-item ${tab === "budgets" ? "active" : ""}`}
            onClick={() => setTab("budgets")}
          >
            <Wallet size={18} /> Budgets
          </button>
          <button
            className={`nav-item ${tab === "goals" ? "active" : ""}`}
            onClick={() => setTab("goals")}
          >
            <Target size={18} /> Goals
          </button>
          <button
            className={`nav-item ${tab === "reports" ? "active" : ""}`}
            onClick={() => setTab("reports")}
          >
            <BarChart3 size={18} /> Reports
          </button>
          <button
            className={`nav-item ${tab === "about" ? "active" : ""}`}
            onClick={() => setTab("about")}
          >
            <Info size={18} /> About
          </button>
        </div>
        <button className="nav-item" onClick={handleLogout}>
          <LogOut size={18} /> Logout
        </button>
      </aside>

      <main className="main-content">
        <div className="topbar">
          <div>
            <h1>
              {getGreeting()}, {user.name}
            </h1>
            <p>Here is your live financial overview.</p>
          </div>
          <button className="theme-toggle" onClick={toggleTheme} title="Toggle Dark/Light Mode">
            {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
            <span>{theme === "dark" ? "Light Mode" : "Dark Mode"}</span>
          </button>
        </div>

        <div key={tab} className="page-transition">
          {tab === "dashboard" && (
            <Dashboard transactions={transactions} budgets={budgets} goals={goals} />
          )}
          {tab === "transactions" && (
            <Transactions transactions={transactions} refreshData={refreshData} />
          )}
          {tab === "budgets" && (
            <Budgets budgets={budgets} refreshData={refreshData} />
          )}
          {tab === "goals" && (
            <Goals goals={goals} refreshData={refreshData} />
          )}
          {tab === "reports" && (
            <Reports transactions={transactions} budgets={budgets} goals={goals} />
          )}
          {tab === "about" && <About />}
        </div>
      </main>
    </div>
  );
}