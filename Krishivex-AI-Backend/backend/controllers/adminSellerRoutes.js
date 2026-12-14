const express = require("express");
const router = express.Router();

const { auth, isAdmin } = require("../middleware/auth");

const adminController = require("../controllers/adminController");

router.get(
  "/sellers",
  auth,
  isAdmin,
  adminController.getSellers
);

router.put(
  "/sellers/:id/approve",
  auth,
  isAdmin,
  adminController.approveSeller
);

router.put(
  "/sellers/:id/reject",
  auth,
  isAdmin,
  adminController.rejectSeller
);

router.put(
  "/sellers/:id/block",
  auth,
  isAdmin,
  adminController.blockSeller
);

router.put(
  "/sellers/:id/unblock",
  auth,
  isAdmin,
  adminController.unblockSeller
);

router.delete(
  "/sellers/:id",
  auth,
  isAdmin,
  adminController.deleteSeller
);

module.exports = router;