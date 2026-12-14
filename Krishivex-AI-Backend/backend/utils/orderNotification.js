const Notification = require("../models/Notification");
const User = require("../models/User");

// ======================================================
// CREATE ONE NOTIFICATION
// ======================================================

async function createNotification({
  recipient,
  order,
  orderId,
  title,
  message,
  type,
}) {
  // --------------------------------------------------
  // Validate recipient
  // --------------------------------------------------

  if (!recipient) {
    return null;
  }

  // --------------------------------------------------
  // Create notification
  // --------------------------------------------------

  return Notification.create({
    recipient,

    order:
      order || null,

    orderId:
      orderId || "",

    title:
      title || "Order Notification",

    message:
      message || "",

    type:
      type || "GENERAL",

    isRead: false,
  });
}

// ======================================================
// NOTIFY FARMER + SELLER + ADMIN
// ======================================================

async function notifyOrderUsers({
  order,
  title,
  message,
  type,
}) {
  if (!order) {
    return;
  }

  const recipients =
    new Set();

  // ====================================================
  // FARMER / BUYER
  // ====================================================

  if (order.buyer) {
    recipients.add(
      order.buyer.toString()
    );
  }

  // ====================================================
  // SELLERS
  // ====================================================

  for (
    const item of order.items || []
  ) {
    if (item.seller) {
      recipients.add(
        item.seller.toString()
      );
    }
  }

  // ====================================================
  // ADMINS
  // ====================================================

  const admins =
    await User.find({
      role: {
        $in: [
          "admin",
          "ADMIN",
        ],
      },
    }).select("_id");

  admins.forEach(
    (admin) => {
      recipients.add(
        admin._id.toString()
      );
    }
  );

  // ====================================================
  // CREATE NOTIFICATIONS
  // ====================================================

  const notifications =
    await Promise.all(
      [...recipients].map(
        (recipient) =>
          createNotification({
            recipient,

            order:
              order._id,

            orderId:
              order.orderId,

            title,

            message,

            type,
          })
      )
    );

  return notifications;
}

// ======================================================
// NOTIFY ONLY FARMER
// ======================================================

async function notifyBuyer({
  order,
  title,
  message,
  type,
}) {
  if (!order?.buyer) {
    return null;
  }

  return createNotification({
    recipient:
      order.buyer,

    order:
      order._id,

    orderId:
      order.orderId,

    title,

    message,

    type,
  });
}

// ======================================================
// NOTIFY ALL SELLERS
// ======================================================

async function notifySellers({
  order,
  title,
  message,
  type,
}) {
  if (!order) {
    return [];
  }

  const sellerIds =
    new Set();

  for (
    const item of order.items || []
  ) {
    if (item.seller) {
      sellerIds.add(
        item.seller.toString()
      );
    }
  }

  return Promise.all(
    [...sellerIds].map(
      (sellerId) =>
        createNotification({
          recipient:
            sellerId,

          order:
            order._id,

          orderId:
            order.orderId,

          title,

          message,

          type,
        })
    )
  );
}

// ======================================================
// NOTIFY ALL ADMINS
// ======================================================

async function notifyAdmins({
  order,
  title,
  message,
  type,
}) {
  const admins =
    await User.find({
      role: {
        $in: [
          "admin",
          "ADMIN",
        ],
      },
    }).select("_id");

  return Promise.all(
    admins.map(
      (admin) =>
        createNotification({
          recipient:
            admin._id,

          order:
            order?._id ||
            null,

          orderId:
            order?.orderId ||
            "",

          title,

          message,

          type,
        })
    )
  );
}

// ======================================================
// EXPORTS
// ======================================================

module.exports = {
  createNotification,

  notifyOrderUsers,

  notifyBuyer,

  notifySellers,

  notifyAdmins,
};