// ============================================================
// KRISHIMITRA AI
// COMPLETE ORDER CONTROLLER
// ============================================================

const mongoose = require("mongoose");

const Order = require("../models/Order");
const Product = require("../models/Product");
const User = require("../models/User");


// ============================================================
// CONFIG
// ============================================================

const DELIVERY_CHARGE = Number(
  process.env.DELIVERY_CHARGE || 0
);


// ============================================================
// AUTH HELPERS
// ============================================================

function getUserId(req) {
  return (
    req.user?._id ||
    req.user?.id ||
    req.userId ||
    null
  );
}


function getUserRole(req) {
  return String(
    req.user?.role || ""
  ).toLowerCase();
}


function isAdmin(user) {
  return (
    String(
      user?.role || ""
    ).toLowerCase() === "admin"
  );
}


// ============================================================
// NUMBER HELPERS
// ============================================================

function number(value) {
  const n = Number(value);

  return Number.isFinite(n)
    ? n
    : 0;
}


function money(value) {
  return Number(
    number(value).toFixed(2)
  );
}


// ============================================================
// ORDER NUMBER
// ============================================================

function generateOrderNumber() {

  const timestamp =
    Date.now()
      .toString(36)
      .toUpperCase();

  const random =
    Math.random()
      .toString(36)
      .substring(2, 10)
      .toUpperCase();

  return `KRM-${timestamp}-${random}`;
}


async function generateUniqueOrderNumber() {

  for (let i = 0; i < 10; i++) {

    const value =
      generateOrderNumber();

    const existing =
      await Order.findOne({
        $or: [
          {
            orderNumber: value
          },
          {
            orderId: value
          }
        ]
      }).select("_id");

    if (!existing) {
      return value;
    }
  }

  throw new Error(
    "Unable to generate unique order number."
  );
}


// ============================================================
// PAYMENT METHOD
// ============================================================

function normalizePaymentMethod(method) {

  const value =
    String(method || "")
      .trim()
      .toLowerCase();

  if (
    value === "cod" ||
    value === "cash" ||
    value === "cash_on_delivery" ||
    value === "cash on delivery"
  ) {
    return "cod";
  }

  if (
    value === "online" ||
    value === "upi" ||
    value === "online_payment"
  ) {
    return "online";
  }

  return null;
}


// ============================================================
// PRODUCT HELPERS
// ============================================================

function getProductImage(product) {

  if (!product) {
    return "";
  }

  if (
    typeof product.image === "string" &&
    product.image.trim()
  ) {
    return product.image;
  }

  if (
    product.image &&
    typeof product.image === "object"
  ) {
    return (
      product.image.url ||
      product.image.path ||
      product.image.secure_url ||
      product.image.src ||
      ""
    );
  }

  if (
    Array.isArray(product.images) &&
    product.images.length
  ) {

    const first =
      product.images[0];

    if (
      typeof first === "string"
    ) {
      return first;
    }

    if (
      first &&
      typeof first === "object"
    ) {
      return (
        first.url ||
        first.path ||
        first.secure_url ||
        first.src ||
        ""
      );
    }
  }

  return (
    product.productImage ||
    product.imageUrl ||
    ""
  );
}


function getProductName(product) {

  return (
    product?.name ||
    product?.title ||
    product?.productName ||
    "Agricultural Product"
  );
}


function getProductPrice(product) {

  return number(
    product?.price ??
    product?.sellingPrice ??
    product?.salePrice ??
    0
  );
}


function getSellerId(product) {

  if (!product) {
    return null;
  }

  return (
    product.seller?._id ||
    product.seller?.id ||
    product.seller ||
    product.sellerId ||
    product.vendor?._id ||
    product.vendor?.id ||
    product.vendor ||
    product.vendorId ||
    null
  );
}


// ============================================================
// FIND ORDER
// Supports:
// Mongo _id
// orderId
// orderNumber
// ============================================================

async function findOrder(identifier) {

  const value =
    String(identifier || "")
      .trim();

  if (!value) {
    return null;
  }

  const conditions = [
    {
      orderId: value
    },
    {
      orderNumber: value
    }
  ];

  if (
    mongoose.Types.ObjectId.isValid(
      value
    )
  ) {

    conditions.unshift({
      _id: value
    });
  }

  return Order.findOne({
    $or: conditions
  });
}


// ============================================================
// NORMALIZE ORDER ITEM
// ============================================================

function normalizeOrderItem(item) {

  const product =
    item?.product &&
    typeof item.product === "object"
      ? item.product
      : null;

  const image =
    item?.image ||
    getProductImage(product);

  const name =
    item?.productName ||
    item?.name ||
    getProductName(product);

  const price =
    number(
      item?.price ??
      product?.price ??
      0
    );

  const quantity =
    number(
      item?.quantity ||
      0
    );

  const total =
    money(
      item?.total ??
      price * quantity
    );

  return {
    ...(item?.toObject
      ? item.toObject()
      : item),

    productName: name,

    image,

    price,

    quantity,

    total
  };
}


