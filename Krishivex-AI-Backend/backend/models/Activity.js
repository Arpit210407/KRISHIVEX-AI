const mongoose = require("mongoose");

const activitySchema = new mongoose.Schema(
  {
    // ==========================================
    // OWNER OF THIS ACTIVITY
    // ==========================================
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    // ==========================================
    // ACTIVITY TYPE
    // ==========================================
    type: {
      type: String,
      required: true,
      trim: true,
    },

    // ==========================================
    // ACTIVITY MESSAGE
    // ==========================================
    message: {
      type: String,
      required: true,
      trim: true,
    },

    // ==========================================
    // ACTIVITY ICON
    // ==========================================
    icon: {
      type: String,
      default: "📌",
    },

    // ==========================================
    // RELATED RECORD ID
    // ==========================================
    referenceId: {
      type: mongoose.Schema.Types.ObjectId,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// Faster query for:
// logged-in user's newest activities
activitySchema.index({
  user: 1,
  createdAt: -1,
});

module.exports =
  mongoose.models.Activity ||
  mongoose.model(
    "Activity",
    activitySchema
  );