const express = require("express");
const cors = require("cors");
require("dotenv").config();
const pool = require("./db");

const authRoutes = require("./routes/auth");
const transactionRoutes = require("./routes/transactions");
const budgetRoutes = require("./routes/budgets");
const goalRoutes = require("./routes/goals");

const app = express();
app.use(cors());
app.use(express.json());

// Test route for browser root
app.get("/", (req, res) => {
  res.send("FinTrack Backend is running!");
});

// Database health check
app.get("/api/health", async (req, res) => {
  try {
    await pool.query("SELECT 1");
    res.json({ status: "OK", message: "FinTrack Backend & MySQL Connected!" });
  } catch (err) {
    res.status(500).json({ status: "Error", message: err.message });
  }
});

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/transactions", transactionRoutes);
app.use("/api/budgets", budgetRoutes);
app.use("/api/goals", goalRoutes);

const PORT = process.env.PORT || 5001;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});