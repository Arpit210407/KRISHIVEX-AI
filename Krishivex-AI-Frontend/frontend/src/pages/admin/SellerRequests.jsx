import React, { useEffect, useState } from "react";
import axios from "axios";
import "../../Styles/admin/SellerRequests.css";

const API = "http://localhost:5000/api/admin";

function SellerRequests() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  const token = localStorage.getItem("token");

  useEffect(() => {
    loadRequests();
  }, []);

  const loadRequests = async () => {
    try {
      const { data } = await axios.get(
        `${API}/seller-requests`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setRequests(data);
    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
    }
  };

  const approveSeller = async (id) => {
    try {
      await axios.put(
        `${API}/seller-requests/${id}/approve`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      loadRequests();
    } catch (err) {
      console.log(err);
    }
  };

  const rejectSeller = async (id) => {
    try {
      await axios.put(
        `${API}/seller-requests/${id}/reject`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      loadRequests();
    } catch (err) {
      console.log(err);
    }
  };

  return (
    <div className="seller-request-page">

      <div className="page-header">
        <h1>Seller Approval Requests</h1>
      </div>

      {loading ? (
        <p>Loading...</p>
      ) : (
        <table className="seller-table">

          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Mobile</th>
              <th>Farm</th>
              <th>Address</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>

            {requests.map((seller) => (
              <tr key={seller._id}>

                <td>{seller.name}</td>

                <td>{seller.email}</td>

                <td>{seller.phone}</td>

                <td>{seller.farmName}</td>

                <td>{seller.address}</td>

                <td>{seller.status}</td>

                <td>

                  {seller.status === "Pending" && (
                    <>
                      <button
                        onClick={() =>
                          approveSeller(seller._id)
                        }
                      >
                        Approve
                      </button>

                      <button
                        onClick={() =>
                          rejectSeller(seller._id)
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

export default SellerRequests;