// ============================================================
// POPULATE ORDER
// ============================================================

async function populateOrder(order) {

  try {

    await order.populate([
      {
        path: "buyer",
        select:
          "name email mobile"
      },

      {
        path: "items.product",
        select:
          "name image images price category seller sellerId"
      },

      {
        path: "items.seller",
        select:
          "name email mobile businessName shopName"
      }
    ]);

  } catch (error) {

    console.error(
      "ORDER POPULATE ERROR:",
      error.message
    );

  }

  return order;
}


// ============================================================
// NOTIFICATION
// ============================================================

async function sendOrderNotification(
  order,
  title,
  message,
  type
) {

  try {

    console.log(
      "ORDER NOTIFICATION",
      {
        order:
          order?.orderNumber ||
          order?.orderId,

        title,

        message,

        type
      }
    );

  } catch (error) {

    console.error(
      "NOTIFICATION ERROR:",
      error.message
    );

  }
}


// ============================================================
// SELLER PAYOUT
// ============================================================

function calculateSellerPayouts(items) {

  const map = new Map();

  for (
    const item of items || []
  ) {

    if (!item.seller) {
      continue;
    }

    const sellerId =
      String(item.seller);

    if (!map.has(sellerId)) {

      map.set(
        sellerId,
        {
          seller: item.seller,

          sellerName:
            item.sellerName ||
            "Seller",

          productAmount: 0
        }
      );

    }

    const seller =
      map.get(sellerId);

    seller.productAmount +=
      number(item.total);
  }

  return Array
    .from(map.values())
    .map(
      seller => ({
        seller:
          seller.seller,

        sellerName:
          seller.sellerName,

        productAmount:
          money(
            seller.productAmount
          ),

        platformFee: 0,

        deliveryShare: 0,

        payoutAmount:
          money(
            seller.productAmount
          ),

        transferId: "",

        transferStatus:
          "NOT_STARTED",

        transferredAt: null
      })
    );
}


// ============================================================
// RESTORE STOCK
// ============================================================

async function restoreOrderStock(order) {

  for (
    const item of order.items || []
  ) {

    try {

      const productId =
        item?.product?._id ||
        item?.product ||
        item?.productId;

      const quantity =
        number(
          item?.quantity
        );

      if (
        !productId ||
        quantity <= 0
      ) {
        continue;
      }

      const product =
        await Product.findById(
          productId
        );

      if (!product) {
        continue;
      }

      product.stock =
        number(product.stock) +
        quantity;

      await product.save();

    } catch (error) {

      console.error(
        "STOCK RESTORE ERROR:",
        error.message
      );

    }
  }
}


// ============================================================
// PLACE ORDER
// POST /api/orders
// ============================================================

