const db = require("../config/db");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// helper: create JWT
function signToken(user) {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES || "1d" }
  );
}

// =======================
// REGISTER USER (role=user)
// POST /api/auth/register
// =======================
exports.registerUser = (req, res) => {
  const { name, email, password } = req.body || {};

  if (!name || !email || !password) {
    return res.status(400).json({ message: "Name, email, password wajib" });
  }

  db.query("SELECT id FROM user WHERE email = ?", [email], async (err, rows) => {
    if (err) return res.status(500).json({ message: "DB error", error: err.message });
    if (rows.length) return res.status(409).json({ message: "Email sudah terdaftar" });

    try {
      const hashed = await bcrypt.hash(password, 10);

      db.query(
        "INSERT INTO user (name, email, password, role) VALUES (?, ?, ?, 'user')",
        [name, email, hashed],
        (err2, result2) => {
          if (err2) return res.status(500).json({ message: "DB error", error: err2.message });
          return res.status(201).json({ message: "User registered", userId: result2.insertId });
        }
      );
    } catch (e) {
      return res.status(500).json({ message: "Hash error", error: e.message });
    }
  });
};

// =======================
// LOGIN USER (role=user)
// POST /api/auth/login
// =======================
exports.loginUser = (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({ message: "Email & password wajib" });
  }

  db.query("SELECT * FROM user WHERE email = ?", [email], async (err, rows) => {
    if (err) return res.status(500).json({ message: "DB error", error: err.message });
    if (!rows.length) return res.status(401).json({ message: "Email/password salah" });

    const user = rows[0];
    if (user.role !== "user") {
      return res.status(403).json({ message: "Gunakan login admin untuk akun admin" });
    }

    const ok = await bcrypt.compare(password, user.password);
    if (!ok) return res.status(401).json({ message: "Email/password salah" });

    const token = signToken(user);
    return res.json({ message: "Login user sukses", token });
  });
};

// =======================
// REGISTER ADMIN (role=admin)
// POST /api/auth/admin/register
// =======================
exports.registerAdmin = (req, res) => {
  const { name, email, password } = req.body || {};

  if (!name || !email || !password) {
    return res.status(400).json({ message: "Name, email, password wajib" });
  }

  db.query("SELECT id FROM user WHERE email = ?", [email], async (err, rows) => {
    if (err) return res.status(500).json({ message: "DB error", error: err.message });
    if (rows.length) return res.status(409).json({ message: "Email sudah terdaftar" });

    try {
      const hashed = await bcrypt.hash(password, 10);

      db.query(
        "INSERT INTO user (name, email, password, role) VALUES (?, ?, ?, 'admin')",
        [name, email, hashed],
        (err2, result2) => {
          if (err2) return res.status(500).json({ message: "DB error", error: err2.message });
          return res.status(201).json({ message: "Admin created", userId: result2.insertId });
        }
      );
    } catch (e) {
      return res.status(500).json({ message: "Hash error", error: e.message });
    }
  });
};

// =======================
// LOGIN ADMIN (role=admin)
// POST /api/auth/admin/login
// =======================
exports.loginAdmin = (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({ message: "Email & password wajib" });
  }

  db.query("SELECT * FROM user WHERE email = ?", [email], async (err, rows) => {
    if (err) return res.status(500).json({ message: "DB error", error: err.message });
    if (!rows.length) return res.status(401).json({ message: "Email/password salah" });

    const user = rows[0];
    if (user.role !== "admin") {
      return res.status(403).json({ message: "Gunakan login user untuk akun user" });
    }

    const ok = await bcrypt.compare(password, user.password);
    if (!ok) return res.status(401).json({ message: "Email/password salah" });

    const token = signToken(user);
    return res.json({ message: "Login admin sukses", token });
  });
};

// =======================
// ME (butuh authJwt)
// GET /api/auth/me
// =======================
exports.me = (req, res) => {
  const userId = req.user?.id;
  if (!userId) return res.status(401).json({ message: "Unauthorized" });

  db.query(
    "SELECT id, name, email, role, created_at FROM user WHERE id = ?",
    [userId],
    (err, rows) => {
      if (err) return res.status(500).json({ message: "DB error", error: err.message });
      if (!rows.length) return res.status(404).json({ message: "User not found" });
      return res.json({ user: rows[0] });
    }
  );
};
