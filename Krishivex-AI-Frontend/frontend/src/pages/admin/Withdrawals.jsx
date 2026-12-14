import React, { useEffect, useState } from "react";
import axios from "axios";
import "../../Styles/admin/Withdrawals.css";

const API = "http://localhost:5000/api/admin";

function Withdrawals() {
  const [withdrawals, setWithdrawals] = useState([]);
  const [loading, setLoading] = useState(true);

  const token = localStorage.getItem("token");

  useEffect(() => {
    fetchWithdrawals();
  }, []);

  const fetchWithdrawals = async () => {
    try {
      const { data } = await axios.get(
        `${API}/withdrawals`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setWithdrawals(data);
    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (id, status) => {
    try {
      await axios.put(
        `${API}/withdrawals/${id}`,
        { status },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      fetchWithdrawals();
    } catch (err) {
      console.log(err);
    }
  };

  return (
    <div className="withdrawals-page">
      <div className="page-header">
        <h1>Withdrawal Requests</h1>
      </div>

      {loading ? (
        <p>Loading...</p>
      ) : (
        <table className="withdrawals-table">
          <thead>
            <tr>
              <th>Seller</th>
              <th>Amount</th>
              <th>Bank</th>
              <th>Account</th>
              <th>Status</th>
              <th>Requested On</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {withdrawals.map((item) => (
              <tr key={item._id}>
                <td>{item.seller?.name}</td>
                <td>₹ {item.amount}</td>
                <td>{item.bankName}</td>
                <td>{item.accountNumber}</td>
                <td>{item.status}</td>

                <td>
                  {new Date(item.createdAt).toLocaleDateString()}
                </td>

                <td>
                  {item.status === "Pending" && (
                    <>
                      <button
                        onClick={() =>
                          updateStatus(item._id, "Approved")
                        }
                      >
                        Approve
                      </button>

                      <button
                        onClick={() =>
                          updateStatus(item._id, "Rejected")
                        }
                      >
                        Reject
                      </button>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default Withdrawals;