async function placeOrder(req, res) {

  try {

    const userId =
      getUserId(req);

    if (!userId) {

      return res.status(401).json({
        success: false,
        message:
          "Authentication required."
      });

    }

    const {
      items = [],
      shippingAddress = {},
      paymentMethod,
      notes = ""
    } = req.body || {};

    if (
      !Array.isArray(items) ||
      items.length === 0
    ) {

      return res.status(400).json({
        success: false,
        message:
          "Order must contain at least one product."
      });

    }

    const normalizedPayment =
      normalizePaymentMethod(
        paymentMethod
      );

    if (!normalizedPayment) {

      return res.status(400).json({
        success: false,
        message:
          "Invalid payment method."
      });

    }


    // --------------------------------------------------------
    // PRODUCTS
    // --------------------------------------------------------

    const orderItems = [];

    let subtotal = 0;


    for (
      const cartItem of items
    ) {

      const productId =
        cartItem?.productId ||
        cartItem?.product?._id ||
        cartItem?.product ||
        cartItem?._id;

      const quantity =
        number(
          cartItem?.quantity ||
          cartItem?.qty
        );


      if (!productId) {

        return res.status(400).json({
          success: false,
          message:
            "Product ID is missing."
        });

      }


      if (quantity <= 0) {

        return res.status(400).json({
          success: false,
          message:
            "Product quantity must be greater than zero."
        });

      }


      const product =
        await Product.findById(
          productId
        );


      if (!product) {

        return res.status(404).json({
          success: false,
          message:
            "Product not found."
        });

      }


      const stock =
        number(product.stock);


      if (
        stock < quantity
      ) {

        return res.status(400).json({
          success: false,

          message:
            `${getProductName(product)} has only ${stock} item(s) available.`
        });

      }


      const price =
        getProductPrice(product);


      const total =
        money(
          price * quantity
        );


      subtotal += total;


      const sellerId =
        getSellerId(product);


      orderItems.push({

        product:
          product._id,

        productId:
          product._id,

        seller:
          sellerId,

        productName:
          getProductName(product),

        image:
          getProductImage(product),

        price,

        quantity,

        total

      });

    }


    // --------------------------------------------------------
    // TOTAL
    // --------------------------------------------------------

    const deliveryCharge =
      number(
        process.env.DELIVERY_CHARGE ||
        DELIVERY_CHARGE
      );

    const discount =
      number(
        req.body?.discount ||
        0
      );

    const totalAmount =
      Math.max(
        0,

        money(
          subtotal +
          deliveryCharge -
          discount
        )
      );


    // --------------------------------------------------------
    // BUYER
    // --------------------------------------------------------

    const buyer =
      await User.findById(
        userId
      ).select(
        "name email mobile"
      );


    if (!buyer) {

      return res.status(404).json({
        success: false,
        message:
          "Buyer not found."
      });

    }


    // --------------------------------------------------------
    // ORDER NUMBER
    // --------------------------------------------------------

    const orderNumber =
      await generateUniqueOrderNumber();


    // --------------------------------------------------------
    // CREATE ORDER
    // --------------------------------------------------------

    const order =
      new Order({

        orderId:
          orderNumber,

        orderNumber:
          orderNumber,

        buyer:
          userId,

        items:
          orderItems,

        subtotal:
          money(subtotal),

        platformFee:
          0,

        deliveryCharge:
          money(deliveryCharge),

        discount:
          money(discount),

        totalAmount:
          totalAmount,

        paymentMethod:
          normalizedPayment,

        paymentStatus:
          "PENDING",

        orderStatus:
          "PLACED",

        shippingAddress:
          shippingAddress,

        notes:
          notes,

        sellerPayouts:
          calculateSellerPayouts(
            orderItems
          ),

        statusHistory: [

          {
            status:
              "PLACED",

            message:
              "Order placed successfully.",

            updatedBy:
              userId,

            role:
              getUserRole(req) ||
              "farmer",

            date:
              new Date()
          }

        ]

      });


    await order.save();


    // --------------------------------------------------------
    // REDUCE STOCK
    // --------------------------------------------------------

    for (
      const item of orderItems
    ) {

      await Product.findByIdAndUpdate(

        item.product,

        {
          $inc: {
            stock:
              -item.quantity
          }
        }

      );

    }


    return res.status(201).json({

      success: true,

      message:
        "Order placed successfully.",

      order

    });


  } catch (error) {

    console.error(
      "PLACE ORDER ERROR:",
      error
    );

    return res.status(500).json({

      success: false,

      message:
        error.message ||
        "Failed to place order."

    });

  }
}


// ============================================================
// GET FARMER ORDERS
// GET /api/orders/my-orders
// ============================================================

async function getUserOrders(req, res) {

  try {

    const userId =
      getUserId(req);

    if (!userId) {

      return res.status(401).json({
        success: false,
        message:
          "Authentication required."
      });

    }


    const orders =
      await Order.find({
        buyer: userId
      })
      .populate(
        "buyer",
        "name email mobile"
      )
      .populate(
        "items.product",
        "name image images price category"
      )
      .populate(
        "items.seller",
        "name email mobile businessName shopName"
      )
      .sort({
        createdAt: -1
      });


    const formatted =
      orders.map(
        order => {

          const obj =
            order.toObject();

          obj.items =
            (
              obj.items || []
            ).map(
              normalizeOrderItem
            );

          return obj;

        }
      );


    return res.json({

      success: true,

      count:
        formatted.length,

      orders:
        formatted

    });


  } catch (error) {

    console.error(
      "GET USER ORDERS ERROR:",
      error
    );

    return res.status(500).json({

      success: false,

      message:
        "Failed to load orders."

    });

  }
}


// ============================================================
// GET SELLER ORDERS
// GET /api/orders/seller-orders
// ============================================================

async function getSellerOrders(
  req,
  res
) {

  try {

    const sellerId =
      getUserId(req);

    if (!sellerId) {

      return res.status(401).json({
        success: false,
        message:
          "Authentication required."
      });

    }


    const orders =
      await Order.find({

        "items.seller":
          sellerId

      })
      .populate(
        "buyer",
        "name email mobile"
      )
      .populate(
        "items.product",
        "name image images price category seller sellerId"
      )
      .populate(
        "items.seller",
        "name email mobile businessName shopName"
      )
      .sort({
        createdAt: -1
      });


    const formatted =
      orders.map(
        order => {

          const obj =
            order.toObject();

          obj.items =
            (
              obj.items || []
            ).map(
              normalizeOrderItem
            );

          return obj;

        }
      );


    return res.json({

      success: true,

      count:
        formatted.length,

      orders:
        formatted

    });


  } catch (error) {

    console.error(
      "GET SELLER ORDERS ERROR:",
      error
    );

    return res.status(500).json({

      success: false,

      message:
        "Failed to load seller orders."

    });

  }
}


// ============================================================
// GET ADMIN ORDERS
// GET /api/orders/admin-orders
// ============================================================

