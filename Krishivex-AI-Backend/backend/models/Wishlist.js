const mongoose = require("mongoose");

const wishlistSchema = new mongoose.Schema(

{

  user:{

    type:mongoose.Schema.Types.ObjectId,

    ref:"User",

    required:true,

    unique:true,

  },

  products:[

    {

      product:{

        type:mongoose.Schema.Types.ObjectId,

        ref:"Product",

        required:true,

      },

      addedAt:{

        type:Date,

        default:Date.now,

      }

    }

  ]

},

{

  timestamps:true,

}

);

module.exports = mongoose.model(

"Wishlist",

wishlistSchema

);
const Cart = require("../models/Cart");

// ======================================
// REMOVE FROM WISHLIST
// ======================================
exports.removeFromWishlist = async (req, res) => {

  try {

    const { productId } = req.params;

    const wishlist = await Wishlist.findOne({

      user: req.user.id,

    });

    if (!wishlist) {

      return res.status(404).json({

        success: false,

        message: "Wishlist not found.",

      });

    }

    wishlist.products = wishlist.products.filter(

      item =>

        item.product.toString() !== productId

    );

    await wishlist.save();

    res.json({

      success: true,

      message: "Product removed from wishlist.",

      wishlist,

    });

  } catch (error) {

    console.error(error);

    res.status(500).json({

      success: false,

      message: "Unable to remove product.",

    });

  }

};

// ======================================
// CLEAR WISHLIST
// ======================================
exports.clearWishlist = async (req, res) => {

  try {

    const wishlist = await Wishlist.findOne({

      user: req.user.id,

    });

    if (!wishlist) {

      return res.status(404).json({

        success: false,

        message: "Wishlist not found.",

      });

    }

    wishlist.products = [];

    await wishlist.save();

    res.json({

      success: true,

      message: "Wishlist cleared successfully.",

      wishlist,

    });

  } catch (error) {

    console.error(error);

    res.status(500).json({

      success: false,

      message: "Unable to clear wishlist.",

    });

  }

};

// ======================================
// MOVE TO CART
// ======================================
exports.moveToCart = async (req, res) => {

  try {

    const { productId } = req.params;

    const wishlist = await Wishlist.findOne({

      user: req.user.id,

    });

    if (!wishlist) {

      return res.status(404).json({

        success: false,

        message: "Wishlist not found.",

      });

    }

    const product = await Product.findById(productId);

    if (!product) {

      return res.status(404).json({

        success: false,

        message: "Product not found.",

      });

    }

    let cart = await Cart.findOne({

      user: req.user.id,

    });

    if (!cart) {

      cart = await Cart.create({

        user: req.user.id,

        items: [],

      });

    }

    const exists = cart.items.find(

      item =>

        item.product.toString() === productId

    );

    if (!exists) {

      cart.items.push({

        product: product._id,

        quantity: 1,

        price: product.price,

        seller: product.seller,

      });

    }

    wishlist.products = wishlist.products.filter(

      item =>

        item.product.toString() !== productId

    );

    await wishlist.save();

    await cart.save();

    res.json({

      success: true,

      message: "Product moved to cart.",

      wishlist,

      cart,

    });

  } catch (error) {

    console.error(error);

    res.status(500).json({

      success: false,

      message: "Unable to move product.",

    });

  }

};

// ======================================
// WISHLIST SUMMARY
// ======================================
exports.wishlistSummary = async (req, res) => {

  try {

    const wishlist = await Wishlist.findOne({

      user: req.user.id,

    }).populate("products.product");

    if (!wishlist) {

      return res.json({

        success: true,

        totalProducts: 0,

      });

    }

    res.json({

      success: true,

      totalProducts: wishlist.products.length,

    });

  } catch (error) {

    console.error(error);

    res.status(500).json({

      success: false,

      message: "Unable to load wishlist summary.",

    });

  }

};