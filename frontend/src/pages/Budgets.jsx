import { useState } from "react";
import api from "../api";

const CATEGORIES = ["Food", "Travel", "Bills", "Shopping", "Health", "Other"];

export default function Budgets({ budgets, refreshData }) {
  const [form, setForm] = useState({
    name: "",
    category: "Food",
    amount: "",
    period: "Monthly",
  });

  const handleAdd = async (e) => {
    e.preventDefault();
    await api.post("/budgets", form);
    setForm({ ...form, name: "", amount: "" });
    refreshData();
  };

  const handleDelete = async (id) => {
    await api.delete(`/budgets/${id}`);
    refreshData();
  };

  return (
    <div>
      <div className="card" style={{ marginBottom: 20 }}>
        <h3 style={{ marginBottom: 14 }}>Create Budget</h3>
        <form className="form-grid" onSubmit={handleAdd}>
          <div>
            <label>Budget Name</label>
            <input
              placeholder="e.g. Monthly Groceries"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />
          </div>
          <div>
            <label>Category</label>
            <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
              {CATEGORIES.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </div>
          <div>
            <label>Limit (₹)</label>
            <input
              type="number"
              placeholder="5000"
              value={form.amount}
              onChange={(e) => setForm({ ...form, amount: e.target.value })}
              required
            />
          </div>
          <div>
            <label>Period</label>
            <select value={form.period} onChange={(e) => setForm({ ...form, period: e.target.value })}>
              <option value="Weekly">Weekly</option>
              <option value="Monthly">Monthly</option>
              <option value="Yearly">Yearly</option>
            </select>
          </div>
          <button type="submit" className="btn-primary">Create</button>
        </form>
      </div>

      <div className="goal-grid">
        {budgets.map((b) => {
          const spent = Number(b.spent || 0);
          const limit = Number(b.amount);
          const pct = limit > 0 ? Math.min(100, Math.round((spent / limit) * 100)) : 0;
          const isOver = spent > limit;

          return (
            <div className="card" key={b.id}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <h3>{b.name}</h3>
                <button className="btn-danger" onClick={() => handleDelete(b.id)}>Delete</button>
              </div>
              <p style={{ color: "#94a3b8", fontSize: "0.85rem", marginTop: 4 }}>
                {b.category} • {b.period}
              </p>
              <div className="progress-track">
                <div className={`progress-fill ${isOver ? "over" : ""}`} style={{ width: `${pct}%` }} />
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.88rem" }}>
                <span className={isOver ? "text-red" : "text-green"}>
                  Spent: ₹{spent.toLocaleString("en-IN")}
                </span>
                <span>Limit: ₹{limit.toLocaleString("en-IN")}</span>
              </div>
            </div>
          );
        })}
        {budgets.length === 0 && (
          <p style={{ color: "#94a3b8" }}>No budgets created yet.</p>
        )}
      </div>
    </div>
  );
}