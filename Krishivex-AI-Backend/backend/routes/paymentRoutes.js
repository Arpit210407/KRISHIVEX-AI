const express = require("express");

const router = express.Router();

const { auth } = require("../middleware/auth");

const {

  createOrder,

  verifyPayment,

  cashOnDelivery,

  getPaymentHistory,

  requestRefund,

  approveRefund,

  sellerPayout,

  paymentAnalytics,

  generateGSTInvoice,

} = require("../controllers/paymentController");

// ======================================
// CUSTOMER PAYMENT ROUTES
// ======================================

// Create Razorpay Order
router.post(
  "/create-order",
  auth,
  createOrder
);

// Verify Payment
router.post(
  "/verify",
  auth,
  verifyPayment
);

// Cash On Delivery
router.put(
  "/cod/:id",
  auth,
  cashOnDelivery
);

// Payment History
router.get(
  "/history",
  auth,
  getPaymentHistory
);

// Request Refund
router.put(
  "/refund/:id",
  auth,
  requestRefund
);

// GST Invoice
router.get(
  "/invoice/:id",
  auth,
  generateGSTInvoice
);

// ======================================
// SELLER ROUTES
// ======================================

// Seller Payout
router.get(
  "/seller/payout",
  auth,
  sellerPayout
);

// ======================================
// ADMIN ROUTES
// ======================================

// Payment Analytics
router.get(
  "/admin/analytics",
  auth,
  paymentAnalytics
);

// Approve Refund
router.put(
  "/admin/refund/:id",
  auth,
  approveRefund
);

module.exports = router;