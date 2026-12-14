const express = require("express");

const router = express.Router();

const { auth } = require("../middleware/auth");

const {

  getCart,

  addToCart,

  updateQuantity,

  removeFromCart,

  clearCart,

  cartSummary,

  checkoutCart,

} = require("../controllers/cartController");

// ======================================
// CART ROUTES
// ======================================

// Get User Cart
router.get(
  "/",
  auth,
  getCart
);

// Add Product to Cart
router.post(
  "/add",
  auth,
  addToCart
);

// Update Quantity
router.put(
  "/update",
  auth,
  updateQuantity
);

// Remove Product
router.delete(
  "/remove/:productId",
  auth,
  removeFromCart
);

// Clear Cart
router.delete(
  "/clear",
  auth,
  clearCart
);

// Cart Summary
router.get(
  "/summary",
  auth,
  cartSummary
);

// Checkout
router.post(
  "/checkout",
  auth,
  checkoutCart
);

module.exports = router;