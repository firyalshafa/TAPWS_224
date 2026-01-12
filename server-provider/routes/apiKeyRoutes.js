const express = require("express");
const router = express.Router();
const authJwt = require("../middleware/authJwt");
const apiKey = require("../controllers/apiKeyController");

router.post("/generate", authJwt, apiKey.generate);
router.get("/", authJwt, apiKey.myKeys);
router.delete("/:id", authJwt, apiKey.revoke);

module.exports = router;
