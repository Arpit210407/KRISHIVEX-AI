const express = require("express");

const router = express.Router();

const  { auth } = require("../middleware/auth");

const {
  getRecommendation,
  getHistory,
  searchHistory,
  deleteHistory,
} = require("../controllers/cropController");

// ==========================================
// CREATE CROP RECOMMENDATION
// Logged-in farmer only
// POST /api/crop
// ==========================================
router.post(
  "/",
  auth,
  getRecommendation
);

// ==========================================
// GET FARMER'S RECOMMENDATION HISTORY
// GET /api/crop/history
// ==========================================
router.get(
  "/history",
  auth,
  getHistory
);

// ==========================================
// SEARCH FARMER'S HISTORY
// GET /api/crop/search?q=wheat
// ==========================================
router.get(
  "/search",
  auth,
  searchHistory
);

// ==========================================
// DELETE ONE FARMER'S HISTORY RECORD
// DELETE /api/crop/:id
// ==========================================
router.delete(
  "/:id",
  auth,
  deleteHistory
);

module.exports = router;