async function getAdminOrders(
  req,
  res
) {

  try {

    if (
      !isAdmin(req.user)
    ) {

      return res.status(403).json({
        success: false,
        message:
          "Admin access required."
      });

    }


    const orders =
      await Order.find()
      .populate(
        "buyer",
        "name email mobile"
      )
      .populate(
        "items.product",
        "name image images price category"
      )
      .populate(
        "items.seller",
        "name email mobile businessName shopName"
      )
      .sort({
        createdAt: -1
      });


    return res.json({

      success: true,

      count:
        orders.length,

      orders

    });


  } catch (error) {

    console.error(
      "GET ADMIN ORDERS ERROR:",
      error
    );

    return res.status(500).json({

      success: false,

      message:
        "Failed to load admin orders."

    });

  }
}


// ============================================================
// GET SINGLE ORDER
// GET /api/orders/:orderId
// ============================================================

async function getOrder(req, res) {

  try {

    const userId =
      getUserId(req);


    const order =
      await findOrder(
        req.params.orderId
      );


    if (!order) {

      return res.status(404).json({
        success: false,
        message:
          "Order not found."
      });

    }


    const isBuyer =
      String(order.buyer) ===
      String(userId);


    const isSeller =
      (order.items || [])
      .some(
        item => {

          const sellerId =
            item?.seller?._id ||
            item?.seller;

          return (
            String(sellerId) ===
            String(userId)
          );

        }
      );


    if (
      !isBuyer &&
      !isSeller &&
      !isAdmin(req.user)
    ) {

      return res.status(403).json({
        success: false,
        message:
          "You are not authorized to view this order."
      });

    }


    await populateOrder(order);


    const data =
      order.toObject();


    data.items =
      (
        data.items || []
      ).map(
        normalizeOrderItem
      );


    return res.json({

      success: true,

      order:
        data

    });


  } catch (error) {

    console.error(
      "GET ORDER ERROR:",
      error
    );

    return res.status(500).json({

      success: false,

      message:
        "Failed to load order."

    });

  }
}


// ============================================================
// UPDATE ORDER STATUS
// PUT /api/orders/:orderId/status
//
// SELLER / ADMIN
// ============================================================

async function updateOrderStatus(
  req,
  res
) {

  try {

    const userId =
      getUserId(req);


    const status =
      String(
        req.body?.status || ""
      )
      .trim()
      .toUpperCase();


    const allowed = [

      "ACCEPTED",

      "PROCESSING",

      "PACKED",

      "DISPATCHED",

      "OUT_FOR_DELIVERY",

      "DELIVERED"

    ];


    if (
      !allowed.includes(status)
    ) {

      return res.status(400).json({

        success: false,

        message:
          "Invalid status."

      });

    }


    const order =
      await findOrder(
        req.params.orderId
      );


    if (!order) {

      return res.status(404).json({

        success: false,

        message:
          "Order not found."

      });

    }


    const isSeller =
      (order.items || [])
      .some(
        item => {

          const sellerId =
            item?.seller?._id ||
            item?.seller;

          return (
            String(sellerId) ===
            String(userId)
          );

        }
      );


    if (
      !isSeller &&
      !isAdmin(req.user)
    ) {

      return res.status(403).json({

        success: false,

        message:
          "You are not authorized to update this order."

      });

    }


    if (
      order.orderStatus ===
      "CANCELLED"
    ) {

      return res.status(400).json({

        success: false,

        message:
          "Cancelled orders cannot be updated."

      });

    }


    if (
      order.orderStatus ===
      "REJECTED"
    ) {

      return res.status(400).json({

        success: false,

        message:
          "Rejected orders cannot be updated."

      });

    }


    const previousStatus =
      order.orderStatus;


    order.orderStatus =
      status;


    if (
      !Array.isArray(
        order.statusHistory
      )
    ) {

      order.statusHistory = [];

    }


    const messages = {

      ACCEPTED:
        "Seller accepted the order.",

      PROCESSING:
        "Order is being processed.",

      PACKED:
        "Order has been packed.",

      DISPATCHED:
        "Order has been dispatched.",

      OUT_FOR_DELIVERY:
        "Order is out for delivery.",

      DELIVERED:
        "Order has been delivered."

    };


    order.statusHistory.push({

      status,

      message:
        messages[status],

      updatedBy:
        userId,

      role:
        getUserRole(req) ||
        "seller",

      date:
        new Date()

    });


    if (
      status === "DELIVERED" &&
      String(
        order.paymentMethod
      ).toLowerCase() === "cod"
    ) {

      order.paymentStatus =
        "PAID";

      order.paymentCompletedAt =
        new Date();

      order.deliveredAt =
        new Date();

    }


    await order.save();


    await sendOrderNotification(

      order,

      "Order Status Updated",

      messages[status],

      `ORDER_${status}`

    );


    return res.json({

      success: true,

      message:
        "Order status updated successfully.",

      previousStatus,

      order

    });


  } catch (error) {

    console.error(
      "UPDATE ORDER STATUS ERROR:",
      error
    );

    return res.status(500).json({

      success: false,

      message:
        error.message ||
        "Failed to update order status."

    });

  }
}


