
const express = require("express");

const {
  createPurchase,
  getMyPurchases,
} = require("../controllers/purchase.controller");

const protect = require("../middleware/auth.middleware");
const authorizeRoles = require("../middleware/role.middleware");

const router = express.Router();

// Get logged-in user's purchases
router.get(
  "/my",
  protect,
  authorizeRoles("user", "artist"),
  getMyPurchases
);

// Create a new purchase
router.post(
  "/",
  protect,
  authorizeRoles("user", "artist"),
  createPurchase
);

module.exports = router;
