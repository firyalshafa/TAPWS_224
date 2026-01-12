const db = require("../config/db");

/**
 * ==========================
 * ADMIN CRUD (butuh authJwt + adminOnly di routes)
 * ==========================
 */

// GET /api/admin/services
exports.list = (req, res) => {
  db.query(
    "SELECT id, name, category, description, created_at FROM services ORDER BY id DESC",
    (err, rows) => {
      if (err) return res.status(500).json({ message: "DB error", error: err.message });
      return res.json({ services: rows });
    }
  );
};

// POST /api/admin/services
exports.create = (req, res) => {
  const { name, category, description } = req.body || {};

  if (!name || !category || !description) {
    return res.status(400).json({ message: "name, category, description wajib" });
  }

  db.query(
    "INSERT INTO services (name, category, description) VALUES (?, ?, ?)",
    [name, category, description],
    (err, result) => {
      if (err) return res.status(500).json({ message: "DB error", error: err.message });
      return res.status(201).json({ message: "Service created", id: result.insertId });
    }
  );
};

// PUT /api/admin/services/:id
exports.update = (req, res) => {
  const { id } = req.params;
  const { name, category, description } = req.body || {};

  if (!name || !category || !description) {
    return res.status(400).json({ message: "name, category, description wajib" });
  }

  db.query(
    "UPDATE services SET name = ?, category = ?, description = ? WHERE id = ?",
    [name, category, description, id],
    (err, result) => {
      if (err) return res.status(500).json({ message: "DB error", error: err.message });
      if (result.affectedRows === 0) return res.status(404).json({ message: "Service not found" });
      return res.json({ message: "Service updated" });
    }
  );
};

// DELETE /api/admin/services/:id
exports.remove = (req, res) => {
  const { id } = req.params;

  db.query("DELETE FROM services WHERE id = ?", [id], (err, result) => {
    if (err) return res.status(500).json({ message: "DB error", error: err.message });
    if (result.affectedRows === 0) return res.status(404).json({ message: "Service not found" });
    return res.json({ message: "Service deleted" });
  });
};

/**
 * ==========================
 * PUBLIC (butuh apiKeyCheck middleware)
 * ==========================
 */

// GET /api/public/services  (header: x-api-key)
exports.listPublic = (req, res) => {
  db.query(
    "SELECT id, name, category, description FROM services ORDER BY id DESC",
    (err, rows) => {
      if (err) return res.status(500).json({ message: "DB error", error: err.message });

      return res.json({
        status: "success",
        data: rows,
      });
    }
  );
};
