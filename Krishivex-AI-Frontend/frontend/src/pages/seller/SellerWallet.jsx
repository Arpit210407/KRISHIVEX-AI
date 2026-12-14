import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Wallet as WalletIcon,
  IndianRupee,
  Clock3,
  ArrowDownToLine,
  Building2,
  CreditCard,
  RefreshCw,
  Plus,
  CheckCircle2,
  AlertCircle,
  ReceiptText,
  ChevronRight,
  X,
} from "lucide-react";

import Sidebar from "../../components/seller/Sidebar";
import Navbar from "../../components/seller/Navbar";
import api from "../../services/api";

import "../../Styles/seller/SellerWallet.css";

function SellerWallet() {
  const navigate = useNavigate();

  // =========================================================
  // STATE
  // =========================================================

  const [wallet, setWallet] = useState({
    availableBalance: 0,
    lifetimeEarnings: 0,
    awaitingSettlement: 0,
    totalWithdrawn: 0,
    deductions: 0,
  });

  const [transactions, setTransactions] = useState([]);

  const [bankAccount, setBankAccount] = useState(null);

  const [lastPayout, setLastPayout] = useState(null);

  const [loading, setLoading] = useState(true);
  const [transactionLoading, setTransactionLoading] =
    useState(true);

  const [error, setError] = useState("");

  const [showBankModal, setShowBankModal] =
    useState(false);

  const [showWithdrawModal, setShowWithdrawModal] =
    useState(false);

  const [withdrawAmount, setWithdrawAmount] =
    useState("");

  const [withdrawLoading, setWithdrawLoading] =
    useState(false);

  const [bankLoading, setBankLoading] =
    useState(false);

  const [bankForm, setBankForm] = useState({
    accountHolderName: "",
    accountNumber: "",
    confirmAccountNumber: "",
    ifscCode: "",
    bankName: "",
    branchName: "",
  });

  // =========================================================
  // API BASE PATH
  // IMPORTANT:
  // server.js has:
  // app.use("/api/seller/wallet", walletRoutes)
  // =========================================================

  const WALLET_API = "/seller/wallet";

  // =========================================================
  // LOAD WALLET
  // =========================================================

  const loadWallet = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get(
        WALLET_API
      );

      const data = response.data || {};

      setWallet(
        data.wallet || {
          availableBalance: 0,
          lifetimeEarnings: 0,
          awaitingSettlement: 0,
          totalWithdrawn: 0,
          deductions: 0,
        }
      );

      setBankAccount(
        data.bankAccount || null
      );

      setLastPayout(
        data.lastPayout || null
      );

    } catch (err) {
      console.error(
        "Wallet loading error:",
        err
      );

      setError(
        err.response?.data?.message ||
          "Unable to load wallet information."
      );
    } finally {
      setLoading(false);
    }
  };

  // =========================================================
  // LOAD TRANSACTIONS
  // =========================================================

  const loadTransactions = async () => {
    try {
      setTransactionLoading(true);

      const response = await api.get(
        `${WALLET_API}/transactions`
      );

      setTransactions(
        response.data?.transactions || []
      );

    } catch (err) {
      console.error(
        "Transaction loading error:",
        err
      );

      setTransactions([]);

    } finally {
      setTransactionLoading(false);
    }
  };

  // =========================================================
  // INITIAL LOAD
  // =========================================================

  useEffect(() => {
    loadWallet();
    loadTransactions();
  }, []);

  // =========================================================
  // REFRESH
  // =========================================================

  const refreshWallet = async () => {
    await Promise.all([
      loadWallet(),
      loadTransactions(),
    ]);
  };

  // =========================================================
  // FORMAT MONEY
  // =========================================================

  const formatMoney = (value) => {
    return `₹${Number(value || 0).toLocaleString(
      "en-IN",
      {
        minimumFractionDigits: 0,
        maximumFractionDigits: 2,
      }
    )}`;
  };

  // =========================================================
  // FORMAT DATE
  // =========================================================

  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString(
      "en-IN",
      {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }
    );
  };

  // =========================================================
  // WITHDRAW
  // =========================================================

  const handleWithdraw = async (e) => {
    e.preventDefault();

    const amount = Number(
      withdrawAmount
    );

    if (!amount || amount <= 0) {
      alert(
        "Please enter a valid withdrawal amount."
      );
      return;
    }

    if (
      amount >
      Number(wallet.availableBalance || 0)
    ) {
      alert(
        "Withdrawal amount is greater than your available balance."
      );
      return;
    }

    if (!bankAccount) {
      alert(
        "Please add your bank account before withdrawing money."
      );

      setShowWithdrawModal(false);
      setShowBankModal(true);

      return;
    }

    try {
      setWithdrawLoading(true);

      await api.post(
        `${WALLET_API}/withdraw`,
        {
          amount,
        }
      );

      alert(
        "Withdrawal request submitted successfully."
      );

      setWithdrawAmount("");

      setShowWithdrawModal(false);

      await refreshWallet();

    } catch (err) {
      console.error(
        "Withdrawal error:",
        err
      );

      alert(
        err.response?.data?.message ||
          "Unable to process withdrawal."
      );
    } finally {
      setWithdrawLoading(false);
    }
  };

  // =========================================================
  // BANK INPUT
  // =========================================================

  const handleBankChange = (e) => {
    const { name, value } = e.target;

    setBankForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // =========================================================
  // SAVE BANK
  // =========================================================

  const handleSaveBank = async (e) => {
    e.preventDefault();

    if (
      !bankForm.accountHolderName ||
      !bankForm.accountNumber ||
      !bankForm.confirmAccountNumber ||
      !bankForm.ifscCode ||
      !bankForm.bankName
    ) {
      alert(
        "Please fill all required bank details."
      );
      return;
    }

    if (
      bankForm.accountNumber !==
      bankForm.confirmAccountNumber
    ) {
      alert(
        "Account numbers do not match."
      );
      return;
    }

    try {
      setBankLoading(true);

      const response = await api.put(
        `${WALLET_API}/bank`,
        {
          accountHolderName:
            bankForm.accountHolderName,

          accountNumber:
            bankForm.accountNumber,

          ifscCode:
            bankForm.ifscCode.toUpperCase(),

          bankName:
            bankForm.bankName,

          branchName:
            bankForm.branchName,
        }
      );

      setBankAccount(
        response.data?.bankAccount || {
          accountHolderName:
            bankForm.accountHolderName,

          accountNumber:
            bankForm.accountNumber,

          ifscCode:
            bankForm.ifscCode.toUpperCase(),

          bankName:
            bankForm.bankName,

          branchName:
            bankForm.branchName,
        }
      );

      alert(
        "Bank account added successfully."
      );

      setShowBankModal(false);

    } catch (err) {
      console.error(
        "Bank update error:",
        err
      );

      alert(
        err.response?.data?.message ||
          "Unable to save bank account."
      );
    } finally {
      setBankLoading(false);
    }
  };

  // =========================================================
  // MASK ACCOUNT NUMBER
  // =========================================================

  const maskAccountNumber = (number) => {
    if (!number) return "";

    const value = String(number);

    if (value.length <= 4) {
      return value;
    }

    return `•••• •••• ${value.slice(-4)}`;
  };

  // =========================================================
  // TRANSACTION TYPE
  // =========================================================

  const getTransactionLabel = (type) => {
    switch (type) {
      case "credit":
        return "Payment received";

      case "earning":
        return "Order earning";

      case "order":
        return "Order payment";

      case "withdrawal":
        return "Withdrawal";

      case "fee":
        return "Platform fee";

      case "refund":
        return "Refund";

      default:
        return "Wallet transaction";
    }
  };

  // =========================================================
  // TRANSACTION CLASS
  // =========================================================

  const getTransactionClass = (type) => {
    if (
      type === "credit" ||
      type === "earning" ||
      type === "order"
    ) {
      return "credit";
    }

    return "debit";
  };

  // =========================================================
  // RENDER
  // =========================================================

  return (
    <div className="seller-layout">

      {/* =====================================================
          SIDEBAR
      ===================================================== */}

      <Sidebar />

      {/* =====================================================
          MAIN AREA
      ===================================================== */}

      <div className="seller-main">

        {/* ===================================================
            NAVBAR
        =================================================== */}

        <Navbar />

        {/* ===================================================
            WALLET CONTENT
        =================================================== */}

        <main className="seller-wallet-page">

          {/* =================================================
              HEADER
          ================================================= */}

          <div className="seller-wallet-header">

            <div className="wallet-title-area">

              <div className="wallet-title-icon">
                <WalletIcon size={25} />
              </div>

              <div>
                <h1>Wallet</h1>

                <p>
                  Manage your seller earnings,
                  payouts and wallet transactions.
                </p>
              </div>

            </div>

            <button
              type="button"
              className="wallet-refresh-btn"
              onClick={refreshWallet}
              disabled={
                loading ||
                transactionLoading
              }
            >
              <RefreshCw
                size={16}
                className={
                  loading
                    ? "wallet-spin"
                    : ""
                }
              />

              Refresh
            </button>

          </div>


          {/* =================================================
              ERROR
          ================================================= */}

          {error && (
            <div className="wallet-error">

              <AlertCircle size={20} />

              <div>
                <strong>
                  Wallet information unavailable
                </strong>

                <span>
                  {error}
                </span>
              </div>

            </div>
          )}


          {/* =================================================
              TOP WALLET GRID
          ================================================= */}

          <section className="wallet-summary-grid">

            {/* AVAILABLE BALANCE */}

            <div className="wallet-balance-card">

              <div>
                <span className="wallet-card-label">
                  Available Balance
                </span>

                <h2>
                  {formatMoney(
                    wallet.availableBalance
                  )}
                </h2>

                <p>
                  Amount currently available
                  for withdrawal
                </p>

                <button
                  type="button"
                  className="withdraw-btn"
                  disabled={
                    Number(
                      wallet.availableBalance
                    ) <= 0
                  }
                  onClick={() =>
                    setShowWithdrawModal(
                      true
                    )
                  }
                >
                  <ArrowDownToLine
                    size={16}
                  />

                  Withdraw Money
                </button>
              </div>

              <div className="balance-icon">
                <IndianRupee size={28} />
              </div>

            </div>


            {/* LIFETIME */}

            <div className="wallet-stat-card">

              <div className="wallet-stat-icon earnings">
                <ReceiptText size={21} />
              </div>

              <div>
                <span>
                  Lifetime Earnings
                </span>

                <strong>
                  {formatMoney(
                    wallet.lifetimeEarnings
                  )}
                </strong>

                <small>
                  Total seller earnings
                </small>
              </div>

            </div>


            {/* SETTLEMENT */}

            <div className="wallet-stat-card">

              <div className="wallet-stat-icon settlement">
                <Clock3 size={21} />
              </div>

              <div>
                <span>
                  Awaiting Settlement
                </span>

                <strong>
                  {formatMoney(
                    wallet.awaitingSettlement
                  )}
                </strong>

                <small>
                  Earnings being processed
                </small>
              </div>

            </div>


            {/* WITHDRAWN */}

            <div className="wallet-stat-card">

              <div className="wallet-stat-icon withdrawn">
                <ArrowDownToLine size={21} />
              </div>

              <div>
                <span>
                  Total Withdrawn
                </span>

                <strong>
                  {formatMoney(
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
              MAIN TWO COLUMN AREA
          ================================================= */}

          <section className="wallet-main-grid">

            {/* =================================================
                TRANSACTIONS
            ================================================= */}

            <div className="wallet-panel transactions-panel">

              <div className="wallet-panel-header">

                <div>
                  <h2>
                    Transaction History
                  </h2>

                  <p>
                    Recent wallet activity
                  </p>
                </div>

                <button
                  type="button"
                  className="small-refresh-btn"
                  onClick={loadTransactions}
                >
                  <RefreshCw
                    size={15}
                  />
                </button>

              </div>


              {transactionLoading ? (

                <div className="wallet-empty">
                  <RefreshCw
                    size={28}
                    className="wallet-spin"
                  />

                  <strong>
                    Loading transactions...
                  </strong>
                </div>

              ) : transactions.length === 0 ? (

                <div className="wallet-empty">

                  <div className="empty-wallet-icon">
                    <ReceiptText
                      size={25}
                    />
                  </div>

                  <strong>
                    No transactions yet
                  </strong>

                  <span>
                    Your completed orders,
                    fees and withdrawals
                    will appear here.
                  </span>

                </div>

              ) : (

                <div className="transaction-list">

                  {transactions.map(
                    (transaction, index) => {

                      const typeClass =
                        getTransactionClass(
                          transaction.type
                        );

                      return (
                        <div
                          className="transaction-row"
                          key={
                            transaction._id ||
                            index
                          }
                        >

                          <div
                            className={`transaction-icon ${typeClass}`}
                          >
                            {typeClass ===
                            "credit" ? (
                              <Plus
                                size={17}
                              />
                            ) : (
                              <ArrowDownToLine
                                size={17}
                              />
                            )}
                          </div>

                          <div className="transaction-info">

                            <strong>
                              {getTransactionLabel(
                                transaction.type
                              )}
                            </strong>

                            <span>
                              {transaction.description ||
                                "Wallet activity"}
                            </span>

                            <small>
                              {formatDate(
                                transaction.createdAt
                              )}
                            </small>

                          </div>

                          <div
                            className={`transaction-amount ${typeClass}`}
                          >
                            {typeClass ===
                            "credit"
                              ? "+"
                              : "-"}

                            {formatMoney(
                              transaction.amount
                            )}
                          </div>

                        </div>
                      );
                    }
                  )}

                </div>
              )}

            </div>


            {/* =================================================
                RIGHT COLUMN
            ================================================= */}

            <div className="wallet-right-column">

              {/* =================================================
                  PAYOUT ACCOUNT
              ================================================= */}

              <div className="wallet-panel payout-panel">

                <div className="wallet-panel-header">

                  <div>
                    <h2>
                      Payout Account
                    </h2>

                    <p>
                      Bank account for
                      withdrawals
                    </p>
                  </div>

                  <div className="panel-icon">
                    <Building2
                      size={20}
                    />
                  </div>

                </div>


                {bankAccount ? (

                  <div className="bank-account-details">

                    <div className="bank-icon-large">
                      <CreditCard
                        size={23}
                      />
                    </div>

                    <div className="bank-details">

                      <strong>
                        {bankAccount.bankName}
                      </strong>

                      <span>
                        {bankAccount.accountHolderName}
                      </span>

                      <span>
                        {maskAccountNumber(
                          bankAccount.accountNumber
                        )}
                      </span>

                      <small>
                        IFSC:{" "}
                        {bankAccount.ifscCode}
                      </small>

                    </div>

                    <button
                      type="button"
                      className="edit-bank-btn"
                      onClick={() =>
                        setShowBankModal(
                          true
                        )
                      }
                    >
                      Edit
                    </button>

                  </div>

                ) : (

                  <div className="no-bank-account">

                    <div className="bank-empty-icon">
                      <CreditCard
                        size={25}
                      />
                    </div>

                    <h3>
                      Bank account not added
                    </h3>

                    <p>
                      Add a verified bank
                      account to receive
                      your seller payouts.
                    </p>

                    <button
                      type="button"
                      className="add-bank-btn"
                      onClick={() =>
                        setShowBankModal(
                          true
                        )
                      }
                    >
                      <Plus size={16} />
                      Add Bank Account
                    </button>

                  </div>

                )}

              </div>


              {/* =================================================
                  LAST PAYOUT
              ================================================= */}

              <div className="wallet-panel last-payout-panel">

                <div className="wallet-panel-header">

                  <div>
                    <h2>
                      Last Payout
                    </h2>

                    <p>
                      Most recent withdrawal
                    </p>
                  </div>

                  <ArrowDownToLine
                    size={20}
                    className="green-icon"
                  />

                </div>


                {lastPayout ? (

                  <div className="last-payout-content">

                    <div className="payout-success-icon">
                      <CheckCircle2
                        size={22}
                      />
                    </div>

                    <div>

                      <strong>
                        {formatMoney(
                          lastPayout.amount
                        )}
                      </strong>

                      <span>
                        {formatDate(
                          lastPayout.createdAt
                        )}
                      </span>

                      <small>
                        Status:{" "}
                        {lastPayout.status}
                      </small>

                    </div>

                  </div>

                ) : (

                  <div className="no-payout">

                    <CheckCircle2
                      size={20}
                    />

                    <div>

                      <strong>
                        No payouts yet
                      </strong>

                      <span>
                        Your first successful
                        withdrawal will appear
                        here.
                      </span>

                    </div>

                  </div>

                )}

              </div>

            </div>

          </section>


          {/* =================================================
              DEDUCTIONS / INFORMATION
          ================================================= */}

          <div className="wallet-info-bar">

            <div>
              <strong>
                Seller payout information
              </strong>

              <span>
                Only cleared seller earnings
                become available for withdrawal.
              </span>
            </div>

            <div className="wallet-deduction">

              <span>
                Deductions
              </span>

              <strong>
                {formatMoney(
                  wallet.deductions
                )}
              </strong>

            </div>

          </div>

        </main>

      </div>


      {/* =====================================================
          BANK MODAL
      ===================================================== */}

      {showBankModal && (

        <div className="wallet-modal-overlay">

          <div className="wallet-modal">

            <div className="wallet-modal-header">

              <div>
                <h2>
                  {bankAccount
                    ? "Update Bank Account"
                    : "Add Bank Account"}
                </h2>

                <p>
                  Enter your verified payout
                  account details.
                </p>
              </div>

              <button
                type="button"
                onClick={() =>
                  setShowBankModal(false)
                }
              >
                <X size={20} />
              </button>

            </div>


            <form
              onSubmit={handleSaveBank}
              className="bank-form"
            >

              <div className="form-group">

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


              <div className="form-row">

                <div className="form-group">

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


                <div className="form-group">

                  <label>
                    Confirm Account Number *
                  </label>

                  <input
                    name="confirmAccountNumber"
                    value={
                      bankForm.confirmAccountNumber
                    }
                    onChange={
                      handleBankChange
                    }
                    placeholder="Confirm account number"
                  />

                </div>

              </div>


              <div className="form-row">

                <div className="form-group">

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
                    placeholder="e.g. SBIN0001234"
                  />

                </div>


                <div className="form-group">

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
                    placeholder="Bank name"
                  />

                </div>

              </div>


              <div className="form-group">

                <label>
                  Branch Name
                </label>

                <input
                  name="branchName"
                  value={
                    bankForm.branchName
                  }
                  onChange={
                    handleBankChange
                  }
                  placeholder="Branch name"
                />

              </div>


              <div className="modal-actions">

                <button
                  type="button"
                  className="cancel-btn"
                  onClick={() =>
                    setShowBankModal(false)
                  }
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="save-bank-btn"
                  disabled={bankLoading}
                >
                  {bankLoading
                    ? "Saving..."
                    : "Save Bank Account"}
                </button>

              </div>

            </form>

          </div>

        </div>
      )}


      {/* =====================================================
          WITHDRAW MODAL
      ===================================================== */}

      {showWithdrawModal && (

        <div className="wallet-modal-overlay">

          <div className="wallet-modal withdraw-modal">

            <div className="wallet-modal-header">

              <div>
                <h2>
                  Withdraw Money
                </h2>

                <p>
                  Transfer your available
                  balance to your bank account.
                </p>
              </div>

              <button
                type="button"
                onClick={() =>
                  setShowWithdrawModal(false)
                }
              >
                <X size={20} />
              </button>

            </div>


            <form
              onSubmit={handleWithdraw}
            >

              <div className="withdraw-balance-box">

                <span>
                  Available Balance
                </span>

                <strong>
                  {formatMoney(
                    wallet.availableBalance
                  )}
                </strong>

              </div>


              <div className="form-group">

                <label>
                  Withdrawal Amount *
                </label>

                <div className="amount-input">

                  <span>₹</span>

                  <input
                    type="number"
                    min="1"
                    max={
                      wallet.availableBalance
                    }
                    value={
                      withdrawAmount
                    }
                    onChange={(e) =>
                      setWithdrawAmount(
                        e.target.value
                      )
                    }
                    placeholder="Enter amount"
                  />

                </div>

              </div>


              {!bankAccount && (

                <div className="withdraw-warning">

                  <AlertCircle
                    size={18}
                  />

                  <span>
                    Add a bank account
                    before requesting a
                    withdrawal.
                  </span>

                </div>

              )}


              <div className="modal-actions">

                <button
                  type="button"
                  className="cancel-btn"
                  onClick={() =>
                    setShowWithdrawModal(
                      false
                    )
                  }
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="save-bank-btn"
                  disabled={
                    withdrawLoading ||
                    !bankAccount
                  }
                >
                  {withdrawLoading
                    ? "Processing..."
                    : "Request Withdrawal"}
                </button>

              </div>

            </form>

          </div>

        </div>
      )}

    </div>
  );
}

export default SellerWallet;