import React, { useEffect, useState } from "react";
import {
  useNavigate,
  useParams,
} from "react-router-dom";

import api from "../services/api";
import "./OrderSuccess.css";

function OrderSuccess() {
  const { orderId } = useParams();
  const navigate = useNavigate();

  const [order, setOrder] =
    useState(null);

  const [loading, setLoading] =
    useState(true);

  useEffect(() => {
    loadOrder();
  }, [orderId]);

  const loadOrder = async () => {
    try {
      const response =
        await api.get(
          `/orders/${orderId}`
        );

      setOrder(
        response.data?.order ||
        response.data?.data ||
        response.data
      );
    } catch (error) {
      console.error(
        "Order success loading error:",
        error
      );
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="order-success-page">
        <div className="success-card">
          Loading...
        </div>
      </div>
    );
  }

  return (
    <div className="order-success-page">

      <div className="success-card">

        <div className="success-icon">
          ✓
        </div>

        <h1>
          Order Placed Successfully!
        </h1>

        <p className="success-message">
          Your order has been received.
          The farmer, seller and admin
          have been notified.
        </p>

        {order && (
          <div className="success-order-info">

            <div>
              <span>
                Order ID
              </span>

              <strong>
                {order.orderId}
              </strong>
            </div>

            <div>
              <span>
                Order Amount
              </span>

              <strong>
                ₹
                {Number(
                  order.totalAmount || 0
                ).toLocaleString(
                  "en-IN"
                )}
              </strong>
            </div>

            <div>
              <span>
                Payment
              </span>

              <strong>
                {order.paymentMethod}
              </strong>
            </div>

            <div>
              <span>
                Status
              </span>

              <strong>
                {order.orderStatus}
              </strong>
            </div>

          </div>
        )}

        <div className="success-actions">

          <button
            className="primary-button"
            onClick={() =>
              navigate(
                `/orders/${orderId}`
              )
            }
          >
            Track Order
          </button>

          <button
            className="secondary-button"
            onClick={() =>
              navigate("/marketplace")
            }
          >
            Continue Shopping
          </button>

        </div>

      </div>

    </div>
  );
}

export default OrderSuccess;