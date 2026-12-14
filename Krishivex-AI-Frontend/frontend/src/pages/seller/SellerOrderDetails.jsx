import React, {
  useEffect,
  useState,
} from "react";

import {
  ArrowLeft,
  Package,
  User,
  Phone,
  Mail,
  MapPin,
  CreditCard,
  Truck,
  CheckCircle,
  Clock,
  XCircle,
  RefreshCw,
} from "lucide-react";

import {
  useNavigate,
  useParams,
} from "react-router-dom";

import api from "../../services/api";

import "../../Styles/seller/orderDetails.css";

// ======================================================
// IMAGE URL
// ======================================================

const getImageUrl = (image) => {
  if (!image) {
    return "";
  }

  if (typeof image === "object") {
    image =
      image.url ||
      image.path ||
      image.src ||
      image.secure_url ||
      "";
  }

  if (!image) {
    return "";
  }

  const value =
    String(image).trim();

  if (
    value.startsWith("http://") ||
    value.startsWith("https://") ||
    value.startsWith("data:image/")
  ) {
    return value;
  }

  const base = String(
    api?.defaults?.baseURL ||
      import.meta.env.VITE_API_URL ||
      "http://localhost:5000/api"
  )
    .replace(/\/+$/, "")
    .replace(/\/api$/, "");

  if (
    value.startsWith("/uploads/")
  ) {
    return `${base}${value}`;
  }

  if (
    value.startsWith("uploads/")
  ) {
    return `${base}/${value}`;
  }

  return `${base}/uploads/${value.replace(
    /^\/+/,
    ""
  )}`;
};

// ======================================================
// HELPERS
// ======================================================

const getProductImage = (item) => {
  return (
    item?.image ||
    item?.imageUrl ||
    item?.productImage ||
    item?.thumbnail ||
    item?.product?.image ||
    item?.product?.imageUrl ||
    item?.product?.images?.[0] ||
    item?.productId?.image ||
    ""
  );
};

const getProductName = (item) => {
  return (
    item?.productName ||
    item?.name ||
    item?.title ||
    item?.product?.name ||
    item?.productId?.name ||
    "Agricultural Product"
  );
};

const getQuantity = (item) => {
  return Number(
    item?.quantity ??
      item?.qty ??
      item?.count ??
      0
  );
};

const getPrice = (item) => {
  return Number(
    item?.price ??
      item?.unitPrice ??
      item?.sellingPrice ??
      item?.product?.price ??
      item?.productId?.price ??
      0
  );
};

const formatDate = (value) => {
  if (!value) {
    return "N/A";
  }

  const date =
    new Date(value);

  if (
    Number.isNaN(
      date.getTime()
    )
  ) {
    return "N/A";
  }

  return date.toLocaleString(
    "en-IN",
    {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }
  );
};

const formatStatus = (status) => {
  return String(
    status || "PLACED"
  )
    .replace(/_/g, " ")
    .toLowerCase()
    .replace(
      /\b\w/g,
      (letter) =>
        letter.toUpperCase()
    );
};

const getStatusClass = (status) => {
  const value =
    String(
      status || "PLACED"
    ).toUpperCase();

  if (value === "DELIVERED") {
    return "delivered";
  }

  if (
    value === "CANCELLED" ||
    value === "CANCELED"
  ) {
    return "cancelled";
  }

  if (
    value === "DISPATCHED" ||
    value === "SHIPPED" ||
    value === "OUT_FOR_DELIVERY"
  ) {
    return "shipped";
  }

  if (
    value === "PROCESSING" ||
    value === "PACKED" ||
    value === "ACCEPTED"
  ) {
    return "processing";
  }

  return "placed";
};

// ======================================================
// COMPONENT
// ======================================================

