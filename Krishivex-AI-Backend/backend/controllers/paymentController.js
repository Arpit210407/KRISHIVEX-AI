const crypto = require("crypto");

const Order =
  require("../models/Order");

const Payment =
  require("../models/Payment");

const User =
  require("../models/User");

const {
  createDynamicQR,
  fetchQR,
  createTransfersFromPayment,
} =
  require("../services/razorpayService");

/* =====================================================
   HELPERS
   ===================================================== */

function getUserId(req) {
  return (
    req.user?._id ||
    req.user?.id ||
    req.user?.userId
  );
}

/* =====================================================
   CREATE PAYMENT QR
   ===================================================== */

async function createPaymentQR(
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
          "Authentication required.",
      });
    }

    const order =
      await Order.findOne({
        orderId:
          req.params.orderId,
      });

    if (!order) {
      return res.status(404).json({
        success: false,
        message:
          "Order not found.",
      });
    }

    /* =================================================
       BUYER CHECK
       ================================================= */

    if (
      String(
        order.buyer
      ) !==
      String(userId)
    ) {
      return res.status(403).json({
        success: false,
        message:
          "You cannot pay for this order.",
      });
    }

    /* =================================================
       PAYMENT METHOD
       ================================================= */

    if (
      order.paymentMethod !==
      "online"
    ) {
      return res.status(400).json({
        success: false,
        message:
          "This order is not an online payment order.",
      });
    }

    /* =================================================
       ALREADY PAID
       ================================================= */

    if (
      order.paymentStatus ===
      "PAID"
    ) {
      return res.json({
        success: true,

        alreadyPaid: true,

        message:
          "This order has already been paid.",
      });
    }

    /* =================================================
       EXISTING PAYMENT
       ================================================= */

    let payment =
      await Payment.findOne({
        order:
          order._id,
      });

    if (
      payment &&
      payment.qrImageUrl &&
      payment.status !==
        "CAPTURED"
    ) {
      return res.json({
        success: true,

        paymentId:
          payment._id,

        orderId:
          order.orderId,

        amount:
          payment.customerAmount,

        qr: {
          id:
            payment.razorpayQrId,

          imageUrl:
            payment.qrImageUrl,

          shortUrl:
            payment.qrShortUrl,
        },

        status:
          payment.status,
      });
    }

    /* =================================================
       CREATE RAZORPAY QR
       ================================================= */

    const qr =
      await createDynamicQR({
        amount:
          order.totalAmount,

        orderId:
          order.orderId,

        buyerName:
          order.buyerName,

        buyerEmail:
          order.buyerEmail,

        buyerMobile:
          order.buyerMobile,
      });

    /* =================================================
       CREATE PAYMENT RECORD
       ================================================= */

    if (!payment) {
      payment =
        new Payment({
          order:
            order._id,

          orderId:
            order.orderId,

          buyer:
            order.buyer,

          subtotal:
            order.subtotal,

          deliveryCharge:
            order.deliveryCharge,

          platformFee:
            order.discount || 0,

          customerAmount:
            order.totalAmount,
        });
    }

    payment.razorpayQrId =
      qr.id;

    payment.qrImageUrl =
      qr.image_url || "";

    payment.qrShortUrl =
      qr.image_url || "";

    payment.status =
      "PENDING";

    payment.customerAmount =
      order.totalAmount;

    await payment.save();

    /* =================================================
       SAVE QR DETAILS IN ORDER

       We use the existing paymentProof field only
       as a compatibility field. The real payment
       record remains in Payment.
       ================================================= */

    order.paymentStatus =
      "PENDING";

    await order.save();

    return res.status(201).json({
      success: true,

      paymentId:
        payment._id,

      orderId:
        order.orderId,

      amount:
        order.totalAmount,

      currency:
        "INR",

      qr: {
        id:
          qr.id,

        imageUrl:
          qr.image_url,

        shortUrl:
          qr.image_url,
      },

      status:
        payment.status,
    });
  } catch (error) {
    console.error(
      "CREATE PAYMENT QR ERROR:",
      error.response?.data ||
        error
    );

    return res.status(500).json({
      success: false,

      message:
        error.response?.data?.error
          ?.description ||
        error.message ||
        "Unable to create payment QR.",
    });
  }
}

/* =====================================================
   CHECK PAYMENT
   ===================================================== */

