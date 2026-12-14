const express = require("express");
const router = express.Router();

const {
  getDashboard,
  getMonthlyRevenue,
  getOrderStatus,
  getTopProducts,
  getTopSellers,
} = require("../controllers/adminDashboardController");

const { auth, isAdmin } = require("../middleware/auth");

// Dashboard
router.get("/", auth, isAdmin, getDashboard);

// Charts
router.get("/monthly-revenue", auth, isAdmin, getMonthlyRevenue);
router.get("/order-status", auth, isAdmin, getOrderStatus);

// Tables
router.get("/top-products", auth, isAdmin, getTopProducts);
router.get("/top-sellers", auth, isAdmin, getTopSellers);

module.exports = router;