const express = require("express");
const router = express.Router();

const apiKeyCheck = require("../middleware/apiKeyCheck");
const services = require("../controllers/servicesController");

// jadi endpoint: GET /api/public/services
router.get("/public/services", apiKeyCheck, services.listPublic);

module.exports = router;
