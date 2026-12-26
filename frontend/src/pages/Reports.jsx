import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from "recharts";
import { Download, TrendingUp, TrendingDown, Percent, Receipt } from "lucide-react";

export default function Reports({ transactions, budgets, goals }) {
  const totalIncome = transactions
    .filter((t) => t.type === "income")
    .reduce((sum, t) => sum + Number(t.amount), 0);

  const totalExpense = transactions
    .filter((t) => t.type === "expense")
    .reduce((sum, t) => sum + Number(t.amount), 0);

  const savingsRate =
    totalIncome > 0 ? Math.round(((totalIncome - totalExpense) / totalIncome) * 100) : 0;

  // Convert UTC ISO string back to local date (fixes IST -5:30 shift)
  const formatCSVDate = (rawDate) => {
    if (!rawDate) return "";
    const parsed = new Date(rawDate);
    if (!isNaN(parsed.getTime())) {
      const yyyy = parsed.getFullYear();
      const mm = String(parsed.getMonth() + 1).padStart(2, "0");
      const dd = String(parsed.getDate()).padStart(2, "0");
      return `${yyyy}-${mm}-${dd}`;
    }
    return String(rawDate).slice(0, 10);
  };

  // Group by YYYY-MM for Monthly Income vs Expense chart
  const monthlyMap = {};
  transactions.forEach((t) => {
    const formatted = formatCSVDate(t.transaction_date);
    const month = formatted ? formatted.slice(0, 7) : "Unknown";
    if (!monthlyMap[month]) {
      monthlyMap[month] = { month, Income: 0, Expense: 0 };
    }
    if (t.type === "income") {
      monthlyMap[month].Income += Number(t.amount);
    } else {
      monthlyMap[month].Expense += Number(t.amount);
    }
  });

  const monthlyData = Object.values(monthlyMap).sort((a, b) =>
    a.month.localeCompare(b.month)
  );

  // Category breakdown for Expenses
  const categoryMap = {};
  transactions
    .filter((t) => t.type === "expense")
    .forEach((t) => {
      if (!categoryMap[t.category]) {
        categoryMap[t.category] = { category: t.category, total: 0, count: 0 };
      }
      categoryMap[t.category].total += Number(t.amount);
      categoryMap[t.category].count += 1;
    });

  const categoryBreakdown = Object.values(categoryMap)
    .map((item) => ({
      ...item,
      share: totalExpense > 0 ? Math.round((item.total / totalExpense) * 100) : 0,
    }))
    .sort((a, b) => b.total - a.total);

  // Export CSV using a UTF-8 Blob
  const handleExportCSV = () => {
    const headers = ["Date", "Title", "Type", "Category", "Amount (INR)", "Note"];
    const rows = transactions.map((t) => [
      `"\t${formatCSVDate(t.transaction_date)}"`,
      `"${String(t.title || "").replace(/"/g, '""')}"`,
      t.type || "",
      t.category || "",
      Number(t.amount || 0),
      `"${String(t.note || "").replace(/"/g, '""')}"`,
    ]);

    const csvString = [headers.join(","), ...rows.map((r) => r.join(","))].join("\r\n");
    const blob = new Blob([csvString], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `FinTrack_Report_${new Date().toLocaleDateString("en-CA")}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div>
      <div className="section-header">
        <div>
          <h2>Financial Reports & Analytics</h2>
          <p className="muted-text">Monthly trends, category breakdown, and CSV export.</p>
        </div>
        <button className="btn-export" onClick={handleExportCSV} disabled={transactions.length === 0}>
          <Download size={16} /> Export CSV
        </button>
      </div>

      <div className="stats-grid">
        <div className="card stat-card glow-green">
          <div className="stat-top">
            <span className="stat-label">Total Income</span>
            <TrendingUp size={18} className="text-green" />
          </div>
          <div className="stat-value text-green">₹{totalIncome.toLocaleString("en-IN")}</div>
        </div>

        <div className="card stat-card glow-red">
          <div className="stat-top">
            <span className="stat-label">Total Expenses</span>
            <TrendingDown size={18} className="text-red" />
          </div>
          <div className="stat-value text-red">₹{totalExpense.toLocaleString("en-IN")}</div>
        </div>

        <div className="card stat-card glow-blue">
          <div className="stat-top">
            <span className="stat-label">Savings Rate</span>
            <Percent size={18} className="text-blue" />
          </div>
          <div className="stat-value text-blue">{savingsRate}%</div>
        </div>

        <div className="card stat-card glow-purple">
          <div className="stat-top">
            <span className="stat-label">Total Records</span>
            <Receipt size={18} style={{ color: "#a855f7" }} />
          </div>
          <div className="stat-value" style={{ color: "#c084fc" }}>
            {transactions.length}
          </div>
          <p className="muted-text" style={{ fontSize: "0.78rem", marginTop: 4 }}>
            {budgets.length} budgets • {goals.length} goals
          </p>
        </div>
      </div>

      <div className="card" style={{ marginBottom: 22 }}>
        <h3 style={{ marginBottom: 16 }}>Monthly Income vs. Expense</h3>
        {monthlyData.length === 0 ? (
          <p className="muted-text" style={{ padding: "28px 0" }}>
            Add transactions to generate your monthly comparison chart.
          </p>
        ) : (
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={monthlyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e2736" />
              <XAxis dataKey="month" stroke="#94a3b8" />
              <YAxis stroke="#94a3b8" />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#111622",
                  border: "1px solid #2a3447",
                  borderRadius: 10,
                  color: "#f8fafc",
                }}
              />
              <Legend />
              <Bar dataKey="Income" fill="#10b981" radius={[6, 6, 0, 0]} />
              <Bar dataKey="Expense" fill="#ef4444" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>

      <div className="card">
        <h3>Category-Wise Spending Breakdown</h3>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Category</th>
                <th>Entries</th>
                <th>Total Spent</th>
                <th>Share of Expenses</th>
              </tr>
            </thead>
            <tbody>
              {categoryBreakdown.map((item) => (
                <tr key={item.category}>
                  <td>
                    <span className="badge badge-neutral">{item.category}</span>
                  </td>
                  <td>{item.count}</td>
                  <td className="text-red" style={{ fontWeight: 600 }}>
                    ₹{item.total.toLocaleString("en-IN")}
                  </td>
                  <td style={{ minWidth: 180 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <div className="progress-track" style={{ margin: 0, flex: 1 }}>
                        <div
                          className="progress-fill"
                          style={{ width: `${item.share}%` }}
                        />
                      </div>
                      <span style={{ fontSize: "0.84rem", width: 36 }}>{item.share}%</span>
                    </div>
                  </td>
                </tr>
              ))}
              {categoryBreakdown.length === 0 && (
                <tr>
                  <td colSpan="4" className="muted-text">
                    No expense data recorded yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}