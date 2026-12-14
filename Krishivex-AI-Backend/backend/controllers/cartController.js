const Cart = require("../models/Cart");
const Product = require("../models/Product");

// ======================================
// GET CART
// ======================================
exports.getCart = async (req, res) => {

  try {

    let cart = await Cart.findOne({

      user: req.user.id,

    })
      .populate("items.product");

    if (!cart) {

      cart = await Cart.create({

        user: req.user.id,

        items: [],

      });

    }

    res.json({

      success: true,

      cart,

    });

  } catch (error) {

    console.error(error);

    res.status(500).json({

      success: false,

      message: "Unable to load cart.",

    });

  }

};

// ======================================
// ADD TO CART
// ======================================
exports.addToCart = async (req, res) => {

  try {

    const { productId, quantity } = req.body;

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

    const existingItem = cart.items.find(

      item =>

        item.product.toString() === productId

    );

    if (existingItem) {

      existingItem.quantity += quantity || 1;

    } else {

      cart.items.push({

        product: product._id,

        quantity: quantity || 1,

        price: product.price,

        seller: product.seller,

      });

    }

    await cart.save();

    res.json({

      success: true,

      message: "Product added to cart.",

      cart,

    });

  } catch (error) {

    console.error(error);

    res.status(500).json({

      success: false,

      message: "Unable to add product.",

    });

  }

};

// ======================================
// UPDATE QUANTITY
// ======================================
exports.updateQuantity = async (req, res) => {

  try {

    const { productId, quantity } = req.body;

    const cart = await Cart.findOne({

      user: req.user.id,

    });

    if (!cart) {

      return res.status(404).json({

        success: false,

        message: "Cart not found.",

      });

    }

    const item = cart.items.find(

      i =>

        i.product.toString() === productId

    );

    if (!item) {

      return res.status(404).json({

        success: false,

        message: "Item not found.",

      });

    }

    item.quantity = quantity;

    await cart.save();

    res.json({

      success: true,

      cart,

    });

  } catch (error) {

    console.error(error);

    res.status(500).json({

      success: false,

      message: "Unable to update quantity.",

    });

  }

};
// ======================================
// REMOVE ITEM FROM CART
// ======================================
exports.removeFromCart = async (req, res) => {

  try {

    const { productId } = req.params;

    const cart = await Cart.findOne({

      user: req.user.id,

    });

    if (!cart) {

      return res.status(404).json({

        success: false,

        message: "Cart not found.",

      });

    }

    cart.items = cart.items.filter(

      item =>

        item.product.toString() !== productId

    );

    await cart.save();

    res.json({

      success: true,

      message: "Item removed from cart.",

      cart,

    });

  } catch (error) {

    console.error(error);

    res.status(500).json({

      success: false,

      message: "Unable to remove item.",

    });

  }

};

// ======================================
// CLEAR CART
// ======================================
exports.clearCart = async (req, res) => {

  try {

    const cart = await Cart.findOne({

      user: req.user.id,

    });

    if (!cart) {

      return res.status(404).json({

        success: false,

        message: "Cart not found.",

      });

    }

    cart.items = [];

    cart.subtotal = 0;

    cart.deliveryCharge = 0;

    cart.discount = 0;

    cart.total = 0;

    await cart.save();

    res.json({

      success: true,

      message: "Cart cleared successfully.",

      cart,

    });

  } catch (error) {

    console.error(error);

    res.status(500).json({

      success: false,

      message: "Unable to clear cart.",

    });

  }

};

// ======================================
// CART SUMMARY
// ======================================
exports.cartSummary = async (req, res) => {

  try {

    const cart = await Cart.findOne({

      user: req.user.id,

    }).populate("items.product");

    if (!cart) {

      return res.status(404).json({

        success: false,

        message: "Cart not found.",

      });

    }

    let subtotal = 0;

    cart.items.forEach(item => {

      subtotal += item.price * item.quantity;

    });

    const deliveryCharge =

      subtotal >= 1000 ? 0 : 50;

    const discount =

      subtotal >= 3000 ? 200 : 0;

    const total =

      subtotal + deliveryCharge - discount;

    cart.subtotal = subtotal;

    cart.deliveryCharge = deliveryCharge;

    cart.discount = discount;

    cart.total = total;

    await cart.save();

    res.json({

      success: true,

      summary: {

        subtotal,

        deliveryCharge,

        discount,

        total,

      },

      cart,

    });

  } catch (error) {

    console.error(error);

    res.status(500).json({

      success: false,

      message: "Unable to calculate cart summary.",

    });

  }

};

// ======================================
// CHECKOUT CART
// ======================================
exports.checkoutCart = async (req, res) => {

  try {

    const cart = await Cart.findOne({

      user: req.user.id,

    });

    if (!cart || cart.items.length === 0) {

      return res.status(400).json({

        success: false,

        message: "Your cart is empty.",

      });

    }

    res.json({

      success: true,

      message: "Cart is ready for checkout.",

      cart,

    });

  } catch (error) {

    console.error(error);

    res.status(500).json({

      success: false,

      message: "Checkout failed.",

    });

  }

};