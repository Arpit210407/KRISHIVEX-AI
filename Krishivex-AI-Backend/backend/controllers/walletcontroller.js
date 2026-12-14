const Wallet = require("../models/Wallet");
const WalletTransaction = require("../models/WalletTransaction");
const Withdrawal = require("../models/Withdrawal");
const Order = require("../models/Order");

const COMMISSION = 5;
const GST = 18;

exports.getWallet = async (req, res) => {
    try {

        const sellerId = req.user.id;

        let wallet = await Wallet.findOne({
            seller: sellerId,
        });

        if (!wallet) {

            wallet = await Wallet.create({
                seller: sellerId,
            });

        }

        const deliveredOrders = await Order.find({
            seller: sellerId,
            status: "Delivered",
        }).sort({
            createdAt: -1,
        });

        let today = 0;
        let week = 0;
        let month = 0;

        const todayDate = new Date();

        const weekAgo = new Date();
        weekAgo.setDate(todayDate.getDate() - 7);

        const monthAgo = new Date();
        monthAgo.setMonth(todayDate.getMonth() - 1);

        let lifetime = 0;

        const transactions = [];

        for (const order of deliveredOrders) {

            const commission =
                order.totalAmount * COMMISSION / 100;

            const gst =
                commission * GST / 100;

            const net =
                order.totalAmount -
                commission -
                gst;

            lifetime += net;

            if (order.createdAt >= monthAgo)
                month += net;

            if (order.createdAt >= weekAgo)
                week += net;

            if (
                order.createdAt.toDateString() ===
                todayDate.toDateString()
            )
                today += net;

            transactions.push({

                _id: order._id,

                orderId: order._id,

                createdAt: order.createdAt,

                customer: order.shippingAddress.fullName,

                type: "Credit",

                status: "Completed",

                grossAmount: order.totalAmount,

                commission,

                gst,

                netAmount: net,

            });

        }

        wallet.lifetimeEarnings = lifetime;

        wallet.availableBalance =
            lifetime -
            wallet.totalWithdrawn;

        await wallet.save();

        const withdrawals =
            await Withdrawal.find({
                seller: sellerId,
            }).sort({
                createdAt: -1,
            });

        res.json({

            success: true,

            wallet,

            recentTransactions: transactions,

            withdrawals,

            todayEarnings: today,

            weekEarnings: week,

            monthEarnings: month,

            totalOrders:
                deliveredOrders.length,

            averageOrder:
                deliveredOrders.length
                    ? Math.round(
                          deliveredOrders.reduce(
                              (a, b) =>
                                  a + b.totalAmount,
                              0
                          ) /
                              deliveredOrders.length
                      )
                    : 0,

        });

    } catch (err) {

        console.log(err);

        res.status(500).json({

            success: false,

            message: err.message,

        });

    }

};
// ===============================
// Get Transactions
// ===============================

exports.getTransactions = async (req, res) => {
  try {
    const transactions = await WalletTransaction.find({
      seller: req.user.id,
    }).sort({ createdAt: -1 });

    res.json({
      success: true,
      transactions,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

// ===============================
// Withdraw Money
// ===============================

exports.withdrawMoney = async (req, res) => {
  try {
    const { amount } = req.body;

    const wallet = await Wallet.findOne({
      seller: req.user.id,
    });

    if (!wallet) {
      return res.status(404).json({
        success: false,
        message: "Wallet not found",
      });
    }

    if (amount > wallet.availableBalance) {
      return res.status(400).json({
        success: false,
        message: "Insufficient balance",
      });
    }

    wallet.availableBalance -= amount;
    wallet.totalWithdrawn += amount;

    await wallet.save();

    const withdrawal = await Withdrawal.create({
      seller: req.user.id,
      amount,
      status: "Pending",
    });

    res.json({
      success: true,
      withdrawal,
    });

  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

// ===============================
// Update Bank Details
// ===============================

exports.updateBank = async (req, res) => {
  try {

    const wallet = await Wallet.findOne({
      seller: req.user.id,
    });

    if (!wallet) {
      return res.status(404).json({
        success: false,
        message: "Wallet not found",
      });
    }

    wallet.bankDetails = req.body;

    await wallet.save();

    res.json({
      success: true,
      wallet,
    });

  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};