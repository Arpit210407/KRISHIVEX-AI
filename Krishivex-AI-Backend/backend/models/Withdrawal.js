const mongoose = require("mongoose");

const withdrawalSchema = new mongoose.Schema(
  {
    seller: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    amount: {
      type: Number,
      required: true,
    },

    status: {
      type: String,
      enum: [
        "Pending",
        "Approved",
        "Rejected",
      ],
      default: "Pending",
    },

    transactionId: String,

    remarks: String,
  },
  { timestamps: true }
);

module.exports = mongoose.model(
  "Withdrawal",
  withdrawalSchema
);