// ============================================================
// CANCEL / REJECT ORDER
//
// PUT /api/orders/:orderId/cancel
//
// FARMER:
//     action = cancel
//
// SELLER:
//     action = reject
//
// ADMIN:
//     action = cancel
// ============================================================

async function cancelOrder(
  req,
  res
) {

  try {

    const userId =
      getUserId(req);


    if (!userId) {

      return res.status(401).json({

        success: false,

        message:
          "Authentication required."

      });

    }


    // --------------------------------------------------------
    // FIND ORDER
    // --------------------------------------------------------

    const order =
      await findOrder(
        req.params.orderId
      );


    if (!order) {

      return res.status(404).json({

        success: false,

        message:
          "Order not found."

      });

    }


    // --------------------------------------------------------
    // BUYER
    // --------------------------------------------------------

    const isBuyer =
      String(order.buyer) ===
      String(userId);


    // --------------------------------------------------------
    // SELLER
    // --------------------------------------------------------

    const isSeller =
      (order.items || [])
      .some(
        item => {

          const sellerId =
            item?.seller?._id ||
            item?.seller?.id ||
            item?.seller ||
            item?.sellerId;

          return (
            String(sellerId) ===
            String(userId)
          );

        }
      );


    // --------------------------------------------------------
    // ADMIN
    // --------------------------------------------------------

    const admin =
      isAdmin(req.user);


    // --------------------------------------------------------
    // AUTHORIZATION
    // --------------------------------------------------------

    if (
      !isBuyer &&
      !isSeller &&
      !admin
    ) {

      return res.status(403).json({

        success: false,

        message:
          "You are not authorized to cancel or reject this order."

      });

    }


    // --------------------------------------------------------
    // ACTION
    // --------------------------------------------------------

    let action =
      String(
        req.body?.action || ""
      )
      .trim()
      .toLowerCase();


    if (!action) {

      if (
        isSeller &&
        !isBuyer &&
        !admin
      ) {

        action = "reject";

      } else {

        action = "cancel";

      }

    }


    // --------------------------------------------------------
    // VALID ACTION
    // --------------------------------------------------------

    if (
      action !== "cancel" &&
      action !== "reject"
    ) {

      return res.status(400).json({

        success: false,

        message:
          "Invalid action. Use cancel or reject."

      });

    }


    // --------------------------------------------------------
    // SELLER CAN ONLY REJECT
    // --------------------------------------------------------

    if (
      isSeller &&
      !isBuyer &&
      !admin &&
      action !== "reject"
    ) {

      return res.status(403).json({

        success: false,

        message:
          "Seller can reject this order."

      });

    }


    // --------------------------------------------------------
    // FARMER CAN ONLY CANCEL
    // --------------------------------------------------------

    if (
      isBuyer &&
      !isSeller &&
      !admin &&
      action !== "cancel"
    ) {

      return res.status(403).json({

        success: false,

        message:
          "Farmer can cancel this order."

      });

    }


    // --------------------------------------------------------
    // ALREADY CANCELLED
    // --------------------------------------------------------

    if (
      order.orderStatus ===
      "CANCELLED" ||
      order.orderStatus ===
      "REJECTED"
    ) {

      return res.status(400).json({

        success: false,

        message:
          "This order has already been cancelled or rejected."

      });

    }


    // --------------------------------------------------------
    // CANCELLATION WINDOW
    // --------------------------------------------------------

    const allowedStatuses = [

      "PLACED",

      "ACCEPTED",

      "PROCESSING",

      "PACKED"

    ];


    if (
      !allowedStatuses.includes(
        order.orderStatus
      )
    ) {

      return res.status(400).json({

        success: false,

        message:
          `This order cannot be cancelled because its current status is ${order.orderStatus}.`

      });

    }


    // --------------------------------------------------------
    // PREVIOUS STATUS
    // --------------------------------------------------------

    const previousStatus =
      order.orderStatus;


    // --------------------------------------------------------
    // NEW STATUS
    // --------------------------------------------------------

    const newStatus =
      action === "reject"
        ? "REJECTED"
        : "CANCELLED";


    order.orderStatus =
      newStatus;


    // --------------------------------------------------------
    // REASON
    // --------------------------------------------------------

    let reason =
      String(
        req.body?.reason || ""
      ).trim();


    if (!reason) {

      if (
        action === "reject"
      ) {

        reason =
          "Order rejected by seller.";

      } else if (admin) {

        reason =
          "Order cancelled by admin.";

      } else {

        reason =
          "Order cancelled by farmer.";

      }

    }


    // --------------------------------------------------------
    // CANCELLATION DETAILS
    //
    // Only write this if the Order schema supports it.
    // --------------------------------------------------------

    if (
      order.schema &&
      order.schema.path(
        "cancellation"
      )
    ) {

      order.cancellation = {

        requested: true,

        reason,

        cancelledBy:
          userId,

        cancelledAt:
          new Date()

      };

    }


    // --------------------------------------------------------
    // STATUS HISTORY
    // --------------------------------------------------------

    if (
      !Array.isArray(
        order.statusHistory
      )
    ) {

      order.statusHistory = [];

    }


    order.statusHistory.push({

      status:
        newStatus,

      message:
        reason,

      updatedBy:
        userId,

      role:
        getUserRole(req) ||
        (
          action === "reject"
            ? "seller"
            : "farmer"
        ),

      date:
        new Date()

    });


    // --------------------------------------------------------
    // RESTORE STOCK
    // --------------------------------------------------------

    await restoreOrderStock(
      order
    );


    // --------------------------------------------------------
    // ONLINE PAYMENT
    // --------------------------------------------------------

    if (
      String(
        order.paymentMethod
      ).toLowerCase() === "online" &&

      String(
        order.paymentStatus
      ).toUpperCase() === "PAID"
    ) {

      if (
        order.schema &&
        order.schema.path(
          "refundStatus"
        )
      ) {

        order.refundStatus =
          "PENDING";

      }

    }


    // --------------------------------------------------------
    // SAVE
    // --------------------------------------------------------

    await order.save();


    // --------------------------------------------------------
    // NOTIFICATION
    // --------------------------------------------------------

    await sendOrderNotification(

      order,

      action === "reject"
        ? "Order Rejected"
        : "Order Cancelled",

      reason,

      action === "reject"
        ? "ORDER_REJECTED"
        : "ORDER_CANCELLED"

    );


    // --------------------------------------------------------
    // RESPONSE
    // --------------------------------------------------------

    return res.json({

      success: true,

      message:
        action === "reject"
          ? "Order rejected successfully."
          : "Order cancelled successfully.",

      action,

      previousStatus,

      orderStatus:
        newStatus,

      orderId:
        order.orderId,

      orderNumber:
        order.orderNumber,

      order

    });


  } catch (error) {

    console.error(
      "CANCEL / REJECT ORDER ERROR:",
      error
    );

    return res.status(500).json({

      success: false,

      message:
        error.message ||
        "Failed to cancel or reject order."

    });

  }
}


