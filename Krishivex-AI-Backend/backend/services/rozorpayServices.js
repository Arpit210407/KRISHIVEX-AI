const axios = require("axios");

const RAZORPAY_BASE_URL =
  "https://api.razorpay.com/v1";

function getAuth() {
  if (
    !process.env.RAZORPAY_KEY_ID ||
    !process.env.RAZORPAY_KEY_SECRET
  ) {
    throw new Error(
      "Razorpay API credentials are missing."
    );
  }

  return {
    username:
      process.env.RAZORPAY_KEY_ID,

    password:
      process.env.RAZORPAY_KEY_SECRET,
  };
}

/* =====================================================
   CREATE ADMIN DYNAMIC QR
   ===================================================== */

async function createDynamicQR({
  amount,
  orderId,
  buyerName,
  buyerEmail,
  buyerMobile,
}) {
  const amountPaise =
    Math.round(
      Number(amount) * 100
    );

  if (
    !Number.isFinite(
      amountPaise
    ) ||
    amountPaise < 100
  ) {
    throw new Error(
      "Payment amount must be at least ₹1."
    );
  }

  const payload = {
    type: "upi_qr",

    name:
      "KrishiMitra Marketplace",

    usage:
      "single_use",

    fixed_amount: true,

    payment_amount:
      amountPaise,

    description:
      `Order ${orderId}`,

    close_by:
      Math.floor(
        Date.now() / 1000
      ) +
      60 * 60,

    notes: {
      order_id: orderId,
      buyer_name:
        buyerName || "",
      buyer_email:
        buyerEmail || "",
      buyer_mobile:
        buyerMobile || "",
    },
  };

  const response =
    await axios.post(
      `${RAZORPAY_BASE_URL}/payments/qr_codes`,
      payload,
      {
        auth: getAuth(),

        headers: {
          "Content-Type":
            "application/json",
        },

        timeout: 15000,
      }
    );

  return response.data;
}

/* =====================================================
   FETCH QR
   ===================================================== */

async function fetchQR(
  qrId
) {
  const response =
    await axios.get(
      `${RAZORPAY_BASE_URL}/payments/qr_codes/${qrId}`,
      {
        auth: getAuth(),
        timeout: 15000,
      }
    );

  return response.data;
}

/* =====================================================
   CLOSE QR
   ===================================================== */

async function closeQR(
  qrId
) {
  const response =
    await axios.post(
      `${RAZORPAY_BASE_URL}/payments/qr_codes/${qrId}/close`,
      {},
      {
        auth: getAuth(),
        timeout: 15000,
      }
    );

  return response.data;
}

/* =====================================================
   CREATE SELLER TRANSFERS
   ===================================================== */

async function createTransfersFromPayment(
  paymentId,
  transfers
) {
  if (
    !paymentId
  ) {
    throw new Error(
      "Razorpay payment ID is required."
    );
  }

  if (
    !Array.isArray(
      transfers
    ) ||
    transfers.length === 0
  ) {
    return {
      items: [],
    };
  }

  const formattedTransfers =
    transfers.map(
      (item) => ({
        account:
          item.account,

        amount:
          Math.round(
            Number(
              item.amount
            ) * 100
          ),

        currency:
          "INR",

        notes:
          item.notes || {},

        linked_account_notes:
          [
            "order_id",
          ],

        on_hold:
          false,
      })
    );

  const response =
    await axios.post(
      `${RAZORPAY_BASE_URL}/payments/${paymentId}/transfers`,
      {
        transfers:
          formattedTransfers,
      },
      {
        auth: getAuth(),

        headers: {
          "Content-Type":
            "application/json",
        },

        timeout: 15000,
      }
    );

  return response.data;
}

module.exports = {
  createDynamicQR,

  fetchQR,

  closeQR,

  createTransfersFromPayment,
};