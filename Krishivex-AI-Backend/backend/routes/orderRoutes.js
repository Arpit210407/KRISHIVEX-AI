const express = require("express");
const router = express.Router();

const { auth } = require("../middleware/auth");

const {
  placeOrder,
  getUserOrders,
  getSellerOrders,
  getAdminOrders,
  getOrder,
  confirmOnlinePayment,
  updateOrderStatus,
  cancelOrder,
  requestReturn,
  updateReturn,
  getOrderHistory,
  downloadInvoice,
  regenerateInvoice,
} = require("../controllers/orderController");


/* =========================================================
   SAFETY CHECK
========================================================= */

if (typeof auth !== "function") {
  throw new Error(
    "ERROR: auth middleware is not a function."
  );
}

const requiredControllers = {
  placeOrder,
  getUserOrders,
  getSellerOrders,
  getAdminOrders,
  getOrder,
  confirmOnlinePayment,
  updateOrderStatus,
  cancelOrder,
  requestReturn,
  updateReturn,
  getOrderHistory,
  downloadInvoice,
  regenerateInvoice,
};

for (const [name, handler] of Object.entries(
  requiredControllers
)) {
  if (typeof handler !== "function") {
    throw new Error(
      `ERROR: ${name} is not a function in orderController.js`
    );
  }
}


/* =========================================================
   PLACE ORDER
   POST /api/orders
========================================================= */

router.post(
  "/",
  auth,
  placeOrder
);


/* =========================================================
   BUYER ORDERS
   GET /api/orders/my-orders
========================================================= */

router.get(
  "/my-orders",
  auth,
  getUserOrders
);


/* =========================================================
   SELLER ORDERS
   GET /api/orders/seller-orders
========================================================= */

router.get(
  "/seller-orders",
  auth,
  getSellerOrders
);


/* =========================================================
   ADMIN ORDERS
   GET /api/orders/admin-orders
========================================================= */

router.get(
  "/admin-orders",
  auth,
  getAdminOrders
);


/* =========================================================
   ONLINE PAYMENT
========================================================= */

router.post(
  "/:orderId/payment/confirm",
  auth,
  confirmOnlinePayment
);


/* =========================================================
   ORDER HISTORY
========================================================= */

router.get(
  "/:orderId/history",
  auth,
  getOrderHistory
);


/* =========================================================
   INVOICE
========================================================= */

router.get(
  "/:orderId/invoice",
  auth,
  downloadInvoice
);

router.post(
  "/:orderId/invoice/regenerate",
  auth,
  regenerateInvoice
);


/* =========================================================
   RETURN
========================================================= */

router.post(
  "/:orderId/return",
  auth,
  requestReturn
);

router.put(
  "/:orderId/return",
  auth,
  updateReturn
);


/* =========================================================
   CANCEL ORDER
========================================================= */

router.put(
  "/:orderId/cancel",
  auth,
  cancelOrder
);


/* =========================================================
   UPDATE ORDER STATUS
========================================================= */

router.put(
  "/:orderId/status",
  auth,
  updateOrderStatus
);


/* =========================================================
   SINGLE ORDER
   KEEP LAST
========================================================= */

router.get(
  "/:orderId",
  auth,
  getOrder
);


module.exports = router;