// ============================================================
// CONFIRM ONLINE PAYMENT
//
// POST /api/orders/:orderId/payment/confirm
// ============================================================

async function confirmOnlinePayment(
  req,
  res
) {

  try {

    const userId =
      getUserId(req);


    const order =
      await findOrder(
        req.params.orderId
      );


    if (!order) {

      return res.status(404).json({

        success: false,

        message:
          "Order not found."

      });

    }


    const isBuyer =
      String(order.buyer) ===
      String(userId);


    if (
      !isBuyer &&
      !isAdmin(req.user)
    ) {

      return res.status(403).json({

        success: false,

        message:
          "You are not authorized to confirm this payment."

      });

    }


    if (
      String(
        order.paymentMethod
      ).toLowerCase() !== "online"
    ) {

      return res.status(400).json({

        success: false,

        message:
          "This is not an online payment order."

      });

    }


    if (
      order.paymentStatus ===
      "PAID"
    ) {

      return res.json({

        success: true,

        message:
          "Payment is already confirmed.",

        order

      });

    }


    const paymentReference =
      req.body?.paymentReference ||
      req.body?.razorpayPaymentId ||
      req.body?.transactionId ||
      "";


    order.paymentStatus =
      "PAID";


    if (
      order.schema &&
      order.schema.path(
        "paymentReference"
      )
    ) {

      order.paymentReference =
        paymentReference;

    }


    if (
      order.schema &&
      order.schema.path(
        "razorpayPaymentId"
      )
    ) {

      order.razorpayPaymentId =
        req.body?.razorpayPaymentId ||
        "";

    }


    order.paymentCompletedAt =
      new Date();


    if (
      !Array.isArray(
        order.statusHistory
      )
    ) {

      order.statusHistory = [];

    }


    order.statusHistory.push({

      status:
        "PAYMENT_RECEIVED",

      message:
        "Online payment confirmed.",

      updatedBy:
        userId,

      role:
        getUserRole(req),

      date:
        new Date()

    });


    await order.save();


    return res.json({

      success: true,

      message:
        "Payment confirmed successfully.",

      paymentStatus:
        order.paymentStatus,

      order

    });


  } catch (error) {

    console.error(
      "CONFIRM PAYMENT ERROR:",
      error
    );

    return res.status(500).json({

      success: false,

      message:
        error.message ||
        "Payment confirmation failed."

    });

  }
}


// ============================================================
// REQUEST RETURN
//
// POST /api/orders/:orderId/return
// ============================================================

