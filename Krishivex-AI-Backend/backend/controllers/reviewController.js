const Review = require("../models/Review");
const Product = require("../models/Product");
const Order = require("../models/Order");

// ======================================
// ADD REVIEW
// ======================================
exports.addReview = async (req, res) => {

  try {

    const {

      productId,

      rating,

      review,

    } = req.body;

    const product = await Product.findById(productId);

    if (!product) {

      return res.status(404).json({

        success: false,

        message: "Product not found.",

      });

    }

    const order = await Order.findOne({

      user: req.user._id,

      "items.product": productId,

      status: "Delivered",

    });

    const newReview = await Review.create({

      product: productId,

      seller: product.seller,

      user: req.user._id,

      order: order?._id,

      rating,

      review,

      verifiedPurchase: !!order,

    });

    res.status(201).json({

      success: true,

      message: "Review added successfully.",

      review: newReview,

    });

  } catch (error) {

    console.error(error);

    res.status(500).json({

      success: false,

      message: error.message,

    });

  }

};

// ======================================
// UPDATE REVIEW
// ======================================
exports.updateReview = async (req, res) => {

  try {

    const review = await Review.findById(

      req.params.id

    );

    if (!review) {

      return res.status(404).json({

        success: false,

        message: "Review not found.",

      });

    }

    if (

      review.user.toString() !==

      req.user._id.toString()

    ) {

      return res.status(403).json({

        success: false,

        message: "Unauthorized.",

      });

    }

    review.rating =

      req.body.rating ||

      review.rating;

    review.review =

      req.body.review ||

      review.review;

    await review.save();

    res.json({

      success: true,

      message: "Review updated successfully.",

      review,

    });

  }

  catch (error) {

    console.error(error);

    res.status(500).json({

      success: false,

      message: "Unable to update review.",

    });

  }

};

// ======================================
// DELETE REVIEW
// ======================================
exports.deleteReview = async (req, res) => {

  try {

    const review = await Review.findById(

      req.params.id

    );

    if (!review) {

      return res.status(404).json({

        success: false,

        message: "Review not found.",

      });

    }

    if (

      review.user.toString() !==

      req.user._id.toString()

    ) {

      return res.status(403).json({

        success: false,

        message: "Unauthorized.",

      });

    }

    await Review.findByIdAndDelete(

      req.params.id

    );

    res.json({

      success: true,

      message: "Review deleted successfully.",

    });

  }

  catch (error) {

    console.error(error);

    res.status(500).json({

      success: false,

      message: "Unable to delete review.",

    });

  }

};
// ======================================
// GET PRODUCT REVIEWS
// ======================================
exports.getProductReviews = async (req, res) => {

  try {

    const reviews = await Review.find({

      product: req.params.productId,

      status: "Published",

    })

      .populate(

        "user",

        "name profilePicture"

      )

      .sort({

        createdAt: -1,

      });

    res.json({

      success: true,

      count: reviews.length,

      reviews,

    });

  } catch (error) {

    console.error(error);

    res.status(500).json({

      success: false,

      message: "Unable to load reviews.",

    });

  }

};

// ======================================
// GET USER REVIEWS
// ======================================
exports.getUserReviews = async (req, res) => {

  try {

    const reviews = await Review.find({

      user: req.user._id,

    })

      .populate(

        "product",

        "name images"

      )

      .sort({

        createdAt: -1,

      });

    res.json({

      success: true,

      reviews,

    });

  } catch (error) {

    console.error(error);

    res.status(500).json({

      success: false,

      message: "Unable to load user reviews.",

    });

  }

};

// ======================================
// GET SELLER REVIEWS
// ======================================
exports.getSellerReviews = async (req, res) => {

  try {

    const reviews = await Review.find({

      seller: req.user._id,

      status: "Published",

    })

      .populate(

        "product",

        "name"

      )

      .populate(

        "user",

        "name"

      )

      .sort({

        createdAt: -1,

      });

    res.json({

      success: true,

      reviews,

    });

  } catch (error) {

    console.error(error);

    res.status(500).json({

      success: false,

      message: "Unable to load seller reviews.",

    });

  }

};

// ======================================
// PRODUCT RATING SUMMARY
// ======================================
exports.productRatingSummary = async (req, res) => {

  try {

    const reviews = await Review.find({

      product: req.params.productId,

      status: "Published",

    });

    const totalReviews = reviews.length;

    const averageRating =

      totalReviews === 0

        ? 0

        : reviews.reduce(

            (sum, review) =>

              sum + review.rating,

            0

          ) / totalReviews;

    const ratingBreakdown = {

      five: reviews.filter(r => r.rating === 5).length,

      four: reviews.filter(r => r.rating === 4).length,

      three: reviews.filter(r => r.rating === 3).length,

      two: reviews.filter(r => r.rating === 2).length,

      one: reviews.filter(r => r.rating === 1).length,

    };

    res.json({

      success: true,

      summary: {

        totalReviews,

        averageRating:

          Number(

            averageRating.toFixed(1)

          ),

        ratingBreakdown,

      },

    });

  } catch (error) {

    console.error(error);

    res.status(500).json({

      success: false,

      message: "Unable to load rating summary.",

    });

  }

};

// ======================================
// SELLER RATING SUMMARY
// ======================================
exports.sellerRatingSummary = async (req, res) => {

  try {

    const reviews = await Review.find({

      seller: req.user._id,

      status: "Published",

    });

    const totalReviews = reviews.length;

    const averageRating =

      totalReviews === 0

        ? 0

        : reviews.reduce(

            (sum, review) =>

              sum + review.rating,

            0

          ) / totalReviews;

    res.json({

      success: true,

      summary: {

        totalReviews,

        averageRating:

          Number(

            averageRating.toFixed(1)

          ),

      },

    });

  } catch (error) {

    console.error(error);

    res.status(500).json({

      success: false,

      message: "Unable to load seller rating.",

    });

  }

};