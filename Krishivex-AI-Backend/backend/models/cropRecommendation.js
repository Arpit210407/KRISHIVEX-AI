const mongoose = require("mongoose");

const CropSchema = new mongoose.Schema(
  {
    // ==========================================
    // OWNER — LOGGED-IN FARMER
    // ==========================================
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    // ==========================================
    // FARM INPUT DETAILS
    // ==========================================
    soil: {
      type: String,
      required: true,
      trim: true,
    },

    season: {
      type: String,
      required: true,
      trim: true,
    },

    state: {
      type: String,
      default: "",
      trim: true,
    },

    district: {
      type: String,
      default: "",
      trim: true,
    },

    area: {
      type: String,
      default: "",
      trim: true,
    },

    temperature: {
      type: String,
      default: "",
    },

    rainfall: {
      type: String,
      default: "",
    },

    // ==========================================
    // RECOMMENDATION RESULT
    // ==========================================
    crop: {
      type: String,
      required: true,
      trim: true,
    },

    confidence: {
      type: String,
      default: "",
    },

    profit: {
      type: String,
      default: "",
    },

    water: {
      type: String,
      default: "",
    },

    duration: {
      type: String,
      default: "",
    },

    fertilizer: {
      type: String,
      default: "",
    },

    irrigation: {
      type: String,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

// ==========================================
// INDEX FOR FAST FARMER-SPECIFIC HISTORY
// ==========================================
CropSchema.index({
  user: 1,
  createdAt: -1,
});

module.exports =
  mongoose.models.CropRecommendation ||
  mongoose.model(
    "CropRecommendation",
    CropSchema
  );