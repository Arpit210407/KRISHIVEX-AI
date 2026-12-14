const mongoose = require("mongoose");

const schemeSchema =
  new mongoose.Schema(
    {
      name: {
        type: String,
        required: true,
        trim: true,
      },

      description: {
        type: String,
        required: true,
      },

      ministry: {
        type: String,
        default: "",
      },

      category: {
        type: String,
        default: "Agriculture",
      },

      state: {
        type: String,
        default: "All India",
      },

      eligibility: {
        type: String,
        default: "",
      },

      benefits: {
        type: String,
        default: "",
      },

      applicationUrl: {
        type: String,
        default: "",
      },

      officialWebsite: {
        type: String,
        default: "",
      },

      deadline: {
        type: String,
        default: "Ongoing",
      },

      status: {
        type: String,
        enum: [
          "Active",
          "Upcoming",
          "Closed",
        ],
        default: "Active",
      },

      isFeatured: {
        type: Boolean,
        default: false,
      },

      source: {
        type: String,
        default: "Official Government Source",
      },
    },
    {
      timestamps: true,
    }
  );

module.exports =
  mongoose.models.Scheme ||
  mongoose.model(
    "Scheme",
    schemeSchema
  );