async function checkPayment(
  req,
  res
) {
  try {
    const userId =
      getUserId(req);

    const order =
      await Order.findOne({
        orderId:
          req.params.orderId,
      });

    if (!order) {
      return res.status(404).json({
        success: false,
        message:
          "Order not found.",
      });
    }

    if (
      String(
        order.buyer
      ) !==
      String(userId)
    ) {
      return res.status(403).json({
        success: false,
        message:
          "Unauthorized.",
      });
    }

    const payment =
      await Payment.findOne({
        order:
          order._id,
      });

    if (!payment) {
      return res.status(404).json({
        success: false,
        message:
          "Payment has not been created.",
      });
    }

    const qr =
      await fetchQR(
        payment.razorpayQrId
      );

    if (
      qr.status ===
      "closed" &&
      Number(
        qr.payments_amount_received ||
          0
      ) > 0
    ) {
      payment.status =
        "CAPTURED";

      await payment.save();

      order.paymentStatus =
        "PAID";

      order.paymentCompletedAt =
        new Date();

      await order.save();
    }

    return res.json({
      success: true,

      status:
        payment.status,

      paymentStatus:
        order.paymentStatus,

      amount:
        order.totalAmount,

      receivedAmount:
        Number(
          qr.payments_amount_received ||
            0
        ) / 100,

      qrStatus:
        qr.status,
    });
  } catch (error) {
    console.error(
      "CHECK PAYMENT ERROR:",
      error.response?.data ||
        error
    );

    return res.status(500).json({
      success: false,

      message:
        error.response?.data?.error
          ?.description ||
        error.message ||
        "Unable to check payment.",
    });
  }
}

/* =====================================================
   PROCESS SELLER PAYOUTS
   ===================================================== */

async function processSellerPayouts(
  payment
) {
  const order =
    await Order.findById(
      payment.order
    );

  if (!order) {
    throw new Error(
      "Order for payment not found."
    );
  }

  /* =================================================
     GROUP PRODUCTS BY SELLER
     ================================================= */

  const sellerMap =
    new Map();

  for (
    const item of order.items
  ) {
    const sellerId =
      String(
        item.seller
      );

    if (
      !sellerMap.has(
        sellerId
      )
    ) {
      sellerMap.set(
        sellerId,
        {
          seller:
            item.seller,

          sellerName:
            item.sellerName ||
            "Seller",

          productAmount:
            0,

          items: [],
        }
      );
    }

    const sellerData =
      sellerMap.get(
        sellerId
      );

    sellerData.productAmount +=
      Number(
        item.total || 0
      );

    sellerData.items.push(
      item
    );
  }

  const sellerGroups =
    Array.from(
      sellerMap.values()
    );

  /* =================================================
     DELIVERY ALLOCATION

     Delivery is collected from customer.
     Here it is retained by platform/admin.

     If you want delivery shared with sellers,
     change this rule.
     ================================================= */

  const deliveryCharge =
    Number(
      order.deliveryCharge ||
        0
    );

  /* =================================================
     PLATFORM CHARGE

     Change this to your actual marketplace
     commission rule.

     Here:
     PLATFORM_FEE environment variable,
     capped so seller never becomes negative.
     ================================================= */

  const configuredFee =
    Number(
      process.env.PLATFORM_FEE ||
        50
    );

  const platformFee =
    Math.max(
      0,
      Math.min(
        configuredFee,
        Number(
          order.subtotal ||
            0
        )
      )
    );

  /* =================================================
     SELLER PAYOUT TOTAL
     ================================================= */

  const totalProductAmount =
    sellerGroups.reduce(
      (
        total,
        seller
      ) =>
        total +
        seller.productAmount,
      0
    );

  /*
   * Platform fee is deducted from the seller side
   * proportionally across sellers.
   */

  const payoutCandidates =
    [];

  for (
    const seller of sellerGroups
  ) {
    const sellerShare =
      totalProductAmount >
      0
        ? seller.productAmount /
          totalProductAmount
        : 0;

    const sellerPlatformFee =
      platformFee *
      sellerShare;

    const payoutAmount =
      Math.max(
        0,
        seller.productAmount -
          sellerPlatformFee
      );

    payoutCandidates.push({
      seller:
        seller.seller,

      sellerName:
        seller.sellerName,

      productAmount:
        seller.productAmount,

      deliveryShare:
        0,

      platformFee:
        sellerPlatformFee,

      payoutAmount,
    });
  }

  /* =================================================
     GET SELLER LINKED ACCOUNTS
     ================================================= */

  const transfers = [];

  const payoutRecords = [];

  for (
    const payout of payoutCandidates
  ) {
    const seller =
      await User.findById(
        payout.seller
      );

    if (!seller) {
      continue;
    }

    const linkedAccountId =
      seller.razorpayLinkedAccountId;

    if (
      !linkedAccountId ||
      seller.payoutEnabled !==
        true
    ) {
      console.warn(
        `Seller ${seller._id} does not have an active Razorpay Linked Account.`
      );

      payoutRecords.push({
        ...payout,

        linkedAccountId:
          linkedAccountId || "",

        transferStatus:
          "FAILED",
      });

      continue;
    }

    transfers.push({
      account:
        linkedAccountId,

      amount:
        payout.payoutAmount,

      notes: {
        order_id:
          order.orderId,

        seller_id:
          String(
            seller._id
          ),
      },
    });

    payoutRecords.push({
      ...payout,

      linkedAccountId,

      transferStatus:
        "PENDING",
    });
  }

  /* =================================================
     CREATE ROUTE TRANSFERS
     ================================================= */

  if (
    transfers.length === 0
  ) {
    payment.payouts =
      payoutRecords;

    await payment.save();

    return payment;
  }

  const transferResponse =
    await createTransfersFromPayment(
      payment.razorpayPaymentId,
      transfers
    );

  /* =================================================
     MAP TRANSFERS
     ================================================= */

  const transferItems =
    transferResponse.items ||
    [];

  for (
    let i = 0;
    i <
    transferItems.length;
    i++
  ) {
    const transfer =
      transferItems[i];

    const recipient =
      transfer.recipient;

    const payout =
      payoutRecords.find(
        (item) =>
          item.linkedAccountId ===
          recipient
      );

    if (payout) {
      payout.transferId =
        transfer.id;

      payout.transferStatus =
        transfer.status ===
        "processed"
          ? "PROCESSED"
          : "PENDING";

      if (
        transfer.status ===
        "processed"
      ) {
        payout.transferredAt =
          new Date();
      }
    }
  }

  payment.payouts =
    payoutRecords;

  await payment.save();

  return payment;
}

