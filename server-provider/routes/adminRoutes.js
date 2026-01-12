const express = require("express");
const router = express.Router();
const authJwt = require("../middleware/authJwt");
const adminOnly = require("../middleware/adminOnly");

const admin = require("../controllers/adminController");
const services = require("../controllers/servicesController");

router.get("/users", authJwt, adminOnly, admin.listUsers);

// CRUD services (admin)
router.get("/services", authJwt, adminOnly, services.list);
router.post("/services", authJwt, adminOnly, services.create);
router.put("/services/:id", authJwt, adminOnly, services.update);
router.delete("/services/:id", authJwt, adminOnly, services.remove);

module.exports = router;