async function requestReturn(
  req,
  res
) {

  try {

    const userId =
      getUserId(req);


    const order =
      await findOrder(
        req.params.orderId
      );


    if (!order) {

      return res.status(404).json({

        success: false,

        message:
          "Order not found."

      });

    }


    if (
      String(order.buyer) !==
      String(userId)
    ) {

      return res.status(403).json({

        success: false,

        message:
          "Only the buyer can request a return."

      });

    }


    if (
      order.orderStatus !==
      "DELIVERED"
    ) {

      return res.status(400).json({

        success: false,

        message:
          "Only delivered orders can be returned."

      });

    }


    if (
      order.return?.requested
    ) {

      return res.status(400).json({

        success: false,

        message:
          "Return has already been requested."

      });

    }


    const {
      reason = "",
      description = "",
      images = []
    } = req.body || {};


    if (
      !order.schema ||
      !order.schema.path("return")
    ) {

      return res.status(400).json({

        success: false,

        message:
          "Return functionality is not configured in the Order model."

      });

    }


    order.return = {

      requested:
        true,

      reason,

      description,

      images:
        Array.isArray(images)
          ? images
          : [],

      status:
        "REQUESTED",

      requestedAt:
        new Date(),

      refundAmount:
        number(
          order.totalAmount
        )

    };


    order.orderStatus =
      "RETURN_REQUESTED";


    if (
      !Array.isArray(
        order.statusHistory
      )
    ) {

      order.statusHistory = [];

    }


    order.statusHistory.push({

      status:
        "RETURN_REQUESTED",

      message:
        "Return request submitted.",

      updatedBy:
        userId,

      role:
        "farmer",

      date:
        new Date()

    });


    await order.save();


    return res.json({

      success: true,

      message:
        "Return request submitted successfully.",

      order

    });


  } catch (error) {

    console.error(
      "REQUEST RETURN ERROR:",
      error
    );

    return res.status(500).json({

      success: false,

      message:
        "Failed to request return."

    });

  }
}


// ============================================================
// UPDATE RETURN
//
// PUT /api/orders/:orderId/return
// ============================================================

async function updateReturn(
  req,
  res
) {

  try {

    const userId =
      getUserId(req);


    const status =
      String(
        req.body?.status || ""
      )
      .trim()
      .toUpperCase();


    const allowed = [

      "APPROVED",

      "REJECTED",

      "PICKUP",

      "RECEIVED",

      "REFUND_PROCESSED",

      "COMPLETED"

    ];


    if (
      !allowed.includes(status)
    ) {

      return res.status(400).json({

        success: false,

        message:
          "Invalid return status."

      });

    }


    const order =
      await findOrder(
        req.params.orderId
      );


    if (!order) {

      return res.status(404).json({

        success: false,

        message:
          "Order not found."

      });

    }


    const isSeller =
      (order.items || [])
      .some(
        item => {

          const sellerId =
            item?.seller?._id ||
            item?.seller;

          return (
            String(sellerId) ===
            String(userId)
          );

        }
      );


    if (
      !isSeller &&
      !isAdmin(req.user)
    ) {

      return res.status(403).json({

        success: false,

        message:
          "You are not authorized to update this return."

      });

    }


    if (
      !order.return?.requested
    ) {

      return res.status(400).json({

        success: false,

        message:
          "No return request exists."

      });

    }


    order.return.status =
      status;


    if (
      status === "APPROVED"
    ) {

      order.orderStatus =
        "RETURN_APPROVED";

      order.return.approvedAt =
        new Date();

    }


    if (
      status === "REJECTED"
    ) {

      order.orderStatus =
        "RETURN_REJECTED";

      order.return.rejectedAt =
        new Date();

    }


    if (
      status === "REFUND_PROCESSED"
    ) {

      order.paymentStatus =
        "REFUNDED";

    }


    if (
      status === "COMPLETED"
    ) {

      order.orderStatus =
        "RETURN_COMPLETED";

      order.return.completedAt =
        new Date();

    }


    if (
      !Array.isArray(
        order.statusHistory
      )
    ) {

      order.statusHistory = [];

    }


    order.statusHistory.push({

      status:
        `RETURN_${status}`,

      message:
        `Return status changed to ${status}.`,

      updatedBy:
        userId,

      role:
        getUserRole(req),

      date:
        new Date()

    });


    await order.save();


    return res.json({

      success: true,

      message:
        "Return status updated successfully.",

      order

    });


  } catch (error) {

    console.error(
      "UPDATE RETURN ERROR:",
      error
    );

    return res.status(500).json({

      success: false,

      message:
        "Failed to update return."

    });

  }
}


// ============================================================
// ORDER HISTORY
//
// GET /api/orders/:orderId/history
// ============================================================

