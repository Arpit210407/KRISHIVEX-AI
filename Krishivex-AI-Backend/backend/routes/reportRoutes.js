const express = require("express");
const router = express.Router();

const reportController = require("../controllers/reportController");

const { auth, isAdmin } = require("../middleware/auth");

/* ======================================================
   DASHBOARD
====================================================== */

router.get(
  "/dashboard",
  auth,
  isAdmin,
  reportController.getDashboardReport
);

/* ======================================================
   FARMERS
====================================================== */

router.get(
  "/farmers",
  auth,
  isAdmin,
  reportController.getFarmerReport
);

/* ======================================================
   SELLERS
====================================================== */

router.get(
  "/sellers",
  auth,
  isAdmin,
  reportController.getSellerReport
);

/* ======================================================
   PRODUCTS
====================================================== */

router.get(
  "/products",
  auth,
  isAdmin,
  reportController.getProductReport
);

/* ======================================================
   ORDERS
====================================================== */

router.get(
  "/orders",
  auth,
  isAdmin,
  reportController.getOrderReport
);

/* ======================================================
   FINANCE
====================================================== */

router.get(
  "/finance",
  auth,
  isAdmin,
  reportController.getFinanceReport
);

/* ======================================================
   CHARTS
====================================================== */

router.get(
  "/monthly-revenue",
  auth,
  isAdmin,
  reportController.getMonthlyRevenue
);

router.get(
  "/order-status",
  auth,
  isAdmin,
  reportController.getOrderStatusChart
);

router.get(
  "/daily-sales",
  auth,
  isAdmin,
  reportController.getDailySales
);

router.get(
  "/top-products",
  auth,
  isAdmin,
  reportController.getTopProducts
);

router.get(
  "/top-sellers",
  auth,
  isAdmin,
  reportController.getTopSellers
);

/* ======================================================
   EXPORTS
====================================================== */

router.get(
  "/export/pdf",
  auth,
  isAdmin,
  reportController.exportPDF
);

router.get(
  "/export/excel",
  auth,
  isAdmin,
  reportController.exportExcel
);

router.get(
  "/export/csv",
  auth,
  isAdmin,
  reportController.exportCSV
);


router.get(
  "/export/word",
  auth,
  isAdmin,
  reportController.exportWord
);

/* ======================================================
   HISTORY
====================================================== */

router.get(
  "/history",
  auth,
  isAdmin,
  reportController.getReportHistory
);

/* ======================================================
   SCHEDULED REPORTS
====================================================== */

router.get(
  "/scheduled",
  auth,
  isAdmin,
  reportController.getScheduledReports
);

router.post(
  "/scheduled",
  auth,
  isAdmin,
  reportController.createScheduledReport
);

router.put(
  "/scheduled/:id",
  auth,
  isAdmin,
  reportController.updateScheduledReport
);

router.delete(
  "/scheduled/:id",
  auth,
  isAdmin,
  reportController.deleteScheduledReport
);

module.exports = router;