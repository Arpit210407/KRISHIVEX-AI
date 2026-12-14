const mongoose = require("mongoose");

const paymentSchema =
  new mongoose.Schema(
    {
      order: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Order",
        required: true,
        unique: true,
        index: true,
      },

      orderId: {
        type: String,
        required: true,
        index: true,
      },

      buyer: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
      },

      /* ================================
         PAYMENT GATEWAY
      ================================= */

      gateway: {
        type: String,
        enum: ["razorpay"],
        default: "razorpay",
      },

      razorpayQrId: {
        type: String,
        default: "",
        index: true,
      },

      razorpayPaymentId: {
        type: String,
        default: "",
        index: true,
      },

      razorpayOrderId: {
        type: String,
        default: "",
      },

      qrImageUrl: {
        type: String,
        default: "",
      },

      qrShortUrl: {
        type: String,
        default: "",
      },

      /* ================================
         AMOUNTS
      ================================= */

      subtotal: {
        type: Number,
        required: true,
        min: 0,
      },

      deliveryCharge: {
        type: Number,
        default: 0,
        min: 0,
      },

      platformFee: {
        type: Number,
        default: 0,
        min: 0,
      },

      customerAmount: {
        type: Number,
        required: true,
        min: 0,
      },

      /* ================================
         STATUS
      ================================= */

      status: {
        type: String,

        enum: [
          "CREATED",
          "PENDING",
          "CAPTURED",
          "FAILED",
          "REFUNDED",
        ],

        default: "CREATED",
      },

      paidAt: {
        type: Date,
        default: null,
      },

      /* ================================
         SELLER PAYOUTS
      ================================= */

      payouts: [
        {
          seller: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
          },

          sellerName: {
            type: String,
            default: "",
          },

          linkedAccountId: {
            type: String,
            default: "",
          },

          productAmount: {
            type: Number,
            default: 0,
          },

          deliveryShare: {
            type: Number,
            default: 0,
          },

          platformFee: {
            type: Number,
            default: 0,
          },

          payoutAmount: {
            type: Number,
            default: 0,
          },

          transferId: {
            type: String,
            default: "",
          },

          transferStatus: {
            type: String,

            enum: [
              "NOT_STARTED",
              "PENDING",
              "PROCESSED",
              "FAILED",
            ],

            default: "NOT_STARTED",
          },

          transferredAt: {
            type: Date,
            default: null,
          },
        },
      ],
    },

    {
      timestamps: true,
    }
  );

module.exports =
  mongoose.model(
    "Payment",
    paymentSchema
  );