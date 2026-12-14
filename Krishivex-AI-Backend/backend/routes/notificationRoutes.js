const express = require("express");

const router = express.Router();

// ======================================================
// AUTH
// ======================================================

const {
  auth,
} = require("../middleware/auth");

// ======================================================
// NOTIFICATION CONTROLLER
// ======================================================

const notificationController =
  require("../controllers/notificationController");

// ======================================================
// CONTROLLER HANDLERS
// ======================================================

const {
  getNotifications,
  getUnreadCount,
  markAsRead,
  markAllAsRead,
  deleteNotification,
} = notificationController;

// ======================================================
// SAFETY CHECKS
// ======================================================

if (typeof auth !== "function") {
  throw new Error(
    "ERROR: auth middleware is not a function."
  );
}

if (typeof getNotifications !== "function") {
  throw new Error(
    "ERROR: getNotifications is not a function."
  );
}

if (typeof getUnreadCount !== "function") {
  throw new Error(
    "ERROR: getUnreadCount is not a function."
  );
}

if (typeof markAsRead !== "function") {
  throw new Error(
    "ERROR: markAsRead is not a function."
  );
}

if (typeof markAllAsRead !== "function") {
  throw new Error(
    "ERROR: markAllAsRead is not a function."
  );
}

if (typeof deleteNotification !== "function") {
  throw new Error(
    "ERROR: deleteNotification is not a function."
  );
}

// ======================================================
// GET ALL NOTIFICATIONS
// GET /api/notifications
// ======================================================

router.get(
  "/",
  auth,
  getNotifications
);

// ======================================================
// GET UNREAD COUNT
// GET /api/notifications/unread-count
// ======================================================

router.get(
  "/unread-count",
  auth,
  getUnreadCount
);

// ======================================================
// MARK ALL AS READ
// PUT /api/notifications/read-all
// ======================================================

router.put(
  "/read-all",
  auth,
  markAllAsRead
);

// ======================================================
// MARK ONE AS READ
// PUT /api/notifications/:id/read
// ======================================================

router.put(
  "/:id/read",
  auth,
  markAsRead
);

// ======================================================
// DELETE NOTIFICATION
// DELETE /api/notifications/:id
// ======================================================

router.delete(
  "/:id",
  auth,
  deleteNotification
);

// ======================================================
// EXPORT
// ======================================================

module.exports = router;