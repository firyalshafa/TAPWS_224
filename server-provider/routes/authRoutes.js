const express = require("express");
const router = express.Router();
const auth = require("../controllers/authController");
const authJwt = require("../middleware/authJwt");

router.post("/register", auth.registerUser);
router.post("/login", auth.loginUser);

router.post("/admin/register", auth.registerAdmin);
router.post("/admin/login", auth.loginAdmin);

router.get("/me", authJwt, auth.me);




module.exports = router;
