import React, { useState } from "react";
import {
  useNavigate,
  useParams,
} from "react-router-dom";

import Layout from "../components/Layout";
import api from "../services/api";

import "./ReturnOrder.css";

function ReturnOrder() {
  const { orderId } = useParams();
  const navigate = useNavigate();

  const [reason, setReason] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);

  const submitReturn = async (e) => {
    e.preventDefault();

    if (!reason) {
      alert("Please select a return reason.");
      return;
    }

    try {
      setLoading(true);

      await api.post(`/orders/${orderId}/return`, {
        reason,
        description,
      });

      alert("Return request submitted successfully.");

      navigate(`/orders/${orderId}`);
    } catch (err) {
      console.error("RETURN ORDER ERROR:", err);

      alert(
        err.response?.data?.message ||
          "Unable to submit return request."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <div className="return-page">

        <div className="return-card">

          <button
            type="button"
            className="return-back"
            onClick={() => navigate(-1)}
          >
            ← Back
          </button>

          <div className="return-icon">
            ↩
          </div>

          <span className="return-label">
            ORDER SUPPORT
          </span>

          <h1>
            Return Order
          </h1>

          <p className="return-order-id">
            Order ID:
            <strong> {orderId}</strong>
          </p>

          <p className="return-description">
            Tell us why you want to return this
            order. Our team will review your
            request.
          </p>

          <form onSubmit={submitReturn}>

            <div className="return-field">

              <label htmlFor="return-reason">
                Return Reason *
              </label>

              <select
                id="return-reason"
                value={reason}
                onChange={(e) =>
                  setReason(e.target.value)
                }
                required
              >
                <option value="">
                  Select a reason
                </option>

                <option value="Damaged product">
                  Damaged product
                </option>

                <option value="Wrong product received">
                  Wrong product received
                </option>

                <option value="Product quantity incorrect">
                  Product quantity incorrect
                </option>

                <option value="Product quality issue">
                  Product quality issue
                </option>

                <option value="Product not as described">
                  Product not as described
                </option>

                <option value="Product expired">
                  Product expired
                </option>

                <option value="Other">
                  Other
                </option>
              </select>

            </div>

            <div className="return-field">

              <label htmlFor="return-description">
                Additional Details
              </label>

              <textarea
                id="return-description"
                value={description}
                onChange={(e) =>
                  setDescription(e.target.value)
                }
                rows={5}
                placeholder="Explain the problem with the product..."
              />

            </div>

            <div className="return-info-box">

              <span className="return-info-icon">
                ℹ
              </span>

              <div>
                <strong>
                  Return request information
                </strong>

                <p>
                  After submitting your request,
                  the seller and admin will be
                  notified for review.
                </p>
              </div>

            </div>

            <div className="return-actions">

              <button
                type="button"
                className="return-cancel-btn"
                onClick={() =>
                  navigate(`/orders/${orderId}`)
                }
                disabled={loading}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="return-submit-btn"
                disabled={loading}
              >
                {loading
                  ? "Submitting..."
                  : "Submit Return Request"}
              </button>

            </div>

          </form>

        </div>

      </div>
    </Layout>
  );
}

export default ReturnOrder;