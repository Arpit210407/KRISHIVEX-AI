const Notification = require("../models/Notification");

// ======================================
// CREATE NOTIFICATION
// ======================================
exports.createNotification = async (req, res) => {

  try {

    const notification = await Notification.create({

      user: req.body.user,

      title: req.body.title,

      message: req.body.message,

      type: req.body.type || "general",

      data: req.body.data || {},

    });

    res.status(201).json({

      success: true,

      message: "Notification created successfully.",

      notification,

    });

  }

  catch (error) {

    console.error(error);

    res.status(500).json({

      success: false,

      message: "Unable to create notification.",

    });

  }

};

// ======================================
// GET USER NOTIFICATIONS
// ======================================
exports.getNotifications = async (req, res) => {

  try {

    const notifications = await Notification.find({

      user: req.user._id,

    })

    .sort({

      createdAt: -1,

    });

    res.json({

      success: true,

      count: notifications.length,

      notifications,

    });

  }

  catch (error) {

    console.error(error);

    res.status(500).json({

      success: false,

      message: "Unable to fetch notifications.",

    });

  }

};

// ======================================
// MARK AS READ
// ======================================
exports.markAsRead = async (req, res) => {

  try {

    const notification = await Notification.findById(

      req.params.id

    );

    if (!notification) {

      return res.status(404).json({

        success: false,

        message: "Notification not found.",

      });

    }

    notification.read = true;

    await notification.save();

    res.json({

      success: true,

      message: "Notification marked as read.",

      notification,

    });

  }

  catch (error) {

    console.error(error);

    res.status(500).json({

      success: false,

      message: "Unable to update notification.",

    });

  }

};

// ======================================
// MARK ALL AS READ
// ======================================
exports.markAllAsRead = async (req, res) => {

  try {

    await Notification.updateMany(

      {

        user: req.user._id,

        read: false,

      },

      {

        read: true,

      }

    );

    res.json({

      success: true,

      message: "All notifications marked as read.",

    });

  }

  catch (error) {

    console.error(error);

    res.status(500).json({

      success: false,

      message: "Unable to update notifications.",

    });

  }

};
// ======================================
// DELETE NOTIFICATION
// ======================================
exports.deleteNotification = async (req, res) => {

  try {

    const notification = await Notification.findById(
      req.params.id
    );

    if (!notification) {

      return res.status(404).json({

        success: false,

        message: "Notification not found.",

      });

    }

    await Notification.findByIdAndDelete(
      req.params.id
    );

    res.json({

      success: true,

      message: "Notification deleted successfully.",

    });

  }

  catch (error) {

    console.error(error);

    res.status(500).json({

      success: false,

      message: "Unable to delete notification.",

    });

  }

};

// ======================================
// CLEAR ALL NOTIFICATIONS
// ======================================
exports.clearNotifications = async (req, res) => {

  try {

    await Notification.deleteMany({

      user: req.user._id,

    });

    res.json({

      success: true,

      message: "All notifications cleared.",

    });

  }

  catch (error) {

    console.error(error);

    res.status(500).json({

      success: false,

      message: "Unable to clear notifications.",

    });

  }

};

// ======================================
// UNREAD COUNT
// ======================================
exports.getUnreadCount = async (req, res) => {

  try {

    const count = await Notification.countDocuments({

      user: req.user._id,

      read: false,

    });

    res.json({

      success: true,

      unread: count,

    });

  }

  catch (error) {

    console.error(error);

    res.status(500).json({

      success: false,

      message: "Unable to fetch unread count.",

    });

  }

};

// ======================================
// ORDER NOTIFICATION
// ======================================
exports.orderNotification = async (userId, orderId, status) => {

  try {

    await Notification.create({

      user: userId,

      title: "Order Update",

      message: `Your order status is now ${status}.`,

      type: "order",

      data: {

        orderId,

        status,

      },

    });

  }

  catch (error) {

    console.error(error);

  }

};

// ======================================
// PAYMENT NOTIFICATION
// ======================================
exports.paymentNotification = async (userId, amount) => {

  try {

    await Notification.create({

      user: userId,

      title: "Payment Successful",

      message: `₹${amount} payment received successfully.`,

      type: "payment",

      data: {

        amount,

      },

    });

  }

  catch (error) {

    console.error(error);

  }

};

// ======================================
// WEATHER ALERT
// ======================================
exports.weatherAlert = async (userId, message) => {

  try {

    await Notification.create({

      user: userId,

      title: "Weather Alert",

      message,

      type: "weather",

    });

  }

  catch (error) {

    console.error(error);

  }

};

// ======================================
// MANDI PRICE ALERT
// ======================================
exports.mandiAlert = async (userId, crop, price) => {

  try {

    await Notification.create({

      user: userId,

      title: "Mandi Price Update",

      message: `${crop} current market price is ₹${price}.`,

      type: "mandi",

      data: {

        crop,

        price,

      },

    });

  }

  catch (error) {

    console.error(error);

  }

};

// ======================================
// GOVERNMENT SCHEME ALERT
// ======================================
exports.schemeAlert = async (userId, scheme) => {

  try {

    await Notification.create({

      user: userId,

      title: "New Government Scheme",

      message: `${scheme} is now available.`,

      type: "scheme",

      data: {

        scheme,

      },

    });

  }

  catch (error) {

    console.error(error);

  }

};