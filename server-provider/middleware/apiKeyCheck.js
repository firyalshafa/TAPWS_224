const db = require("../config/db");

/**
 * Middleware cek API Key
 * Header yang dipakai: x-api-key
 *
 * Tabel: api_keys
 * Kolom minimal: api_key (varchar), is_active (tinyint), expired_at (datetime/date nullable)
 */
module.exports = (req, res, next) => {
  try {
    const apiKey = req.headers["x-api-key"];

    if (!apiKey) {
      return res.status(401).json({
        message: "API key required. Kirim header: x-api-key",
      });
    }

    db.query(
      `SELECT id, user_id, api_key, is_active, expired_at
       FROM api_keys
       WHERE api_key = ?
       LIMIT 1`,
      [apiKey],
      (err, rows) => {
        if (err) {
          return res.status(500).json({ message: "DB error", error: err.message });
        }

        if (!rows || rows.length === 0) {
          return res.status(401).json({ message: "Invalid API key" });
        }

        const keyRow = rows[0];

        // cek aktif
        if (Number(keyRow.is_active) !== 1) {
          return res.status(401).json({ message: "API key is not active" });
        }

        // cek expired (kalau expired_at ada)
        if (keyRow.expired_at) {
          const exp = new Date(keyRow.expired_at);
          const now = new Date();
          if (!isNaN(exp.getTime()) && exp < now) {
            return res.status(401).json({ message: "API key expired" });
          }
        }

        // simpan ke req kalau dibutuhkan buat logging
        req.apiKey = keyRow;

        next();
      }
    );
  } catch (e) {
    return res.status(500).json({ message: "Server error", error: e.message });
  }
};
