const mongoose = require("mongoose");

// ======================================================
// ORDER ITEM SCHEMA
// ======================================================

const orderItemSchema = new mongoose.Schema(
  {
    // --------------------------------------------------
    // PRODUCT
    // --------------------------------------------------

    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },

    productName: {
      type: String,
      required: true,
      trim: true,
    },

    image: {
      type: String,
      default: "",
    },

    // --------------------------------------------------
    // SELLER
    // --------------------------------------------------

    seller: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    sellerName: {
      type: String,
      default: "",
      trim: true,
    },

    // --------------------------------------------------
    // PRICE
    // --------------------------------------------------

    quantity: {
      type: Number,
      required: true,
      min: 1,
    },

    price: {
      type: Number,
      required: true,
      min: 0,
    },

    total: {
      type: Number,
      required: true,
      min: 0,
    },
  },
  {
    _id: true,
  }
);

// ======================================================
// STATUS HISTORY
// ======================================================

const statusHistorySchema = new mongoose.Schema(
  {
    status: {
      type: String,
      required: true,
      trim: true,
    },

    message: {
      type: String,
      default: "",
      trim: true,
    },

    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    role: {
      type: String,
      default: "",
      trim: true,
    },

    date: {
      type: Date,
      default: Date.now,
    },
  },
  {
    _id: false,
  }
);

// ======================================================
// RETURN
// ======================================================

