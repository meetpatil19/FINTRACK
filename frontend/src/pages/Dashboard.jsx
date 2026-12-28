import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import AIInsightsCard from "../components/AIInsightsCard";

const COLORS = ["#10b981", "#38bdf8", "#f59e0b", "#ef4444", "#a855f7", "#ec4899"];

export default function Dashboard({ transactions, budgets, goals }) {
  const income = transactions
    .filter((t) => t.type === "income")
    .reduce((sum, t) => sum + Number(t.amount), 0);

  const expenses = transactions
    .filter((t) => t.type === "expense")
    .reduce((sum, t) => sum + Number(t.amount), 0);

  const balance = income - expenses;
  const totalSaved = goals.reduce((sum, g) => sum + Number(g.saved_amount), 0);

  const barData = [
    { name: "Income", amount: income },
    { name: "Expenses", amount: expenses },
    { name: "Goal Savings", amount: totalSaved },
  ];

  const categoryMap = {};
  transactions
    .filter((t) => t.type === "expense")
    .forEach((t) => {
      categoryMap[t.category] = (categoryMap[t.category] || 0) + Number(t.amount);
    });

  const pieData = Object.entries(categoryMap).map(([name, value]) => ({ name, value }));

  return (
    <div>
      <AIInsightsCard transactions={transactions} goals={goals} />

      <div className="stats-grid">
        <div className="card">
          <div className="stat-label">Total Balance</div>
          <div className={`stat-value ${balance >= 0 ? "text-green" : "text-red"}`}>
            ₹{balance.toLocaleString("en-IN")}
          </div>
        </div>
        <div className="card">
          <div className="stat-label">Total Income</div>
          <div className="stat-value text-green">₹{income.toLocaleString("en-IN")}</div>
        </div>
        <div className="card">
          <div className="stat-label">Total Expenses</div>
          <div className="stat-value text-red">₹{expenses.toLocaleString("en-IN")}</div>
        </div>
        <div className="card">
          <div className="stat-label">Goal Savings ({budgets.length} Budgets)</div>
          <div className="stat-value text-blue">₹{totalSaved.toLocaleString("en-IN")}</div>
        </div>
      </div>

      <div className="charts-grid">
        <div className="card">
          <h3 style={{ marginBottom: 16 }}>Cash Flow Summary</h3>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={barData}>
              <XAxis dataKey="name" stroke="#94a3b8" />
              <YAxis stroke="#94a3b8" />
              <Tooltip />
              <Bar dataKey="amount" fill="#10b981" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <h3 style={{ marginBottom: 16 }}>Expenses by Category</h3>
          {pieData.length === 0 ? (
            <p style={{ color: "#94a3b8", paddingTop: 40 }}>Add an expense to see the breakdown.</p>
          ) : (
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={85} label>
                  {pieData.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      <div className="card">
        <h3>Recent Transactions</h3>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Title</th>
                <th>Category</th>
                <th>Date</th>
                <th>Amount</th>
              </tr>
            </thead>
            <tbody>
              {transactions.slice(0, 5).map((t) => (
                <tr key={t.id}>
                  <td>{t.title}</td>
                  <td>{t.category}</td>
                  <td>{t.transaction_date ? new Date(t.transaction_date).toLocaleDateString("en-CA") : ""}</td>
                  <td className={t.type === "income" ? "text-green" : "text-red"}>
                    {t.type === "income" ? "+" : "-"}₹{Number(t.amount).toLocaleString("en-IN")}
                  </td>
                </tr>
              ))}
              {transactions.length === 0 && (
                <tr>
                  <td colSpan="4" style={{ color: "#94a3b8" }}>No transactions yet.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}