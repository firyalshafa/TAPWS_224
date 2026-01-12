const db = require("../config/db");

exports.listUsers = (req, res) => {
  db.query(
    "SELECT id, name, email, role, created_at FROM user ORDER BY created_at DESC",
    (err, rows) => {
      if (err) return res.status(500).json({ message: "DB error", error: err.message });
      return res.json({ users: rows });
    }
  );
};
