const express = require("express");
const path = require("path");
const cors = require("cors");
require("dotenv").config();

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 1) STATIC FRONTEND utama (landing, register, login, admin, docs)
app.use(express.static(path.join(__dirname, "public")));

// 2) STATIC untuk PUBLIC API CONSUMER (dari folder client-consumer/public)
app.use(
  "/consumer",
  express.static(path.join(__dirname, "..", "client-consumer", "public"))
);

// ROUTES API
const authRoutes = require("./routes/authRoutes");
app.use("/api/auth", authRoutes);

const apiKeyRoutes = require("./routes/apiKeyRoutes");
app.use("/api/apikey", apiKeyRoutes);

const adminRoutes = require("./routes/adminRoutes");
app.use("/api/admin", adminRoutes);

const publicRoutes = require("./routes/publicRoutes");
app.use("/api", publicRoutes);

// default route (opsional)
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
