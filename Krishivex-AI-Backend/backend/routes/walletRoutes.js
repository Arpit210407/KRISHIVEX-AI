const express = require("express");
const router = express.Router();

const walletController = require("../controllers/walletController");
const {auth} = require("../middleware/auth");

// Seller Wallet
router.get("/", auth, walletController.getWallet);

// Transactions
router.get(
  "/transactions",
  auth,
  walletController.getTransactions
);

// Withdrawal
router.post(
  "/withdraw",
  auth,
  walletController.withdrawMoney
);

// Bank Details
router.put(
  "/bank",
  auth,
  walletController.updateBank
);

module.exports = router;