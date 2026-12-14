const User = require("../models/User");
const Product = require("../models/Product");
const Order = require("../models/Order");

/* ===========================================================
   GET ADMIN DASHBOARD
=========================================================== */

exports.getDashboard = async (req, res) => {
  try {

    // ==========================================
    // Today's Date
    // ==========================================

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // ==========================================
    // Dashboard Statistics
    // ==========================================

    const [

      totalUsers,

      farmers,

      sellers,

      approvedSellers,

      pendingSellers,

      blockedUsers,

      totalProducts,

      activeProducts,

      lowStockProducts,

      outOfStockProducts,

      totalOrders,

      pendingOrders,

      confirmedOrders,

      packedOrders,

      shippedOrders,

      deliveredOrders,

      cancelledOrders,

      todayOrders

    ] = await Promise.all([

      User.countDocuments(),

      User.countDocuments({
        role: "farmer"
      }),

      User.countDocuments({
        role: "seller"
      }),

      User.countDocuments({
        role: "seller",
        shopStatus: "approved"
      }),

      User.countDocuments({
        role: "seller",
        shopStatus: "pending"
      }),

      User.countDocuments({
        isBlocked: true
      }),

      Product.countDocuments(),

      Product.countDocuments({
        isActive: true
      }),

      Product.countDocuments({
        stock: {
          $lte: 10
        }
      }),

      Product.countDocuments({
        stock: 0
      }),

      Order.countDocuments(),

      Order.countDocuments({
        status: "Pending"
      }),

      Order.countDocuments({
        status: "Confirmed"
      }),

      Order.countDocuments({
        status: "Packed"
      }),

      Order.countDocuments({
        status: "Shipped"
      }),

      Order.countDocuments({
        status: "Delivered"
      }),

      Order.countDocuments({
        status: "Cancelled"
      }),

      Order.countDocuments({
        createdAt: {
          $gte: today
        }
      })

    ]);

    // ==========================================
    // Revenue Statistics
    // ==========================================

    const revenueResult = await Order.aggregate([

      {
        $match: {
          status: "Delivered"
        }
      },

      {
        $group: {

          _id: null,

          revenue: {
            $sum: "$totalAmount"
          }

        }
      }

    ]);

    const todayRevenueResult = await Order.aggregate([

      {
        $match: {
          status: "Delivered",
          createdAt: {
            $gte: today
          }
        }
      },

      {
        $group: {

          _id: null,

          revenue: {
            $sum: "$totalAmount"
          }

        }
      }

    ]);

    const totalRevenue =
      revenueResult.length > 0
        ? revenueResult[0].revenue
        : 0;

    const todayRevenue =
      todayRevenueResult.length > 0
        ? todayRevenueResult[0].revenue
        : 0;
            // ==========================================
    // Recent Orders
    // ==========================================

    const recentOrders = await Order.find()

      .populate("user", "name email")

      .populate("seller", "shopName")

      .sort({
        createdAt: -1
      })

      .limit(10)

      .lean();

    // ==========================================
    // Low Stock Products
    // ==========================================

    const lowStock = await Product.find({

      stock: {
        $lte: 10
      }

    })

      .select("name stock price images category")

      .sort({
        stock: 1
      })

      .limit(10)

      .lean();

    // ==========================================
    // Response
    // ==========================================

    return res.status(200).json({

      success: true,

      stats: {

        totalUsers,

        farmers,

        sellers,

        approvedSellers,

        pendingSellers,

        blockedUsers,

        totalProducts,

        activeProducts,

        lowStockProducts,

        outOfStockProducts,

        totalOrders,

        pendingOrders,

        confirmedOrders,

        packedOrders,

        shippedOrders,

        deliveredOrders,

        cancelledOrders,

        totalRevenue,

        todayOrders,

        todayRevenue

      },

      recentOrders,

      lowStock

    });

  } catch (err) {

    console.error("Dashboard Error:", err);

    return res.status(500).json({

      success: false,

      message: "Failed to load dashboard",

      error: err.message

    });

  }

};
/* ===========================================================
   MONTHLY REVENUE
=========================================================== */

exports.getMonthlyRevenue = async (req, res) => {
  try {

    const revenue = await Order.aggregate([

      {
        $match: {
          status: "Delivered"
        }
      },

      {
        $group: {

          _id: {
            year: { $year: "$createdAt" },
            month: { $month: "$createdAt" }
          },

          revenue: {
            $sum: "$totalAmount"
          },

          orders: {
            $sum: 1
          }

        }

      },

      {
        $sort: {
          "_id.year": 1,
          "_id.month": 1
        }
      }

    ]);

    return res.status(200).json({

      success: true,

      revenue

    });

  } catch (err) {

    console.error(err);

    return res.status(500).json({

      success: false,

      message: err.message

    });

  }
};



/* ===========================================================
   ORDER STATUS
=========================================================== */

exports.getOrderStatus = async (req, res) => {

  try {

    const status = await Order.aggregate([

      {

        $group: {

          _id: "$status",

          total: {

            $sum: 1

          }

        }

      },

      {

        $sort: {

          total: -1

        }

      }

    ]);

    return res.status(200).json({

      success: true,

      status

    });

  }

  catch (err) {

    console.error(err);

    return res.status(500).json({

      success: false,

      message: err.message

    });

  }

};



/* ===========================================================
   TOP PRODUCTS
=========================================================== */

exports.getTopProducts = async (req, res) => {

  try {

    const products = await Product.find()

      .sort({

        sold: -1

      })

      .limit(10)

      .select(

        "name price stock sold images category"

      )

      .lean();

    return res.status(200).json({

      success: true,

      products

    });

  }

  catch (err) {

    console.error(err);

    return res.status(500).json({

      success: false,

      message: err.message

    });

  }

};



/* ===========================================================
   TOP SELLERS
=========================================================== */

exports.getTopSellers = async (req, res) => {

  try {

    const sellers = await User.find({

      role: "seller",

      shopStatus: "approved"

    })

      .sort({

        totalSales: -1

      })

      .limit(10)

      .select(

        "name shopName totalSales profileImage email"

      )

      .lean();

    return res.status(200).json({

      success: true,

      sellers

    });

  }

  catch (err) {

    console.error(err);

    return res.status(500).json({

      success: false,

      message: err.message

    });

  }

};