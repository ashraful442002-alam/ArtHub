
const express = require("express");

const {
  createArtwork,
  getMyArtworks,
  updateArtwork,
  deleteArtwork,
  getAllArtworks,
  getArtworkById,
} = require("../controllers/artwork.controller");

const protect = require("../middleware/auth.middleware");
const authorizeRoles = require("../middleware/role.middleware");

const router = express.Router();

// 1. Specific route first
router.get(
  "/my",
  protect,
  authorizeRoles("artist"),
  getMyArtworks
);

// 2. Public routes
router.get("/", getAllArtworks);

// 3. Dynamic ID route
router.get("/:id", getArtworkById);

// 4. Create artwork
router.post(
  "/",
  protect,
  authorizeRoles("artist"),
  createArtwork
);

// 5. Update artwork
router.patch(
  "/:id",
  protect,
  authorizeRoles("artist"),
  updateArtwork
);

// 6. Delete artwork
router.delete(
  "/:id",
  protect,
  authorizeRoles("artist"),
  deleteArtwork
);

module.exports = router;
