const express = require("express");

const router = express.Router();

const {auth} = require("../middleware/auth");

const {

  getWishlist,

  addToWishlist,

  removeFromWishlist,

  clearWishlist,

  moveToCart,

  wishlistSummary,

} = require("../controllers/wishlistController");

// ======================================
// GET WISHLIST
// ======================================
router.get(
  "/",
  auth,
  getWishlist
);

// ======================================
// ADD TO WISHLIST
// ======================================
router.post(
  "/add",
  auth,
  addToWishlist
);

// ======================================
// REMOVE FROM WISHLIST
// ======================================
router.delete(
  "/remove/:productId",
  auth,
  removeFromWishlist
);

// ======================================
// CLEAR WISHLIST
// ======================================
router.delete(
  "/clear",
  auth,
  clearWishlist
);

// ======================================
// MOVE PRODUCT TO CART
// ======================================
router.put(
  "/move/:productId",
  auth,
  moveToCart
);

// ======================================
// WISHLIST SUMMARY
// ======================================
router.get(
  "/summary",
  auth,
  wishlistSummary
);

module.exports = router;