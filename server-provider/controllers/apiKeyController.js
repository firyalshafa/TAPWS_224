const db = require("../config/db");
const crypto = require("crypto");

exports.generate = (req, res) => {
  const userId = req.user.id;
  const apiKey = `pk_live_${crypto.randomBytes(24).toString("hex")}`;

  // expire +30 hari
  const expiredAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);

  const q = `
    INSERT INTO api_keys (user_id, api_key, is_active, expired_at)
    VALUES (?, ?, 1, ?)
  `;

  db.query(q, [userId, apiKey, expiredAt], (err) => {
    if (err) return res.status(500).json({ message: "DB error", error: err.message });
    return res.status(201).json({ message: "API key generated", apiKey, expiredAt });
  });
};

exports.myKeys = (req, res) => {
  const userId = req.user.id;
  db.query(
    "SELECT id, api_key, is_active, expired_at, created_at FROM api_keys WHERE user_id = ? ORDER BY created_at DESC",
    [userId],
    (err, rows) => {
      if (err) return res.status(500).json({ message: "DB error", error: err.message });
      return res.json({ keys: rows });
    }
  );
};

exports.revoke = (req, res) => {
  const userId = req.user.id;
  const id = req.params.id;

  db.query("UPDATE api_keys SET is_active = 0 WHERE id = ? AND user_id = ?", [id, userId], (err, result) => {
    if (err) return res.status(500).json({ message: "DB error", error: err.message });
    if (result.affectedRows === 0) return res.status(404).json({ message: "Key not found" });
    return res.json({ message: "Key revoked" });
  });
};
