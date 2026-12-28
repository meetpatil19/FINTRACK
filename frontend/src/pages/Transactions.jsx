import { useState } from "react";
import api from "../api";
import ReceiptScanner from "../components/ReceiptScanner";

const CATEGORIES = ["Food", "Travel", "Bills", "Shopping", "Health", "Salary", "Freelance", "Other"];

export default function Transactions({ transactions, refreshData }) {
  const [form, setForm] = useState({
    type: "expense",
    title: "",
    category: "Food",
    amount: "",
    transaction_date: new Date().toISOString().slice(0, 10),
    note: "",
  });
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");

  const handleAdd = async (e) => {
    e.preventDefault();
    await api.post("/transactions", form);
    setForm({ ...form, title: "", amount: "", note: "" });
    refreshData();
  };

  const handleDelete = async (id) => {
    await api.delete(`/transactions/${id}`);
    refreshData();
  };

  const filtered = transactions.filter((t) => {
    const matchesSearch =
      t.title.toLowerCase().includes(search.toLowerCase()) ||
      t.category.toLowerCase().includes(search.toLowerCase());
    const matchesType = typeFilter === "all" || t.type === typeFilter;
    return matchesSearch && matchesType;
  });

  return (
    <div>
      <div className="card" style={{ marginBottom: 22 }}>
        <h3 style={{ marginBottom: 14 }}>Add Transaction</h3>
        <ReceiptScanner
          onScanResult={({ amount, date }) => {
            setForm((prev) => ({
              ...prev,
              ...(amount ? { amount } : {}),
              ...(date ? { transaction_date: date } : {}),
            }));
          }}
        />
        <form className="form-grid" onSubmit={handleAdd}>
          <div>
            <label>Type</label>
            <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
              <option value="expense">Expense</option>
              <option value="income">Income</option>
            </select>
          </div>
          <div>
            <label>Title</label>
            <input
              placeholder="e.g. Lunch"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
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
            <label>Amount (₹)</label>
            <input
              type="number"
              placeholder="500"
              value={form.amount}
              onChange={(e) => setForm({ ...form, amount: e.target.value })}
              required
            />
          </div>
          <div>
            <label>Date</label>
            <input
              type="date"
              value={form.transaction_date}
              onChange={(e) => setForm({ ...form, transaction_date: e.target.value })}
              required
            />
          </div>
          <button type="submit" className="btn-primary">Add Transaction</button>
        </form>
      </div>

      <div className="card">
        <div className="filter-bar">
          <h3>All Transactions ({filtered.length})</h3>
          <div className="filter-controls">
            <select
              style={{ width: 140 }}
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
            >
              <option value="all">All Types</option>
              <option value="income">Income Only</option>
              <option value="expense">Expenses Only</option>
            </select>
            <input
              style={{ width: 240 }}
              placeholder="Search title or category..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Title</th>
                <th>Type</th>
                <th>Category</th>
                <th>Date</th>
                <th>Amount</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((t) => (
                <tr key={t.id}>
                  <td style={{ fontWeight: 500 }}>{t.title}</td>
                  <td>
                    <span className={`badge ${t.type === "income" ? "badge-green" : "badge-red"}`}>
                      {t.type}
                    </span>
                  </td>
                  <td>
                    <span className="badge badge-neutral">{t.category}</span>
                  </td>
                  <td className="muted-text">{t.transaction_date ? new Date(t.transaction_date).toLocaleDateString("en-CA") : ""}</td>
                  <td
                    className={t.type === "income" ? "text-green" : "text-red"}
                    style={{ fontWeight: 600 }}
                  >
                    {t.type === "income" ? "+" : "-"}₹{Number(t.amount).toLocaleString("en-IN")}
                  </td>
                  <td>
                    <button className="btn-danger" onClick={() => handleDelete(t.id)}>Delete</button>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan="6" className="muted-text">No matching transactions found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}