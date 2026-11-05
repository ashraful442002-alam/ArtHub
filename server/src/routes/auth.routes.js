const express = require("express");

const {
  register,
  login,
  getMe,
} = require("../controllers/auth.controller");

const {
  googleLogin,
} = require("../controllers/googleAuth.controller");

const protect = require("../middleware/auth.middleware");

const router = express.Router();

router.post("/register", register);
router.post("/login", login);
router.get("/me", protect, getMe);
router.post("/google", googleLogin);

module.exports = router;