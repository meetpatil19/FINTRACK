import React, { useMemo, useState } from "react";
import { Sparkles, ChevronRight, TrendingUp, Target, AlertTriangle } from "lucide-react";

export default function AIInsightsCard({ transactions = [], goals = [] }) {
  const [index, setIndex] = useState(0);

  const insights = useMemo(() => {
    const list = [];
    const now = new Date();
    const oneWeekAgo = new Date(now);
    oneWeekAgo.setDate(now.getDate() - 7);
    const twoWeeksAgo = new Date(now);
    twoWeeksAgo.setDate(now.getDate() - 14);

    const thisWeekByCat = {};
    const lastWeekByCat = {};
    let totalIncome = 0;
    let totalExpense = 0;

    transactions.forEach((tx) => {
      const amt = Number(tx.amount) || 0;
      const d = tx.transaction_date ? new Date(tx.transaction_date) : null;

      if (tx.type === "income") {
        totalIncome += amt;
      } else {
        totalExpense += amt;
        if (d && d >= oneWeekAgo && d <= now) {
          thisWeekByCat[tx.category] = (thisWeekByCat[tx.category] || 0) + amt;
        } else if (d && d >= twoWeeksAgo && d < oneWeekAgo) {
          lastWeekByCat[tx.category] = (lastWeekByCat[tx.category] || 0) + amt;
        }
      }
    });

    // 1. Biggest week-over-week jump
    let topJumpCat = null;
    let topJumpPct = 0;
    Object.keys(thisWeekByCat).forEach((cat) => {
      const curr = thisWeekByCat[cat];
      const prev = lastWeekByCat[cat] || 0;
      if (prev > 0) {
        const pct = Math.round(((curr - prev) / prev) * 100);
        if (pct > topJumpPct) {
          topJumpPct = pct;
          topJumpCat = cat;
        }
      }
    });

    if (topJumpCat && topJumpPct >= 10) {
      list.push({
        icon: AlertTriangle,
        tone: "warning",
        title: "Spending Spike Detected",
        text: `You spent ${topJumpPct}% more on ${topJumpCat} this week compared to last week.`,
      });
    }

    // 2. Savings rate & goal projection
    const netSavings = totalIncome - totalExpense;
    const savingsRate = totalIncome > 0 ? Math.round((netSavings / totalIncome) * 100) : 0;

    if (goals.length > 0 && netSavings > 0) {
      const activeGoal = goals.find(
        (g) => Number(g.saved_amount || 0) < Number(g.target_amount || 0)
      );
      if (activeGoal) {
        const saved = Number(activeGoal.saved_amount || 0);
        const target = Number(activeGoal.target_amount || 0);
        const remaining = Math.max(0, target - saved);
        const estMonths = Math.max(1, Math.ceil(remaining / netSavings));
        list.push({
          icon: Target,
          tone: "success",
          title: "Goal Forecast",
          text: `At your current net savings pace (₹${netSavings.toLocaleString("en-IN")}), you'll hit "${activeGoal.title || activeGoal.name}" in about ${estMonths} ${estMonths === 1 ? "month" : "months"}.`,
        });
      }
    }

    // 3. Overall savings rate insight
    if (totalIncome > 0) {
      list.push({
        icon: TrendingUp,
        tone: savingsRate >= 20 ? "success" : "info",
        title: "Savings Health",
        text:
          savingsRate >= 20
            ? `Strong momentum! You are saving ${savingsRate}% of your total recorded income.`
            : savingsRate > 0
            ? `You're saving ${savingsRate}% of your income. Trimming one top category could push you past 20%.`
            : `Expenses currently exceed income. Review your largest category in Budgets to rebalance.`,
      });
    }

    if (list.length === 0) {
      list.push({
        icon: Sparkles,
        tone: "info",
        title: "AI Insights Ready",
        text: "Add a few income and expense transactions to unlock personalized spending forecasts.",
      });
    }

    return list;
  }, [transactions, goals]);

  const current = insights[index % insights.length];
  const Icon = current.icon;

  return (
    <div className="ai-insights-banner">
      <div className="ai-insights-left">
        <div className={`ai-icon-badge ${current.tone}`}>
          <Sparkles size={18} />
        </div>
        <div>
          <div className="ai-label">
            <span>AI INSIGHT</span>
            <span className="ai-dot">•</span>
            <span>{current.title}</span>
          </div>
          <p className="ai-text">
            <Icon size={15} style={{ verticalAlign: "middle", marginRight: 6, opacity: 0.85 }} />
            {current.text}
          </p>
        </div>
      </div>

      {insights.length > 1 && (
        <button
          type="button"
          className="ai-next-btn"
          onClick={() => setIndex((prev) => (prev + 1) % insights.length)}
          title="Next insight"
        >
          <span>{(index % insights.length) + 1}/{insights.length}</span>
          <ChevronRight size={16} />
        </button>
      )}
    </div>
  );
}