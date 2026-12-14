import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import Sidebar from "../../components/seller/Sidebar";
import Navbar from "../../components/seller/Navbar";
import api from "../../services/api";

import "../../Styles/seller/SellerWalletNew.css";

function SellerWallet() {
  const navigate = useNavigate();

  const [wallet, setWallet] = useState({
    availableBalance: 0,
    totalEarnings: 0,
    pendingBalance: 0,
    totalWithdrawn: 0,
  });

  const [transactions, setTransactions] = useState([]);
  const [bankAccount, setBankAccount] = useState(null);

  const [loading, setLoading] = useState(true);
  const [withdrawModal, setWithdrawModal] = useState(false);
  const [bankModal, setBankModal] = useState(false);

  const [withdrawAmount, setWithdrawAmount] = useState("");
  const [saving, setSaving] = useState(false);

  const [bankForm, setBankForm] = useState({
    accountHolderName: "",
    bankName: "",
    accountNumber: "",
    ifscCode: "",
    upiId: "",
  });

  /* =====================================================
     LOAD WALLET
  ===================================================== */

  useEffect(() => {
    loadWallet();
  }, []);

  const loadWallet = async () => {
    try {
      setLoading(true);

      const walletResponse = await api.get("/wallet");

      const walletData =
        walletResponse.data?.wallet ||
        walletResponse.data ||
        {};

      setWallet({
        availableBalance: Number(
          walletData.availableBalance ??
          walletData.balance ??
          0
        ),

        totalEarnings: Number(
          walletData.totalEarnings ??
          walletData.totalEarned ??
          0
        ),

        pendingBalance: Number(
          walletData.pendingBalance ??
          walletData.pending ??
          0
        ),

        totalWithdrawn: Number(
          walletData.totalWithdrawn ??
          walletData.withdrawn ??
          0
        ),
      });

      setBankAccount(
        walletData.bankAccount ||
        walletData.bankDetails ||
        null
      );

      try {
        const transactionResponse =
          await api.get("/wallet/transactions");

        const transactionData =
          transactionResponse.data?.transactions ||
          transactionResponse.data ||
          [];

        setTransactions(
          Array.isArray(transactionData)
            ? transactionData
            : []
        );
      } catch (transactionError) {
        console.error(
          "Transaction loading error:",
          transactionError
        );

        setTransactions([]);
      }
    } catch (error) {
      console.error(
        "Wallet loading error:",
        error
      );

      setWallet({
        availableBalance: 0,
        totalEarnings: 0,
        pendingBalance: 0,
        totalWithdrawn: 0,
      });

      setTransactions([]);
    } finally {
      setLoading(false);
    }
  };

  /* =====================================================
     FORMAT MONEY
  ===================================================== */

  const money = (value) => {
    return `₹${Number(value || 0).toLocaleString(
      "en-IN",
      {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }
    )}`;
  };

  /* =====================================================
     WITHDRAW
  ===================================================== */

  const handleWithdraw = async () => {
    const amount = Number(withdrawAmount);

    if (!amount || amount <= 0) {
      alert("Enter a valid withdrawal amount.");
      return;
    }

    if (amount > wallet.availableBalance) {
      alert(
        "Withdrawal amount cannot be greater than your available balance."
      );
      return;
    }

    if (!bankAccount) {
      alert(
        "Please add your payout bank account first."
      );

      setWithdrawModal(false);
      setBankModal(true);

      return;
    }

    try {
      setSaving(true);

      await api.post("/wallet/withdraw", {
        amount,
      });

      alert(
        "Withdrawal request submitted successfully."
      );

      setWithdrawAmount("");
      setWithdrawModal(false);

      loadWallet();
    } catch (error) {
      console.error(error);

      alert(
        error.response?.data?.message ||
        "Unable to process withdrawal."
      );
    } finally {
      setSaving(false);
    }
  };

  /* =====================================================
     BANK
  ===================================================== */

  const handleBankChange = (event) => {
    const { name, value } = event.target;

    setBankForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const openBankModal = () => {
    if (bankAccount) {
      setBankForm({
        accountHolderName:
          bankAccount.accountHolderName || "",

        bankName:
          bankAccount.bankName || "",

        accountNumber:
          bankAccount.accountNumber || "",

        ifscCode:
          bankAccount.ifscCode || "",

        upiId:
          bankAccount.upiId || "",
      });
    } else {
      setBankForm({
        accountHolderName: "",
        bankName: "",
        accountNumber: "",
        ifscCode: "",
        upiId: "",
      });
    }

    setBankModal(true);
  };

  const saveBankAccount = async () => {
    if (
      !bankForm.accountHolderName ||
      !bankForm.bankName ||
      !bankForm.accountNumber ||
      !bankForm.ifscCode
    ) {
      alert(
        "Please fill all required bank details."
      );
      return;
    }

    try {
      setSaving(true);

      const response = await api.put(
        "/wallet/bank",
        bankForm
      );

      const savedAccount =
        response.data?.bankAccount ||
        response.data?.bankDetails ||
        bankForm;

      setBankAccount(savedAccount);

      setBankModal(false);

      alert(
        "Bank account saved successfully."
      );
    } catch (error) {
      console.error(error);

      alert(
        error.response?.data?.message ||
        "Unable to save bank account."
      );
    } finally {
      setSaving(false);
    }
  };

  /* =====================================================
     TRANSACTION HELPERS
  ===================================================== */

  const isCredit = (transaction) => {
    return (
      transaction.type === "credit" ||
      transaction.transactionType === "credit" ||
      transaction.type === "earning"
    );
  };

  const transactionTitle = (transaction) => {
    return (
      transaction.description ||
      transaction.title ||
      transaction.reason ||
      "Wallet transaction"
    );
  };

  const transactionDate = (transaction) => {
    if (!transaction.createdAt) {
      return "Recent";
    }

    return new Date(
      transaction.createdAt
    ).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div className="seller-wallet-page">

      {/* =================================================
          SIDEBAR
      ================================================= */}

      <aside className="seller-wallet-sidebar">
        <Sidebar />
      </aside>

      {/* =================================================
          MAIN APPLICATION
      ================================================= */}

      <section className="seller-wallet-application">

        {/* NAVBAR */}

        <header className="seller-wallet-navbar">
          <Navbar />
        </header>

        {/* PAGE */}

        <main className="seller-wallet-main">

          {/* =================================================
              PAGE HEADER
          ================================================= */}

          <div className="seller-wallet-page-header">

            <div>
              <div className="seller-wallet-breadcrumb">
                Seller Panel / Wallet
              </div>

              <h1>
                Seller Wallet
              </h1>

              <p>
                Manage earnings, payouts and
                transaction activity.
              </p>
            </div>

            <button
              className="seller-wallet-refresh"
              onClick={loadWallet}
            >
              <span>↻</span>
              Refresh
            </button>

          </div>

          {/* =================================================
              BALANCE SECTION
          ================================================= */}

          <section className="seller-wallet-balance-grid">

            {/* AVAILABLE */}

            <div className="seller-wallet-balance-card available">

              <div className="seller-wallet-card-icon green">
                ₹
              </div>

              <div className="seller-wallet-card-content">

                <span>
                  Available Balance
                </span>

                <strong>
                  {money(
                    wallet.availableBalance
                  )}
                </strong>

                <small>
                  Ready for withdrawal
                </small>

                <button
                  className="seller-wallet-withdraw"
                  disabled={
                    wallet.availableBalance <= 0
                  }
                  onClick={() =>
                    setWithdrawModal(true)
                  }
                >
                  ↓ Withdraw Money
                </button>

              </div>

            </div>

            {/* TOTAL EARNINGS */}

            <div className="seller-wallet-balance-card">

              <div className="seller-wallet-card-icon blue">
                ₹
              </div>

              <div className="seller-wallet-card-content">

                <span>
                  Total Earnings
                </span>

                <strong>
                  {money(
                    wallet.totalEarnings
                  )}
                </strong>

                <small>
                  Lifetime seller earnings
                </small>

              </div>

            </div>

            {/* PENDING */}

            <div className="seller-wallet-balance-card">

              <div className="seller-wallet-card-icon orange">
                ◷
              </div>

              <div className="seller-wallet-card-content">

                <span>
                  Pending Settlement
                </span>

                <strong>
                  {money(
                    wallet.pendingBalance
                  )}
                </strong>

                <small>
                  Awaiting order settlement
                </small>

              </div>

            </div>

            {/* WITHDRAWN */}

            <div className="seller-wallet-balance-card">

              <div className="seller-wallet-card-icon purple">
                ↓
              </div>

              <div className="seller-wallet-card-content">

                <span>
                  Total Withdrawn
                </span>

                <strong>
                  {money(
                    wallet.totalWithdrawn
                  )}
                </strong>

                <small>
                  Successfully paid out
                </small>

              </div>

            </div>

          </section>

          {/* =================================================
              CONTENT GRID
          ================================================= */}

          <section className="seller-wallet-content-grid">

            {/* =================================================
                LEFT COLUMN
            ================================================= */}

            <div className="seller-wallet-left-column">

              {/* TRANSACTIONS */}

              <section className="seller-wallet-panel">

                <div className="seller-wallet-panel-header">

                  <div>
                    <h2>
                      Transaction History
                    </h2>

                    <p>
                      Recent wallet activity
                    </p>
                  </div>

                  <span className="seller-wallet-count">
                    {transactions.length}
                  </span>

                </div>

                {loading ? (

                  <div className="seller-wallet-empty">

                    <div className="seller-wallet-spinner">
                      ↻
                    </div>

                    <h3>
                      Loading transactions...
                    </h3>

                  </div>

                ) : transactions.length === 0 ? (

                  <div className="seller-wallet-empty">

                    <div className="seller-wallet-empty-icon">
                      ₹
                    </div>

                    <h3>
                      No transactions yet
                    </h3>

                    <p>
                      Completed orders, fees and
                      withdrawals will appear here.
                    </p>

                  </div>

                ) : (

                  <div className="seller-wallet-transactions">

                    {transactions.map(
                      (transaction, index) => {

                        const credit =
                          isCredit(transaction);

                        return (
                          <div
                            className="seller-wallet-transaction"
                            key={
                              transaction._id ||
                              index
                            }
                          >

                            <div
                              className={
                                credit
                                  ? "seller-wallet-transaction-icon credit"
                                  : "seller-wallet-transaction-icon debit"
                              }
                            >
                              {credit
                                ? "+"
                                : "−"}
                            </div>

                            <div className="seller-wallet-transaction-info">

                              <strong>
                                {transactionTitle(
                                  transaction
                                )}
                              </strong>

                              <span>
                                {transactionDate(
                                  transaction
                                )}
                              </span>

                            </div>

                            <div className="seller-wallet-transaction-amount">

                              <strong
                                className={
                                  credit
                                    ? "credit-text"
                                    : "debit-text"
                                }
                              >
                                {credit
                                  ? "+"
                                  : "−"}

                                {money(
                                  transaction.amount
                                )}
                              </strong>

                              <span>
                                {transaction.status ||
                                  "Completed"}
                              </span>

                            </div>

                          </div>
                        );
                      }
                    )}

                  </div>

                )}

              </section>

              {/* LAST PAYOUT */}

              <section className="seller-wallet-panel">

                <div className="seller-wallet-panel-header">

                  <div>
                    <h2>
                      Last Payout
                    </h2>

                    <p>
                      Most recent withdrawal
                    </p>
                  </div>

                  <span className="seller-wallet-payout-icon">
                    ↓
                  </span>

                </div>

                <div className="seller-wallet-last-payout">

                  {wallet.totalWithdrawn > 0 ? (
                    <>
                      <strong>
                        {money(
                          wallet.totalWithdrawn
                        )}
                      </strong>

                      <p>
                        Total amount successfully
                        paid to your payout account.
                      </p>
                    </>
                  ) : (
                    <>
                      <strong>
                        No payouts yet
                      </strong>

                      <p>
                        Your first successful
                        withdrawal will appear here.
                      </p>
                    </>
                  )}

                </div>

              </section>

            </div>

            {/* =================================================
                RIGHT COLUMN
            ================================================= */}

            <div className="seller-wallet-right-column">

              {/* PAYOUT ACCOUNT */}

              <section className="seller-wallet-panel">

                <div className="seller-wallet-panel-header">

                  <div>
                    <h2>
                      Payout Account
                    </h2>

                    <p>
                      Bank account for withdrawals
                    </p>
                  </div>

                  <span className="seller-wallet-bank-icon">
                    ▣
                  </span>

                </div>

                {!bankAccount ? (

                  <div className="seller-wallet-bank-empty">

                    <div className="seller-wallet-bank-empty-icon">
                      ▣
                    </div>

                    <h3>
                      Bank account not added
                    </h3>

                    <p>
                      Add a verified bank account
                      to receive your seller payouts.
                    </p>

                    <button
                      className="seller-wallet-primary-button"
                      onClick={openBankModal}
                    >
                      + Add Bank Account
                    </button>

                  </div>

                ) : (

                  <div className="seller-wallet-bank-details">

                    <div className="seller-wallet-bank-heading">

                      <div className="seller-wallet-bank-avatar">
                        ₹
                      </div>

                      <div>
                        <strong>
                          {bankAccount.bankName}
                        </strong>

                        <span>
                          Verified payout account
                        </span>
                      </div>

                      <b>
                        ✓
                      </b>

                    </div>

                    <div className="seller-wallet-bank-info">

                      <div>
                        <small>
                          Account Holder
                        </small>

                        <strong>
                          {
                            bankAccount.accountHolderName
                          }
                        </strong>
                      </div>

                      <div>
                        <small>
                          Account Number
                        </small>

                        <strong>
                          ****{" "}
                          {String(
                            bankAccount.accountNumber ||
                              ""
                          ).slice(-4)}
                        </strong>
                      </div>

                      <div>
                        <small>
                          IFSC Code
                        </small>

                        <strong>
                          {
                            bankAccount.ifscCode
                          }
                        </strong>
                      </div>

                    </div>

                    <button
                      className="seller-wallet-edit-bank"
                      onClick={openBankModal}
                    >
                      Edit Bank Account
                    </button>

                  </div>

                )}

              </section>

              {/* SECURITY */}

              <section className="seller-wallet-security">

                <div className="seller-wallet-security-icon">
                  ✓
                </div>

                <div>
                  <strong>
                    Secure Payouts
                  </strong>

                  <p>
                    Your bank information is
                    protected and used only for
                    seller settlements.
                  </p>
                </div>

              </section>

              {/* WALLET INFORMATION */}

              <section className="seller-wallet-info-panel">

                <h3>
                  Wallet Information
                </h3>

                <div>
                  <span>
                    Available for withdrawal
                  </span>

                  <strong>
                    {money(
                      wallet.availableBalance
                    )}
                  </strong>
                </div>

                <div>
                  <span>
                    Pending settlement
                  </span>

                  <strong>
                    {money(
                      wallet.pendingBalance
                    )}
                  </strong>
                </div>

                <div>
                  <span>
                    Total withdrawn
                  </span>

                  <strong>
                    {money(
                      wallet.totalWithdrawn
                    )}
                  </strong>
                </div>

              </section>

            </div>

          </section>

        </main>

      </section>

      {/* =====================================================
          WITHDRAW MODAL
      ===================================================== */}

      {withdrawModal && (

        <div className="seller-wallet-modal-overlay">

          <div className="seller-wallet-modal">

            <div className="seller-wallet-modal-header">

              <div>
                <h2>
                  Withdraw Money
                </h2>

                <p>
                  Transfer your available balance
                  to your payout account.
                </p>
              </div>

              <button
                onClick={() =>
                  setWithdrawModal(false)
                }
              >
                ×
              </button>

            </div>

            <div className="seller-wallet-modal-balance">

              <span>
                Available Balance
              </span>

              <strong>
                {money(
                  wallet.availableBalance
                )}
              </strong>

            </div>

            <label>
              Withdrawal Amount
            </label>

            <div className="seller-wallet-amount-input">

              <span>
                ₹
              </span>

              <input
                type="number"
                min="1"
                max={
                  wallet.availableBalance
                }
                value={withdrawAmount}
                onChange={(event) =>
                  setWithdrawAmount(
                    event.target.value
                  )
                }
                placeholder="Enter amount"
              />

            </div>

            <button
              className="seller-wallet-confirm"
              onClick={handleWithdraw}
              disabled={saving}
            >
              {saving
                ? "Processing..."
                : "Confirm Withdrawal"}
            </button>

          </div>

        </div>

      )}

      {/* =====================================================
          BANK MODAL
      ===================================================== */}

      {bankModal && (

        <div className="seller-wallet-modal-overlay">

          <div className="seller-wallet-modal bank">

            <div className="seller-wallet-modal-header">

              <div>
                <h2>
                  {bankAccount
                    ? "Update Bank Account"
                    : "Add Bank Account"}
                </h2>

                <p>
                  Enter your payout account details.
                </p>
              </div>

              <button
                onClick={() =>
                  setBankModal(false)
                }
              >
                ×
              </button>

            </div>

            <div className="seller-wallet-bank-form">

              <div>
                <label>
                  Account Holder Name *
                </label>

                <input
                  name="accountHolderName"
                  value={
                    bankForm.accountHolderName
                  }
                  onChange={
                    handleBankChange
                  }
                  placeholder="Enter account holder name"
                />
              </div>

              <div>
                <label>
                  Bank Name *
                </label>

                <input
                  name="bankName"
                  value={
                    bankForm.bankName
                  }
                  onChange={
                    handleBankChange
                  }
                  placeholder="Enter bank name"
                />
              </div>

              <div>
                <label>
                  Account Number *
                </label>

                <input
                  name="accountNumber"
                  value={
                    bankForm.accountNumber
                  }
                  onChange={
                    handleBankChange
                  }
                  placeholder="Enter account number"
                />
              </div>

              <div>
                <label>
                  IFSC Code *
                </label>

                <input
                  name="ifscCode"
                  value={
                    bankForm.ifscCode
                  }
                  onChange={
                    handleBankChange
                  }
                  placeholder="Enter IFSC code"
                />
              </div>

              <div className="full">
                <label>
                  UPI ID
                </label>

                <input
                  name="upiId"
                  value={
                    bankForm.upiId
                  }
                  onChange={
                    handleBankChange
                  }
                  placeholder="example@upi"
                />
              </div>

            </div>

            <div className="seller-wallet-modal-actions">

              <button
                className="seller-wallet-cancel"
                onClick={() =>
                  setBankModal(false)
                }
              >
                Cancel
              </button>

              <button
                className="seller-wallet-save"
                onClick={
                  saveBankAccount
                }
                disabled={saving}
              >
                {saving
                  ? "Saving..."
                  : "Save Account"}
              </button>

            </div>

          </div>

        </div>

      )}

    </div>
  );
}

export default SellerWallet;