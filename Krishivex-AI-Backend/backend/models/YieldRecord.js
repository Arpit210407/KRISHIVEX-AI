const mongoose = require("mongoose");

const yieldRecordSchema =
  new mongoose.Schema(
    {
      // ==========================================
      // OWNER — LOGGED-IN FARMER
      // ==========================================
      user: {
        type:
          mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
        index: true,
      },

      // ==========================================
      // CROP DETAILS
      // ==========================================
      crop: {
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

      season: {
        type: String,
        required: true,
        trim: true,
      },

      // ==========================================
      // FARM AREA
      // ==========================================
      area: {
        type: Number,
        required: true,
        min: 0,
      },

      // ==========================================
      // PREDICTED YIELD
      // ==========================================
      predictedYield: {
        type: Number,
        required: true,
        min: 0,
      },

      unit: {
        type: String,
        default:
          "quintal/hectare",
        trim: true,
      },
    },
    {
      timestamps: true,
    }
  );

// ==========================================
// FAST USER-SPECIFIC QUERIES
// ==========================================
yieldRecordSchema.index({
  user: 1,
  createdAt: -1,
});

yieldRecordSchema.index({
  user: 1,
  crop: 1,
});

// ==========================================
// EXPORT MODEL
// ==========================================
module.exports =
  mongoose.models.YieldRecord ||
  mongoose.model(
    "YieldRecord",
    yieldRecordSchema
  );