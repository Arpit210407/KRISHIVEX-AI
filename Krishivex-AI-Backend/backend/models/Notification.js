const mongoose = require("mongoose");

// ======================================================
// NOTIFICATION SCHEMA
// ======================================================

const notificationSchema = new mongoose.Schema(
  {
    // --------------------------------------------------
    // USER WHO RECEIVES THE NOTIFICATION
    // --------------------------------------------------

    recipient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    // --------------------------------------------------
    // RELATED ORDER
    // --------------------------------------------------

    order: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Order",
      default: null,
      index: true,
    },

    // --------------------------------------------------
    // PUBLIC ORDER ID
    // Example:
    // KRM-2026-M5AB12-X7K9PQ
    // --------------------------------------------------

    orderId: {
      type: String,
      default: "",
      index: true,
      trim: true,
    },

    // --------------------------------------------------
    // NOTIFICATION TITLE
    // --------------------------------------------------

    title: {
      type: String,
      required: true,
      trim: true,
    },

    // --------------------------------------------------
    // NOTIFICATION MESSAGE
    // --------------------------------------------------

    message: {
      type: String,
      required: true,
      trim: true,
    },

    // --------------------------------------------------
    // NOTIFICATION TYPE
    // --------------------------------------------------

    type: {
      type: String,
      required: true,
      index: true,
      trim: true,
    },

    // --------------------------------------------------
    // READ / UNREAD
    // --------------------------------------------------

    isRead: {
      type: Boolean,
      default: false,
      index: true,
    },
  },

  {
    timestamps: true,
  }
);

// ======================================================
// INDEXES
// ======================================================

notificationSchema.index({
  recipient: 1,
  isRead: 1,
  createdAt: -1,
});

notificationSchema.index({
  recipient: 1,
  createdAt: -1,
});

notificationSchema.index({
  orderId: 1,
  createdAt: -1,
});

// ======================================================
// EXPORT
// ======================================================

module.exports =
  mongoose.model(
    "Notification",
    notificationSchema
  );