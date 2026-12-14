import React, { useEffect, useState } from "react";
import axios from "axios";
import "../../Styles/admin/Wallet.css";

const API = "http://localhost:5000/api/admin";

function Wallet() {
  const [wallet, setWallet] = useState({
    totalBalance: 0,
    totalWithdraw: 0,
    pendingWithdraw: 0,
    totalTransactions: 0,
  });

  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  const token = localStorage.getItem("token");

  useEffect(() => {
    fetchWallet();
  }, []);

  const fetchWallet = async () => {
    try {
      const config = {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      };

      const summary = await axios.get(
        `${API}/wallet`,
        config
      );

      const tx = await axios.get(
        `${API}/wallet/transactions`,
        config
      );

      setWallet(summary.data);
      setTransactions(tx.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="wallet-page">

      <div className="wallet-header">
        <h1>Wallet Management</h1>
        <button onClick={fetchWallet}>
          Refresh
        </button>
      </div>

      <div className="wallet-cards">

        <div className="wallet-card">
          <h3>Total Balance</h3>
          <h2>₹ {wallet.totalBalance}</h2>
        </div>

        <div className="wallet-card">
          <h3>Total Withdraw</h3>
          <h2>₹ {wallet.totalWithdraw}</h2>
        </div>

        <div className="wallet-card">
          <h3>Pending Withdraw</h3>
          <h2>₹ {wallet.pendingWithdraw}</h2>
        </div>

        <div className="wallet-card">
          <h3>Transactions</h3>
          <h2>{wallet.totalTransactions}</h2>
        </div>

      </div>

      <div className="wallet-table">

        <h2>Recent Transactions</h2>

        {loading ? (
          <p>Loading...</p>
        ) : (
          <table>

            <thead>
              <tr>
                <th>User</th>
                <th>Type</th>
                <th>Amount</th>
                <th>Status</th>
                <th>Date</th>
              </tr>
            </thead>

            <tbody>

              {transactions.length === 0 ? (
                <tr>
                  <td colSpan="5">
                    No Transactions Found
                  </td>
                </tr>
              ) : (
                transactions.map((item) => (
                  <tr key={item._id}>

                    <td>{item.user?.name}</td>

                    <td>{item.type}</td>

                    <td>₹ {item.amount}</td>

                    <td>{item.status}</td>

                    <td>
                      {new Date(
                        item.createdAt
                      ).toLocaleDateString()}
                    </td>

                  </tr>
                ))
              )}

            </tbody>

          </table>
        )}

      </div>

    </div>
  );
}

export default Wallet;