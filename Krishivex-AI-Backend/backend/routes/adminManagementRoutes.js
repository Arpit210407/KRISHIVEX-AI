const express = require("express");

const router = express.Router();

const adminAuth = require("../middleware/adminAuth");
const superAdminAuth = require("../middleware/superAdminAuth");

const controller = require("../controllers/adminManagementController");

// ======================================================
// DASHBOARD & STATISTICS
// ======================================================

router.get(
  "/statistics",
  adminAuth,
  superAdminAuth,
  controller.getStatistics
);

router.get(
  "/recent",
  adminAuth,
  superAdminAuth,
  controller.getRecentAdmins
);

// ======================================================
// ADMIN LIST
// ======================================================

router.get(
  "/",
  adminAuth,
  superAdminAuth,
  controller.getAdmins
);

// ======================================================
// CREATE ADMIN
// ======================================================

router.post(
  "/",
  adminAuth,
  superAdminAuth,
  controller.createAdmin
);

// ======================================================
// BULK OPERATIONS
// ======================================================

router.put(
  "/bulk/block",
  adminAuth,
  superAdminAuth,
  controller.bulkBlock
);

router.delete(
  "/bulk/delete",
  adminAuth,
  superAdminAuth,
  controller.bulkDelete
);

// ======================================================
// SINGLE ADMIN ROUTES
// (KEEP THESE LAST)
// ======================================================

router.get(
  "/:id",
  adminAuth,
  superAdminAuth,
  controller.getAdmin
);

router.put(
  "/:id",
  adminAuth,
  superAdminAuth,
  controller.updateAdmin
);

router.put(
  "/:id/permissions",
  adminAuth,
  superAdminAuth,
  controller.updatePermissions
);

router.put(
  "/:id/password",
  adminAuth,
  superAdminAuth,
  controller.resetAdminPassword
);

router.put(
  "/:id/block",
  adminAuth,
  superAdminAuth,
  controller.toggleBlock
);

router.put(
  "/:id/status",
  adminAuth,
  superAdminAuth,
  controller.changeStatus
);

router.delete(
  "/:id",
  adminAuth,
  superAdminAuth,
  controller.deleteAdmin
);

module.exports = router;