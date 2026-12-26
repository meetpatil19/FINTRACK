import { useState } from "react";
import api from "../api";

export default function Goals({ goals, refreshData }) {
  const [form, setForm] = useState({
    title: "",
    target_amount: "",
    saved_amount: "",
    deadline: "",
  });
  const [customAmounts, setCustomAmounts] = useState({});

  const handleAdd = async (e) => {
    e.preventDefault();
    await api.post("/goals", form);
    setForm({ title: "", target_amount: "", saved_amount: "", deadline: "" });
    refreshData();
  };

  const handleAddSavings = async (goal) => {
    const extra = Number(customAmounts[goal.id] || 0);
    if (extra <= 0) return;
    const updated = Number(goal.saved_amount) + extra;
    await api.patch(`/goals/${goal.id}`, { saved_amount: updated });
    setCustomAmounts({ ...customAmounts, [goal.id]: "" });
    refreshData();
  };

  const handleDelete = async (id) => {
    await api.delete(`/goals/${id}`);
    refreshData();
  };

  return (
    <div>
      <div className="card" style={{ marginBottom: 22 }}>
        <h3 style={{ marginBottom: 14 }}>Add Financial Goal</h3>
        <form className="form-grid" onSubmit={handleAdd}>
          <div>
            <label>Goal Title</label>
            <input
              placeholder="e.g. New Laptop"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              required
            />
          </div>
          <div>
            <label>Target (₹)</label>
            <input
              type="number"
              placeholder="60000"
              value={form.target_amount}
              onChange={(e) => setForm({ ...form, target_amount: e.target.value })}
              required
            />
          </div>
          <div>
            <label>Saved So Far (₹)</label>
            <input
              type="number"
              placeholder="5000"
              value={form.saved_amount}
              onChange={(e) => setForm({ ...form, saved_amount: e.target.value })}
            />
          </div>
          <div>
            <label>Deadline</label>
            <input
              type="date"
              value={form.deadline}
              onChange={(e) => setForm({ ...form, deadline: e.target.value })}
            />
          </div>
          <button type="submit" className="btn-primary">Add Goal</button>
        </form>
      </div>

      <div className="goal-grid">
        {goals.map((g) => {
          const saved = Number(g.saved_amount);
          const target = Number(g.target_amount);
          const pct = target > 0 ? Math.min(100, Math.round((saved / target) * 100)) : 0;
          const isComplete = saved >= target && target > 0;

          return (
            <div className={`card goal-card ${isComplete ? "goal-done" : ""}`} key={g.id}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <h3>{g.title}</h3>
                <button className="btn-danger" onClick={() => handleDelete(g.id)}>Delete</button>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 6 }}>
                <p className="muted-text" style={{ fontSize: "0.83rem" }}>
                  {g.deadline
                    ? `Deadline: ${new Date(g.deadline).toLocaleDateString("en-CA")}`
                    : "No deadline set"}
                </p>
                {isComplete && <span className="badge badge-green">Achieved!</span>}
              </div>

              <div className="progress-track">
                <div className="progress-fill" style={{ width: `${pct}%` }} />
              </div>

              <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.88rem", marginBottom: 14 }}>
                <span className="text-blue" style={{ fontWeight: 600 }}>
                  ₹{saved.toLocaleString("en-IN")} saved ({pct}%)
                </span>
                <span>Target: ₹{target.toLocaleString("en-IN")}</span>
              </div>

              <div style={{ display: "flex", gap: 8 }}>
                <input
                  type="number"
                  placeholder="Enter amount (₹)"
                  value={customAmounts[g.id] || ""}
                  onChange={(e) =>
                    setCustomAmounts({ ...customAmounts, [g.id]: e.target.value })
                  }
                />
                <button
                  className="btn-primary"
                  style={{ width: "auto", whiteSpace: "nowrap" }}
                  onClick={() => handleAddSavings(g)}
                >
                  + Add
                </button>
              </div>
            </div>
          );
        })}
        {goals.length === 0 && <p className="muted-text">No financial goals yet.</p>}
      </div>
    </div>
  );
}