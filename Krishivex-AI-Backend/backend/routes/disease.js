const express = require("express");

const router = express.Router();

const upload =
  require("../middleware/upload");

const { auth } =
  require("../middleware/auth");

const {
  detectDisease,
} = require(
  "../controllers/diseaseController"
);

// ==========================================
// DETECT CROP DISEASE
// POST /api/disease
// PROTECTED - LOGGED-IN FARMER ONLY
// ==========================================
router.post(
  "/",

  // 1. Verify JWT and create req.user
  auth,

  // 2. Upload image
  upload.single("image"),

  // 3. Send image to AI and save result
  detectDisease
);

module.exports = router;