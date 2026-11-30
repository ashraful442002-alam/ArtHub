const express = require("express");

const {
  createCheckoutSession,
} = require("../controllers/stripe.controller");

const protect = require("../middleware/auth.middleware");
const authorizeRoles = require("../middleware/role.middleware");

const router = express.Router();

router.post(
  "/create-checkout-session",
  protect,
  authorizeRoles("user", "artist"),
  createCheckoutSession
);

module.exports = router;