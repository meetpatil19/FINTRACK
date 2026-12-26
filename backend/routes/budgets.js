const express = require("express");
const pool = require("../db");
const authMiddleware = require("../middleware/auth");

const router = express.Router();

router.get("/", authMiddleware, async (req, res) => {
  try {
    const [budgets] = await pool.query(
      `SELECT b.*,
        COALESCE((
          SELECT SUM(t.amount)
          FROM transactions t
          WHERE t.user_id = b.user_id
            AND t.category = b.category
            AND t.type = 'expense'
        ), 0) AS spent
       FROM budgets b
       WHERE b.user_id = ?
       ORDER BY b.created_at DESC`,
      [req.user.id]
    );
    res.json(budgets);
  } catch (err) {
    res.status(500).json({ message: "Server error: " + err.message });
  }
});

router.post("/", authMiddleware, async (req, res) => {
  try {
    const { name, category, amount, period } = req.body;
    if (!name || !category || !amount || !period) {
      return res.status(400).json({ message: "Please fill all fields." });
    }

    const [result] = await pool.query(
      "INSERT INTO budgets (user_id, name, category, amount, period) VALUES (?, ?, ?, ?, ?)",
      [req.user.id, name, category, amount, period]
    );

    res.status(201).json({
      id: result.insertId,
      user_id: req.user.id,
      name,
      category,
      amount,
      period,
      spent: 0,
    });
  } catch (err) {
    res.status(500).json({ message: "Server error: " + err.message });
  }
});

router.delete("/:id", authMiddleware, async (req, res) => {
  try {
    const [result] = await pool.query(
      "DELETE FROM budgets WHERE id = ? AND user_id = ?",
      [req.params.id, req.user.id]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Budget not found." });
    }
    res.json({ message: "Budget deleted." });
  } catch (err) {
    res.status(500).json({ message: "Server error: " + err.message });
  }
});

module.exports = router;