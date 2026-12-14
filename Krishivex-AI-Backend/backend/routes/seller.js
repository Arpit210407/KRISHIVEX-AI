const express = require("express");

const router = express.Router();

const { auth } = require("../middleware/auth");

const sellerController = require("../controllers/sellerController");
const orderController = require("../controllers/orderController");

// ==========================================
// SELLER PROFILE
// ==========================================

router.get(
    "/profile",
    auth,
    sellerController.getSellerProfile
);

router.put(
    "/profile",
    auth,
    sellerController.updateSellerProfile
);

// ==========================================
// SELLER SETTINGS
// ==========================================

// GET /api/seller/settings
router.get(
    "/settings",
    auth,
    sellerController.getSellerSettings
);

// PUT /api/seller/settings
router.put(
    "/settings",
    auth,
    sellerController.updateSellerSettings
);

// ==========================================
// SELLER ANALYTICS
// ==========================================

router.get(
    "/analytics",
    auth,
    sellerController.getSellerAnalytics
);

// ==========================================
// SELLER CUSTOMERS
// ==========================================

router.get(
    "/customers",
    auth,
    sellerController.getSellerCustomers
);

// ==========================================
// SELLER ORDERS
// ==========================================

router.get(
    "/orders",
    auth,
    orderController.getSellerOrders
);

module.exports = router;