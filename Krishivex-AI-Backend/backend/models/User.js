const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    // ======================================================
    // BASIC INFORMATION
    // ======================================================

    name: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    mobile: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },

    password: {
      type: String,
      required: true,
    },

    profilePicture: {
      type: String,
      default: "",
    },

    // ======================================================
    // ROLE MANAGEMENT
    // ======================================================

    role: {
      type: String,
      enum: ["farmer", "seller", "admin"],
      default: "farmer",
    },

    adminLevel: {
      type: String,
      enum: ["none", "admin", "super"],
      default: "none",
    },

    // ======================================================
    // ACCOUNT STATUS
    // ======================================================

    isActive: {
      type: Boolean,
      default: true,
    },

    isBlocked: {
      type: Boolean,
      default: false,
    },

    isApproved: {
      type: Boolean,
      default: true,
    },

    emailVerified: {
      type: Boolean,
      default: false,
    },

    lastLogin: {
      type: Date,
      default: null,
    },

    // ======================================================
    // SELLER INFORMATION
    // ======================================================

    businessName: {
      type: String,
      default: "",
    },

    shopName: {
      type: String,
      default: "",
    },

    shopDescription: {
      type: String,
      default: "",
    },

    gstNumber: {
      type: String,
      default: "",
    },

    panNumber: {
      type: String,
      default: "",
    },

    shopAddress: {
      type: String,
      default: "",
    },

    shopLogo: {
      type: String,
      default: "",
    },

    shopBanner: {
      type: String,
      default: "",
    },

    shopStatus: {
      type: String,
      enum: [
        "pending",
        "approved",
        "rejected",
      ],
      default: "pending",
    },

    rejectionReason: {
      type: String,
      default: "",
    },

    shopVerifiedAt: {
      type: Date,
      default: null,
    },

    // ======================================================
    // RAZORPAY SELLER PAYOUT
    // ======================================================

    /*
     * Razorpay Route Linked Account ID.
     *
     * Example:
     * acc_xxxxxxxxxxxxx
     *
     * This identifies the seller's Razorpay
     * linked account.
     */
    razorpayLinkedAccountId: {
      type: String,
      default: "",
      trim: true,
      index: true,
    },

    /*
     * Razorpay seller account onboarding status.
     */
    razorpayAccountStatus: {
      type: String,
      enum: [
        "NOT_CONNECTED",
        "PENDING",
        "ACTIVE",
        "REJECTED",
      ],
      default: "NOT_CONNECTED",
    },

    /*
     * Only sellers whose Razorpay account is
     * successfully connected should receive
     * automatic payouts.
     */
    payoutEnabled: {
      type: Boolean,
      default: false,
    },

    // ======================================================
    // FARMER INFORMATION
    // ======================================================

    state: {
      type: String,
      default: "",
    },

    district: {
      type: String,
      default: "",
    },

    village: {
      type: String,
      default: "",
    },

    farmArea: {
      type: Number,
      default: 0,
    },

    farmAreaUnit: {
      type: String,
      default: "Acres",
    },

    experience: {
      type: Number,
      default: 0,
    },

    preferredCrops: {
      type: [String],
      default: [],
    },

    // ======================================================
    // ADMIN INFORMATION
    // ======================================================

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    permissions: {
      manageUsers: {
        type: Boolean,
        default: false,
      },

      manageSellers: {
        type: Boolean,
        default: false,
      },

      manageProducts: {
        type: Boolean,
        default: false,
      },

      manageOrders: {
        type: Boolean,
        default: false,
      },

      manageWallet: {
        type: Boolean,
        default: false,
      },

      manageReports: {
        type: Boolean,
        default: false,
      },

      manageAdmins: {
        type: Boolean,
        default: false,
      },

      manageSettings: {
        type: Boolean,
        default: false,
      },
    },
  },
  {
    timestamps: true,
  }
);

module.exports =
  mongoose.model(
    "User",
    userSchema
  );