const express = require("express");
const router = express.Router();

const {
  getOrders,
  getOrderById,
  updateOrderStatus,
  deleteOrder,
  getOrderStats,
} = require("../controllers/adminOrderController");

const { auth, isAdmin } = require("../middleware/auth");

// Statistics
router.get("/stats", auth, isAdmin, getOrderStats);

// All orders
router.get("/", auth, isAdmin, getOrders);

// Single order
router.get("/:id", auth, isAdmin, getOrderById);

// Update status
router.put("/:id/status", auth, isAdmin, updateOrderStatus);

// Delete order
router.delete("/:id", auth, isAdmin, deleteOrder);

module.exports = router;