async function getOrderHistory(
  req,
  res
) {

  try {

    const userId =
      getUserId(req);


    const order =
      await findOrder(
        req.params.orderId
      );


    if (!order) {

      return res.status(404).json({

        success: false,

        message:
          "Order not found."

      });

    }


    const buyer =
      String(order.buyer) ===
      String(userId);


    const seller =
      (order.items || [])
      .some(
        item => {

          const sellerId =
            item?.seller?._id ||
            item?.seller;

          return (
            String(sellerId) ===
            String(userId)
          );

        }
      );


    if (
      !buyer &&
      !seller &&
      !isAdmin(req.user)
    ) {

      return res.status(403).json({

        success: false,

        message:
          "You are not authorized to view this history."

      });

    }


    return res.json({

      success: true,

      orderId:
        order.orderId,

      orderNumber:
        order.orderNumber,

      orderStatus:
        order.orderStatus,

      paymentStatus:
        order.paymentStatus,

      history:
        order.statusHistory || []

    });


  } catch (error) {

    console.error(
      "ORDER HISTORY ERROR:",
      error
    );

    return res.status(500).json({

      success: false,

      message:
        "Failed to load order history."

    });

  }
}


// ============================================================
// DOWNLOAD / VIEW INVOICE
//
// GET /api/orders/:orderId/invoice
// ============================================================

async function downloadInvoice(
  req,
  res
) {

  try {

    const userId =
      getUserId(req);


    const order =
      await findOrder(
        req.params.orderId
      );


    if (!order) {

      return res.status(404).json({

        success: false,

        message:
          "Order not found."

      });

    }


    const buyer =
      String(order.buyer) ===
      String(userId);


    const seller =
      (order.items || [])
      .some(
        item => {

          const sellerId =
            item?.seller?._id ||
            item?.seller;

          return (
            String(sellerId) ===
            String(userId)
          );

        }
      );


    if (
      !buyer &&
      !seller &&
      !isAdmin(req.user)
    ) {

      return res.status(403).json({

        success: false,

        message:
          "You are not authorized to access this invoice."

      });

    }


    await populateOrder(
      order
    );


    const items =
      (
        order.items || []
      ).map(
        normalizeOrderItem
      );


    return res.json({

      success: true,

      invoice: {

        invoiceNumber:
          `INV-${order.orderNumber}`,

        orderId:
          order.orderId,

        orderNumber:
          order.orderNumber,

        date:
          order.createdAt,

        buyer:
          order.buyer,

        shippingAddress:
          order.shippingAddress,

        items,

        subtotal:
          number(
            order.subtotal
          ),

        deliveryCharge:
          number(
            order.deliveryCharge
          ),

        platformFee:
          0,

        discount:
          number(
            order.discount
          ),

        totalAmount:
          number(
            order.totalAmount
          ),

        paymentMethod:
          order.paymentMethod,

        paymentStatus:
          order.paymentStatus

      }

    });


  } catch (error) {

    console.error(
      "DOWNLOAD INVOICE ERROR:",
      error
    );

    return res.status(500).json({

      success: false,

      message:
        "Failed to generate invoice."

    });

  }
}


// ============================================================
// REGENERATE INVOICE
//
// POST /api/orders/:orderId/invoice/regenerate
// ============================================================

async function regenerateInvoice(
  req,
  res
) {

  try {

    const userId =
      getUserId(req);


    const order =
      await findOrder(
        req.params.orderId
      );


    if (!order) {

      return res.status(404).json({

        success: false,

        message:
          "Order not found."

      });

    }


    const buyer =
      String(order.buyer) ===
      String(userId);


    const seller =
      (order.items || [])
      .some(
        item => {

          const sellerId =
            item?.seller?._id ||
            item?.seller;

          return (
            String(sellerId) ===
            String(userId)
          );

        }
      );


    if (
      !buyer &&
      !seller &&
      !isAdmin(req.user)
    ) {

      return res.status(403).json({

        success: false,

        message:
          "You are not authorized to regenerate this invoice."

      });

    }


    const invoiceNumber =
      `INV-${order.orderNumber}`;


    if (
      order.schema &&
      order.schema.path(
        "invoice"
      )
    ) {

      order.invoice = {

        invoiceNumber,

        generatedAt:
          new Date(),

        pdfPath:
          order.invoice?.pdfPath ||
          ""

      };


      await order.save();

    }


    return res.json({

      success: true,

      message:
        "Invoice regenerated successfully.",

      invoiceNumber,

      orderId:
        order.orderId,

      orderNumber:
        order.orderNumber

    });


  } catch (error) {

    console.error(
      "REGENERATE INVOICE ERROR:",
      error
    );

    return res.status(500).json({

      success: false,

      message:
        "Failed to regenerate invoice."

    });

  }
}


// ============================================================
// EXPORTS
// ============================================================

module.exports = {

  // ORDER
  placeOrder,
  getUserOrders,
  getSellerOrders,
  getAdminOrders,
  getOrder,

  // PAYMENT
  confirmOnlinePayment,

  // STATUS
  updateOrderStatus,

  // CANCEL / REJECT
  cancelOrder,

  // RETURN
  requestReturn,
  updateReturn,

  // HISTORY
  getOrderHistory,

  // INVOICE
  downloadInvoice,
  regenerateInvoice

};