const returnSchema = new mongoose.Schema(
  {
    requested: {
      type: Boolean,
      default: false,
    },

    reason: {
      type: String,
      default: "",
      trim: true,
    },

    description: {
      type: String,
      default: "",
      trim: true,
    },

    images: {
      type: [String],
      default: [],
    },

    status: {
      type: String,

      enum: [
        "NOT_REQUESTED",
        "REQUESTED",
        "APPROVED",
        "REJECTED",
        "PICKUP",
        "RECEIVED",
        "REFUND_PROCESSED",
        "COMPLETED",
      ],

      default: "NOT_REQUESTED",
    },

    requestedAt: {
      type: Date,
      default: null,
    },

    approvedAt: {
      type: Date,
      default: null,
    },

    rejectedAt: {
      type: Date,
      default: null,
    },

    completedAt: {
      type: Date,
      default: null,
    },

    refundAmount: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  {
    _id: false,
  }
);

// ======================================================
// CANCELLATION
// ======================================================

const cancellationSchema = new mongoose.Schema(
  {
    requested: {
      type: Boolean,
      default: false,
    },

    reason: {
      type: String,
      default: "",
      trim: true,
    },

    cancelledBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    cancelledByRole: {
      type: String,
      default: "",
      trim: true,
    },

    cancelledAt: {
      type: Date,
      default: null,
    },
  },
  {
    _id: false,
  }
);

// ======================================================
// SELLER PAYOUT
// ======================================================

const sellerPayoutSchema = new mongoose.Schema(
  {
    seller: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    sellerName: {
      type: String,
      default: "",
      trim: true,
    },

    // Product amount belonging to seller
    productAmount: {
      type: Number,
      default: 0,
      min: 0,
    },

    // Platform/order charge deducted
    platformFee: {
      type: Number,
      default: 0,
      min: 0,
    },

    // Delivery charge allocated to this seller
    deliveryShare: {
      type: Number,
      default: 0,
      min: 0,
    },

    // Final amount payable to seller
    payoutAmount: {
      type: Number,
      default: 0,
      min: 0,
    },

    // Razorpay Route / linked account
    razorpayLinkedAccountId: {
      type: String,
      default: "",
      trim: true,
    },

    // Razorpay transfer ID
    transferId: {
      type: String,
      default: "",
      trim: true,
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
  {
    _id: false,
  }
);

// ======================================================
// MAIN ORDER SCHEMA
// ======================================================

const orderSchema = new mongoose.Schema(
  {
    // ==================================================
    // ORDER IDENTIFICATION
    // ==================================================

    /*
     * Example:
     *
     * KRM-1754821234567-A7F91KLM
     */

    orderId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },

    /*
     * IMPORTANT
     *
     * MongoDB already has:
     *
     * orderNumber_1
     * unique: true
     *
     * Therefore this field MUST exist here.
     */

    orderNumber: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },

    // ==================================================
    // BUYER
    // ==================================================

    buyer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    buyerName: {
      type: String,
      default: "",
      trim: true,
    },

    buyerEmail: {
      type: String,
      default: "",
      trim: true,
      lowercase: true,
    },

    buyerMobile: {
      type: String,
      default: "",
      trim: true,
    },

    // ==================================================
    // ORDER ITEMS
    // ==================================================

    items: {
      type: [orderItemSchema],

      required: true,

      validate: {
        validator: function (items) {
          return (
            Array.isArray(items) &&
            items.length > 0
          );
        },

        message:
          "Order must contain at least one item.",
      },
    },

    // ==================================================
    // SHIPPING ADDRESS
    // ==================================================

    shippingAddress: {
      fullName: {
        type: String,
        required: true,
        trim: true,
      },

      mobile: {
        type: String,
        required: true,
        trim: true,
      },

      email: {
        type: String,
        default: "",
        trim: true,
        lowercase: true,
      },

      address: {
        type: String,
        required: true,
        trim: true,
      },

      village: {
        type: String,
        default: "",
        trim: true,
      },

      town: {
        type: String,
        default: "",
        trim: true,
      },

      district: {
        type: String,
        default: "",
        trim: true,
      },

      state: {
        type: String,
        required: true,
        trim: true,
      },

      pincode: {
        type: String,
        required: true,
        trim: true,
      },
    },

    // ==================================================
    // PRICE CALCULATION
    // ==================================================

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

    discount: {
      type: Number,
      default: 0,
      min: 0,
    },

    totalAmount: {
      type: Number,
      required: true,
      min: 0,
    },

    // ==================================================
    // PAYMENT METHOD
    // ==================================================

    paymentMethod: {
      type: String,

      enum: [
        "cod",
        "online",
      ],

      required: true,
    },

    // ==================================================
    // PAYMENT STATUS
    // ==================================================

    /*
     * IMPORTANT:
     * No index: true here.
     *
     * The schema.index() below creates the index.
     */

    paymentStatus: {
      type: String,

      enum: [
        "PENDING",
        "PAID",
        "FAILED",
        "REFUNDED",
        "PARTIALLY_REFUNDED",
      ],

      default: "PENDING",
    },

    // ==================================================
    // RAZORPAY ORDER
    // ==================================================

    razorpayOrderId: {
      type: String,
      default: "",
      trim: true,
    },

    // ==================================================
    // RAZORPAY PAYMENT
    // ==================================================

    razorpayPaymentId: {
      type: String,
      default: "",
      trim: true,
    },

    // ==================================================
    // ADMIN PAYMENT QR
    // ==================================================

    /*
     * This QR is generated for the ADMIN /
     * PLATFORM account.
     *
     * The QR amount is the exact order total.
     */

    razorpayQrId: {
      type: String,
      default: "",
      trim: true,
    },

    paymentQrImage: {
      type: String,
      default: "",
    },

    paymentQrStatus: {
      type: String,

      enum: [
        "NOT_CREATED",
        "ACTIVE",
        "PAID",
        "EXPIRED",
        "CLOSED",
      ],

      default: "NOT_CREATED",
    },

    // ==================================================
    // PAYMENT REFERENCE
    // ==================================================

    paymentReference: {
      type: String,
      default: "",
      trim: true,
    },

    paymentProof: {
      type: String,
      default: "",
    },

    paymentCompletedAt: {
      type: Date,
      default: null,
    },

    // ==================================================
    // ORDER STATUS
    // ==================================================

    orderStatus: {
      type: String,

      enum: [
        "PLACED",
        "ACCEPTED",
        "PROCESSING",
        "PACKED",
        "DISPATCHED",
        "OUT_FOR_DELIVERY",
        "DELIVERED",
        "CANCELLED",
        "RETURN_REQUESTED",
        "RETURN_APPROVED",
        "RETURN_REJECTED",
        "RETURN_COMPLETED",
      ],

      default: "PLACED",
    },

    // ==================================================
    // STATUS HISTORY
    // ==================================================

    statusHistory: {
      type: [statusHistorySchema],
      default: [],
    },

    // ==================================================
    // CANCELLATION
    // ==================================================

    cancellation: {
      type: cancellationSchema,

      default: () => ({
        requested: false,
        reason: "",
        cancelledBy: null,
        cancelledByRole: "",
        cancelledAt: null,
      }),
    },

    // ==================================================
    // RETURN
    // ==================================================

    return: {
      type: returnSchema,

      default: () => ({
        requested: false,
        reason: "",
        description: "",
        images: [],
        status: "NOT_REQUESTED",
        requestedAt: null,
        approvedAt: null,
        rejectedAt: null,
        completedAt: null,
        refundAmount: 0,
      }),
    },

    // ==================================================
    // SELLER PAYOUTS
    // ==================================================

    sellerPayouts: {
      type: [sellerPayoutSchema],
      default: [],
    },

    // ==================================================
    // DELIVERY
    // ==================================================

    deliveredAt: {
      type: Date,
      default: null,
    },

    // ==================================================
    // INVOICE
    // ==================================================

    invoice: {
      invoiceNumber: {
        type: String,
        default: "",
        trim: true,
      },

      generatedAt: {
        type: Date,
        default: null,
      },

      pdfPath: {
        type: String,
        default: "",
      },
    },
  },

  {
    timestamps: true,
  }
);

// ======================================================
// INDEXES
//
// IMPORTANT:
// Do NOT add index: true to the corresponding fields
// above. These definitions create each index once.
// ======================================================

// Buyer order listing
orderSchema.index({
  buyer: 1,
  createdAt: -1,
});

// Seller order listing
orderSchema.index({
  "items.seller": 1,
  createdAt: -1,
});

// Order status
orderSchema.index({
  orderStatus: 1,
  createdAt: -1,
});

// Payment status
orderSchema.index({
  paymentStatus: 1,
});

// Razorpay QR
orderSchema.index({
  razorpayQrId: 1,
});

// Razorpay payment
orderSchema.index({
  razorpayPaymentId: 1,
});

// ======================================================
// EXPORT MODEL
// ======================================================

module.exports =
  mongoose.models.Order ||
  mongoose.model(
    "Order",
    orderSchema
  );