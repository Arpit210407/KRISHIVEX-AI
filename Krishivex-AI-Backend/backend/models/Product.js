const mongoose = require("mongoose");


// ======================================================
// PRODUCT SCHEMA
// ======================================================

const productSchema = new mongoose.Schema(
  {

    // ==================================================
    // BASIC PRODUCT INFORMATION
    // ==================================================

    name: {
      type: String,
      required: true,
      trim: true,
    },


    description: {
      type: String,
      default: "",
      trim: true,
    },


    category: {
      type: String,
      required: true,
      trim: true,
    },


    subcategory: {
      type: String,
      default: "",
      trim: true,
    },


    brand: {
      type: String,
      default: "",
      trim: true,
    },


    // ==================================================
    // PRICE
    // ==================================================

    price: {
      type: Number,
      required: true,
      min: 0,
    },


    originalPrice: {
      type: Number,
      default: 0,
      min: 0,
    },


    discount: {
      type: Number,
      default: 0,
      min: 0,
    },


    // ==================================================
    // INVENTORY
    // ==================================================

    stock: {
      type: Number,
      default: 0,
      min: 0,
    },


    unit: {
      type: String,
      default: "piece",
      trim: true,
    },


    // ==================================================
    // PRODUCT IMAGES
    // ==================================================

    image: {
      type: String,
      default: "",
    },


    images: {
      type: [String],
      default: [],
    },


    // ==================================================
    // SELLER
    // ==================================================

    seller: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },


    sellerName: {
      type: String,
      default: "Seller",
      trim: true,
    },


    // ==================================================
    // APPROVAL SYSTEM
    // ==================================================

    // Possible values:
    //
    // Pending
    // Active
    // Rejected
    // Inactive
    //

    status: {
      type: String,

      enum: [
        "Pending",
        "Active",
        "Rejected",
        "Inactive",
      ],

      default: "Pending",
    },


    // Admin approval flag
    isApproved: {
      type: Boolean,
      default: false,
    },


    // ==================================================
    // ADMIN APPROVAL INFORMATION
    // ==================================================

    approvedAt: {
      type: Date,
      default: null,
    },


    rejectionReason: {
      type: String,
      default: "",
      trim: true,
    },


    // ==================================================
    // PRODUCT FLAGS
    // ==================================================

    featured: {
      type: Boolean,
      default: false,
    },


    isActive: {
      type: Boolean,
      default: true,
    },


    // ==================================================
    // RATINGS
    // ==================================================

    rating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },


    reviewsCount: {
      type: Number,
      default: 0,
      min: 0,
    },


    // ==================================================
    // PRODUCT INFORMATION
    // ==================================================

    sku: {
      type: String,
      default: "",
      trim: true,
    },


    brandName: {
      type: String,
      default: "",
      trim: true,
    },


    manufacturer: {
      type: String,
      default: "",
      trim: true,
    },


    // ==================================================
    // DELIVERY
    // ==================================================

    deliveryAvailable: {
      type: Boolean,
      default: true,
    },


    deliveryCharge: {
      type: Number,
      default: 0,
      min: 0,
    },


    estimatedDelivery: {
      type: String,
      default: "3-5 days",
    },


    // ==================================================
    // LOCATION
    // ==================================================

    location: {
      type: String,
      default: "",
      trim: true,
    },


    // ==================================================
    // TAGS
    // ==================================================

    tags: {
      type: [String],
      default: [],
    },

  },

  {
    timestamps: true,
  }
);


// ======================================================
// INDEXES
// ======================================================

// Farmer marketplace
productSchema.index({
  status: 1,
  isApproved: 1,
});


// Seller products
productSchema.index({
  seller: 1,
  createdAt: -1,
});


// Admin pending products
productSchema.index({
  status: 1,
  createdAt: -1,
});


// Search
productSchema.index({
  name: "text",
  description: "text",
  category: "text",
});


// ======================================================
// MODEL
// ======================================================

const Product =
  mongoose.model(
    "Product",
    productSchema
  );


module.exports = Product;