/* =====================================================
   WEBHOOK
   ===================================================== */

async function webhook(
  req,
  res
) {
  try {
    const signature =
      req.headers[
        "x-razorpay-signature"
      ];

    if (
      !signature
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Missing Razorpay webhook signature.",
      });
    }

    const expectedSignature =
      crypto
        .createHmac(
          "sha256",
          process.env
            .RAZORPAY_WEBHOOK_SECRET
        )
        .update(
          req.rawBody ||
            JSON.stringify(
              req.body
            )
        )
        .digest("hex");

    if (
      signature !==
      expectedSignature
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Invalid webhook signature.",
      });
    }

    const event =
      req.body.event;

    /* =================================================
       QR PAYMENT CAPTURED
       ================================================= */

    if (
      event ===
        "qr_code.credited" ||
      event ===
        "payment.captured"
    ) {
      const paymentEntity =
        req.body.payload
          ?.payment
          ?.entity;

      const qrEntity =
        req.body.payload
          ?.qr_code
          ?.entity;

      const razorpayPaymentId =
        paymentEntity?.id ||
        "";

      const razorpayQrId =
        qrEntity?.id ||
        paymentEntity?.qr_code_id ||
        "";

      if (
        !razorpayPaymentId
      ) {
        return res.json({
          success: true,
          message:
            "Webhook received without payment ID.",
        });
      }

      let payment = null;

      if (
        razorpayQrId
      ) {
        payment =
          await Payment.findOne({
            razorpayQrId,
          });
      }

      if (
        !payment
      ) {
        payment =
          await Payment.findOne({
            razorpayPaymentId,
          });
      }

      if (
        !payment
      ) {
        return res.json({
          success: true,
          message:
            "Payment record not found yet.",
        });
      }

      /* ===============================================
         IDEMPOTENCY
         =============================================== */

      if (
        payment.status ===
        "CAPTURED"
      ) {
        return res.json({
          success: true,
          message:
            "Payment already processed.",
        });
      }

      /* ===============================================
         UPDATE PAYMENT
         =============================================== */

      payment.status =
        "CAPTURED";

      payment.razorpayPaymentId =
        razorpayPaymentId;

      await payment.save();

      /* ===============================================
         UPDATE ORDER
         =============================================== */

      const order =
        await Order.findById(
          payment.order
        );

      if (order) {
        order.paymentStatus =
          "PAID";

        order.paymentCompletedAt =
          new Date();

        await order.save();
      }

      /* ===============================================
         AUTOMATIC SELLER PAYOUT
         =============================================== */

      try {
        await processSellerPayouts(
          payment
        );
      } catch (
        payoutError
      ) {
        console.error(
          "AUTOMATIC PAYOUT ERROR:",
          payoutError.response
            ?.data ||
            payoutError.message
        );

        /*
         * Payment remains captured.
         * Payout remains pending/failed and can
         * be reconciled from admin.
         */
      }
    }

    /* =================================================
       TRANSFER PROCESSED
       ================================================= */

    if (
      event ===
      "transfer.processed"
    ) {
      const transfer =
        req.body.payload
          ?.transfer
          ?.entity;

      if (
        transfer?.id
      ) {
        await Payment.updateOne(
          {
            "payouts.transferId":
              transfer.id,
          },
          {
            $set: {
              "payouts.$.transferStatus":
                "PROCESSED",

              "payouts.$.transferredAt":
                new Date(),
            },
          }
        );
      }
    }

    return res.json({
      success: true,
    });
  } catch (error) {
    console.error(
      "RAZORPAY WEBHOOK ERROR:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Webhook processing failed.",
    });
  }
}

module.exports = {
  createPaymentQR,

  checkPayment,

  webhook,
};