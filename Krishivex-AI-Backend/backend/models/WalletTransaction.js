const mongoose = require("mongoose");

const walletTransactionSchema = new mongoose.Schema(
  {
    seller: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    order: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Order",
    },

    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
    },

    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },

    grossAmount: Number,

    commission: Number,

    gst: Number,

    refund: {
      type: Number,
      default: 0,
    },

    netAmount: Number,

    type: {
      type: String,
      enum: [
        "credit",
        "debit",
        "withdrawal",
        "refund",
      ],
      default: "credit",
    },

    status: {
      type: String,
      enum: [
        "Pending",
        "Completed",
        "Failed",
      ],
      default: "Completed",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model(
  "WalletTransaction",
  walletTransactionSchema
);