function SellerOrderDetails() {
  const navigate =
    useNavigate();

  const { orderId } =
    useParams();

  const [order, setOrder] =
    useState(null);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  const [updating, setUpdating] =
    useState(false);

  // ====================================================
  // LOAD ORDER
  // ====================================================

  const loadOrder = async () => {
    try {
      setLoading(true);
      setError("");

      if (!orderId) {
        throw new Error(
          "Order ID is missing."
        );
      }

      console.log(
        "===================================="
      );

      console.log(
        "SELLER ORDER DETAILS"
      );

      console.log(
        "ORDER ID:",
        orderId
      );

      console.log(
        "GET:",
        `/api/orders/${orderId}`
      );

      console.log(
        "===================================="
      );

      const response =
        await api.get(
          `/orders/${encodeURIComponent(
            orderId
          )}`
        );

      console.log(
        "ORDER DETAILS RESPONSE:",
        response.data
      );

      const receivedOrder =
        response?.data?.order ||
        response?.data?.data ||
        response?.data;

      if (
        !receivedOrder ||
        typeof receivedOrder !==
          "object"
      ) {
        throw new Error(
          "Order details were not returned by the server."
        );
      }

      setOrder(
        receivedOrder
      );
    } catch (err) {
      console.error(
        "ORDER DETAILS ERROR:",
        err
      );

      setError(
        err?.response?.data?.message ||
          err?.message ||
          "Unable to load order details."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrder();
  }, [orderId]);

  // ====================================================
  // UPDATE STATUS
  // ====================================================

  const updateStatus = async (
    newStatus
  ) => {
    try {
      setUpdating(true);

      const identifier =
        order?._id ||
        order?.orderId ||
        order?.orderNumber ||
        orderId;

      await api.put(
        `/orders/${encodeURIComponent(
          identifier
        )}/status`,
        {
          status: newStatus,
        }
      );

      await loadOrder();
    } catch (err) {
      console.error(
        "UPDATE STATUS ERROR:",
        err
      );

      alert(
        err?.response?.data?.message ||
          "Unable to update order status."
      );
    } finally {
      setUpdating(false);
    }
  };

  // ====================================================
  // LOADING
  // ====================================================

  if (loading) {
    return (
      <div className="seller-order-details-page">

        <div className="seller-order-loading">

          <RefreshCw
            size={34}
            className="seller-order-spinner"
          />

          <h3>
            Loading order details...
          </h3>

        </div>

      </div>
    );
  }

  // ====================================================
  // ERROR
  // ====================================================

  if (error) {
    return (
      <div className="seller-order-details-page">

        <div className="seller-order-error">

          <XCircle size={48} />

          <h2>
            Unable to Load Order
          </h2>

          <p>
            {error}
          </p>

          <div className="seller-order-error-actions">

            <button
              type="button"
              onClick={() =>
                navigate(
                  "/seller/orders"
                )
              }
            >
              <ArrowLeft
                size={18}
              />

              Back to Orders
            </button>

            <button
              type="button"
              onClick={
                loadOrder
              }
            >
              <RefreshCw
                size={18}
              />

              Retry
            </button>

          </div>

        </div>

      </div>
    );
  }

  if (!order) {
    return null;
  }

  // ====================================================
  // ORDER DATA
  // ====================================================

  const items =
    Array.isArray(
      order.items
    )
      ? order.items
      : [];

  const buyer =
    order.buyer ||
    order.customer ||
    order.user ||
    {};

  const address =
    order.shippingAddress ||
    order.deliveryAddress ||
    order.address ||
    {};

  const status =
    String(
      order.orderStatus ||
        order.status ||
        "PLACED"
    ).toUpperCase();

  const paymentMethod =
    order.paymentMethod ||
    order.payment?.method ||
    "COD";

  const paymentStatus =
    String(
      order.paymentStatus ||
        order.payment?.status ||
        "PENDING"
    ).toUpperCase();

  const subtotal =
    Number(
      order.subtotal ??
        items.reduce(
          (sum, item) =>
            sum +
            getPrice(item) *
              getQuantity(item),
          0
        )
    );

  const delivery =
    Number(
      order.deliveryCharge ??
        order.shippingCharge ??
        0
    );

  const discount =
    Number(
      order.discount ??
        0
    );

  const total =
    Number(
      order.totalAmount ??
        order.grandTotal ??
        order.finalAmount ??
        order.total ??
        subtotal +
          delivery -
          discount
    );

  // ====================================================
  // PAGE
  // ====================================================

  return (
    <div className="seller-order-details-page">

      {/* TOP */}

      <div className="seller-order-details-top">

        <button
          type="button"
          className="seller-back-button"
          onClick={() =>
            navigate(
              "/seller/orders"
            )
          }
        >
          <ArrowLeft
            size={19}
          />

          Back to Orders
        </button>

        <button
          type="button"
          className="seller-refresh-details"
          onClick={
            loadOrder
          }
        >
          <RefreshCw
            size={17}
          />

          Refresh
        </button>

      </div>

      {/* HEADER */}

      <div className="seller-order-details-header">

        <div>

          <span>
            ORDER DETAILS
          </span>

          <h1>
            Order{" "}
            {order.orderNumber ||
              order.orderId ||
              order._id ||
              orderId}
          </h1>

          <p>
            Placed on{" "}
            {formatDate(
              order.createdAt
            )}
          </p>

        </div>

        <div
          className={`seller-large-status ${getStatusClass(
            status
          )}`}
        >

          {status ===
          "DELIVERED" ? (
            <CheckCircle
              size={19}
            />
          ) : (
            <Clock
              size={19}
            />
          )}

          {formatStatus(
            status
          )}

        </div>

      </div>

      {/* GRID */}

      <div className="seller-order-details-grid">

        {/* LEFT */}

        <div className="seller-order-details-main">

          {/* PRODUCTS */}

          <section className="seller-details-card">

            <div className="seller-details-card-title">

              <div>
                <Package
                  size={20}
                />

                <h2>
                  Ordered Products
                </h2>
              </div>

              <span>
                {items.length} product
                {items.length === 1
                  ? ""
                  : "s"}
              </span>

            </div>

            <div className="seller-details-products">

              {items.length ===
              0 ? (
                <div className="seller-no-products">
                  No products found
                  in this order.
                </div>
              ) : (
                items.map(
                  (
                    item,
                    index
                  ) => {

                    const image =
                      getImageUrl(
                        getProductImage(
                          item
                        )
                      );

                    const quantity =
                      getQuantity(
                        item
                      );

                    const price =
                      getPrice(
                        item
                      );

                    const itemTotal =
                      Number(
                        item.total ??
                          price *
                            quantity
                      );

                    return (
                      <div
                        className="seller-details-product"
                        key={
                          item._id ||
                          item.productId?._id ||
                          index
                        }
                      >

                        <div className="seller-details-product-image">

                          {image ? (
                            <img
                              src={image}
                              alt={getProductName(
                                item
                              )}
                              onError={(
                                event
                              ) => {
                                event.currentTarget.style.display =
                                  "none";
                              }}
                            />
                          ) : (
                            <Package
                              size={35}
                            />
                          )}

                        </div>

                        <div className="seller-details-product-info">

                          <h3>
                            {getProductName(
                              item
                            )}
                          </h3>

                          <p>
                            Quantity:{" "}
                            {quantity}
                          </p>

                          <p>
                            Unit Price: ₹
                            {price.toLocaleString(
                              "en-IN"
                            )}
                          </p>

                        </div>

                        <div className="seller-details-product-total">

                          ₹
                          {itemTotal.toLocaleString(
                            "en-IN",
                            {
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 2,
                            }
                          )}

                        </div>

                      </div>
                    );
                  }
                )
              )}

            </div>

          </section>

          {/* CUSTOMER */}

          <section className="seller-details-card">

            <div className="seller-details-card-title">

              <div>
                <User
                  size={20}
                />

                <h2>
                  Customer Details
                </h2>
              </div>

            </div>

            <div className="seller-customer-grid">

              <div>
                <span>
                  Name
                </span>

                <strong>
                  {buyer.name ||
                    buyer.fullName ||
                    order.buyerName ||
                    "Unknown Customer"}
                </strong>
              </div>

              <div>
                <span>
                  Phone
                </span>

                <strong>
                  <Phone
                    size={15}
                  />

                  {buyer.mobile ||
                    buyer.phone ||
                    order.buyerMobile ||
                    "N/A"}
                </strong>
              </div>

              <div>
                <span>
                  Email
                </span>

                <strong>
                  <Mail
                    size={15}
                  />

                  {buyer.email ||
                    order.buyerEmail ||
                    "N/A"}
                </strong>
              </div>

            </div>

          </section>

          {/* ADDRESS */}

          <section className="seller-details-card">

            <div className="seller-details-card-title">

              <div>
                <MapPin
                  size={20}
                />

                <h2>
                  Delivery Address
                </h2>
              </div>

            </div>

            <div className="seller-address">

              <strong>
                {address.name ||
                  address.fullName ||
                  buyer.name ||
                  "Customer"}
              </strong>

              <p>
                {address.address ||
                  address.completeAddress ||
                  ""}
              </p>

              <p>
                {address.village
                  ? `${address.village}, `
                  : ""}

                {address.town
                  ? `${address.town}, `
                  : ""}

                {address.city
                  ? `${address.city}, `
                  : ""}

                {address.district
                  ? `${address.district}, `
                  : ""}

                {address.state
                  ? `${address.state} `
                  : ""}

                {address.pincode ||
                  ""}
              </p>

              <p>
                <Phone
                  size={14}
                />

                {address.mobile ||
                  address.phone ||
                  buyer.mobile ||
                  buyer.phone ||
                  "N/A"}
              </p>

            </div>

          </section>

        </div>

        {/* RIGHT */}

        <aside className="seller-order-details-sidebar">

          {/* PAYMENT */}

          <section className="seller-details-card">

            <div className="seller-details-card-title">

              <div>
                <CreditCard
                  size={20}
                />

                <h2>
                  Payment
                </h2>
              </div>

            </div>

            <div className="seller-payment-detail">

              <span>
                Method
              </span>

              <strong>
                {String(
                  paymentMethod
                ).toUpperCase()}
              </strong>

            </div>

            <div className="seller-payment-detail">

              <span>
                Status
              </span>

              <strong
                className={
                  paymentStatus ===
                  "PAID"
                    ? "payment-paid"
                    : "payment-pending"
                }
              >
                {formatStatus(
                  paymentStatus
                )}
              </strong>

            </div>

          </section>

          {/* SUMMARY */}

          <section className="seller-details-card">

            <div className="seller-details-card-title">

              <div>
                <CreditCard
                  size={20}
                />

                <h2>
                  Order Summary
                </h2>
              </div>

            </div>

            <div className="seller-price-row">

              <span>
                Subtotal
              </span>

              <strong>
                ₹
                {subtotal.toLocaleString(
                  "en-IN",
                  {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  }
                )}
              </strong>

            </div>

            <div className="seller-price-row">

              <span>
                Delivery
              </span>

              <strong>
                ₹
                {delivery.toLocaleString(
                  "en-IN",
                  {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  }
                )}
              </strong>

            </div>

            {discount > 0 && (
              <div className="seller-price-row">

                <span>
                  Discount
                </span>

                <strong>
                  - ₹
                  {discount.toLocaleString(
                    "en-IN",
                    {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    }
                  )}
                </strong>

              </div>
            )}

            <div className="seller-price-total">

              <span>
                Total
              </span>

              <strong>
                ₹
                {total.toLocaleString(
                  "en-IN",
                  {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  }
                )}
              </strong>

            </div>

          </section>

          {/* STATUS */}

          <section className="seller-details-card">

            <div className="seller-details-card-title">

              <div>
                <Truck
                  size={20}
                />

                <h2>
                  Update Status
                </h2>
              </div>

            </div>

            <select
              className="seller-status-select"
              value={status}
              disabled={
                updating
              }
              onChange={(event) =>
                updateStatus(
                  event.target.value
                )
              }
            >

              <option value="PLACED">
                Placed
              </option>

              <option value="ACCEPTED">
                Accepted
              </option>

              <option value="PROCESSING">
                Processing
              </option>

              <option value="PACKED">
                Packed
              </option>

              <option value="DISPATCHED">
                Dispatched
              </option>

              <option value="OUT_FOR_DELIVERY">
                Out For Delivery
              </option>

              <option value="DELIVERED">
                Delivered
              </option>

              <option value="CANCELLED">
                Cancelled
              </option>

            </select>

            {updating && (
              <div className="seller-updating">

                <RefreshCw
                  size={15}
                  className="seller-order-spinner"
                />

                Updating...

              </div>
            )}

          </section>

        </aside>

      </div>

    </div>
  );
}

export default SellerOrderDetails;