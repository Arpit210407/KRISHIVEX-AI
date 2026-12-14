const express = require("express");

const router = express.Router();

const {
  chatbot,
} = require("../controllers/chatbotController");

// ==========================================
// POST /api/chatbot
// ==========================================

router.post(
  "/",
  chatbot
);

module.exports = router;