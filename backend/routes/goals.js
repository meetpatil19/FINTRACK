const express = require("express");
const pool = require("../db");
const authMiddleware = require("../middleware/auth");

const router = express.Router();

router.get("/", authMiddleware, async (req, res) => {
  try {
    const [rows] = await pool.query(
      "SELECT * FROM goals WHERE user_id = ? ORDER BY created_at DESC",
      [req.user.id]
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: "Server error: " + err.message });
  }
});

router.post("/", authMiddleware, async (req, res) => {
  try {
    const { title, target_amount, saved_amount, deadline } = req.body;
    if (!title || !target_amount) {
      return res.status(400).json({ message: "Title and target amount are required." });
    }

    const [result] = await pool.query(
      "INSERT INTO goals (user_id, title, target_amount, saved_amount, deadline) VALUES (?, ?, ?, ?, ?)",
      [req.user.id, title, target_amount, saved_amount || 0, deadline || null]
    );

    const [newRow] = await pool.query("SELECT * FROM goals WHERE id = ?", [result.insertId]);
    res.status(201).json(newRow[0]);
  } catch (err) {
    res.status(500).json({ message: "Server error: " + err.message });
  }
});

router.patch("/:id", authMiddleware, async (req, res) => {
  try {
    const { saved_amount } = req.body;
    const [result] = await pool.query(
      "UPDATE goals SET saved_amount = ? WHERE id = ? AND user_id = ?",
      [saved_amount, req.params.id, req.user.id]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Goal not found." });
    }
    const [updated] = await pool.query("SELECT * FROM goals WHERE id = ?", [req.params.id]);
    res.json(updated[0]);
  } catch (err) {
    res.status(500).json({ message: "Server error: " + err.message });
  }
});

router.delete("/:id", authMiddleware, async (req, res) => {
  try {
    const [result] = await pool.query(
      "DELETE FROM goals WHERE id = ? AND user_id = ?",
      [req.params.id, req.user.id]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Goal not found." });
    }
    res.json({ message: "Goal deleted." });
  } catch (err) {
    res.status(500).json({ message: "Server error: " + err.message });
  }
});

module.exports = router;