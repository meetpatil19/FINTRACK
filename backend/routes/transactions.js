const express = require("express");
const pool = require("../db");
const authMiddleware = require("../middleware/auth");

const router = express.Router();

router.get("/", authMiddleware, async (req, res) => {
  try {
    const [rows] = await pool.query(
      "SELECT * FROM transactions WHERE user_id = ? ORDER BY transaction_date DESC, id DESC",
      [req.user.id]
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: "Server error: " + err.message });
  }
});

router.post("/", authMiddleware, async (req, res) => {
  try {
    const { type, title, category, amount, transaction_date, note } = req.body;
    if (!type || !title || !category || !amount || !transaction_date) {
      return res.status(400).json({ message: "Please fill all required fields." });
    }

    const [result] = await pool.query(
      `INSERT INTO transactions (user_id, type, title, category, amount, transaction_date, note)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [req.user.id, type, title, category, amount, transaction_date, note || null]
    );

    const [newRow] = await pool.query("SELECT * FROM transactions WHERE id = ?", [result.insertId]);
    res.status(201).json(newRow[0]);
  } catch (err) {
    res.status(500).json({ message: "Server error: " + err.message });
  }
});

router.delete("/:id", authMiddleware, async (req, res) => {
  try {
    const [result] = await pool.query(
      "DELETE FROM transactions WHERE id = ? AND user_id = ?",
      [req.params.id, req.user.id]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Transaction not found." });
    }
    res.json({ message: "Transaction deleted." });
  } catch (err) {
    res.status(500).json({ message: "Server error: " + err.message });
  }
});

module.exports = router;