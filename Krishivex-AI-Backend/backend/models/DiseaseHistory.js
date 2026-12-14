const mongoose = require("mongoose");

const diseaseHistorySchema =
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
      // DISEASE DETECTION IMAGE
      // ==========================================
      image: {
        type: String,
        default: "",
      },

      // ==========================================
      // DETECTION RESULT
      // ==========================================
      disease: {
        type: String,
        required: true,
        trim: true,
      },

      confidence: {
        type: String,
        default: "",
      },

      // ==========================================
      // TREATMENT INFORMATION
      // ==========================================
      treatment: {
        type: String,
        default: "",
      },

      pesticide: {
        type: String,
        default: "",
      },

      prevention: {
        type: String,
        default: "",
      },
    },
    {
      timestamps: true,
    }
  );

// ==========================================
// FAST FARMER-SPECIFIC HISTORY QUERY
// ==========================================
diseaseHistorySchema.index({
  user: 1,
  createdAt: -1,
});

module.exports =
  mongoose.models.DiseaseHistory ||
  mongoose.model(
    "DiseaseHistory",
    diseaseHistorySchema
  );