const express = require("express");

const router = express.Router();

const { auth } = require("../middleware/auth");

const {

  addReview,

  updateReview,

  deleteReview,

  getProductReviews,

  getUserReviews,

  getSellerReviews,

  productRatingSummary,

  sellerRatingSummary,

} = require("../controllers/reviewController");

// =======================================
// USER ROUTES
// =======================================

// Add Review
router.post(
  "/",
  auth,
  addReview
);

// Update Review
router.put(
  "/:id",
  auth,
  updateReview
);

// Delete Review
router.delete(
  "/:id",
  auth,
  deleteReview
);

// =======================================
// PRODUCT ROUTES
// =======================================

// Product Reviews
router.get(
  "/product/:productId",
  getProductReviews
);

// Product Rating Summary
router.get(
  "/product/:productId/summary",
  productRatingSummary
);

// =======================================
// USER REVIEWS
// =======================================

// My Reviews
router.get(
  "/user",
  auth,
  getUserReviews
);

// =======================================
// SELLER REVIEWS
// =======================================

// Seller Reviews
router.get(
  "/seller",
  auth,
  getSellerReviews
);

// Seller Rating Summary
router.get(
  "/seller/summary",
  auth,
  sellerRatingSummary
);

module.exports = router;
