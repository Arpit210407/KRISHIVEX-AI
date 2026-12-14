import React, {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  Package,
  Eye,
  RefreshCw,
  Search,
  Phone,
  Calendar,
  CreditCard,
} from "lucide-react";

import { useNavigate } from "react-router-dom";

import api from "../../services/api";

import "../../Styles/seller/orders.css";

/* =========================================================
   HELPER FUNCTIONS
========================================================= */

const getMongoId = (order) => {
  return (
    order?._id ||
    order?.id ||
    order?.order?._id ||
    ""
  );
};

const getOrderNumber = (order) => {
  return (
    order?.orderNumber ||
    order?.orderId ||
    order?.order?.orderNumber ||
    order?.order?.orderId ||
    getMongoId(order)
  );
};

const getItems = (order) => {
  if (Array.isArray(order?.items)) {
    return order.items;
  }

  if (Array.isArray(order?.products)) {
    return order.products;
  }

  if (Array.isArray(order?.orderItems)) {
    return order.orderItems;
  }

  if (
    Array.isArray(order?.order?.items)
  ) {
    return order.order.items;
  }

  return [];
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

const getQuantity = (item) => {
  const value = Number(
    item?.quantity ??
      item?.qty ??
      item?.count ??
      0
  );

  return Number.isFinite(value)
    ? value
    : 0;
};

const getPrice = (item) => {
  const value = Number(
    item?.price ??
      item?.unitPrice ??
      item?.sellingPrice ??
      item?.product?.price ??
      item?.productId?.price ??
      0
  );

  return Number.isFinite(value)
    ? value
    : 0;
};

const getCustomer = (order) => {
  const buyer =
    order?.buyer ||
    order?.user ||
    order?.customer ||
    order?.customerId ||
    order?.buyerId ||
    order?.order?.buyer ||
    {};

  return {
    name:
      buyer?.name ||
      buyer?.fullName ||
      buyer?.username ||
      order?.buyerName ||
      order?.customerName ||
      order?.order?.buyerName ||
      "Unknown Customer",

    phone:
      buyer?.mobile ||
      buyer?.phone ||
      buyer?.phoneNumber ||
      order?.mobile ||
      order?.phone ||
      order?.customerPhone ||
      "No Phone",

    email:
      buyer?.email ||
      order?.email ||
      order?.customerEmail ||
      "",
  };
};

const getQuantityTotal = (order) => {
  return getItems(order).reduce(
    (total, item) =>
      total + getQuantity(item),
    0
  );
};

const calculateSubtotal = (order) => {
  return getItems(order).reduce(
    (total, item) =>
      total +
      getPrice(item) *
        getQuantity(item),
    0
  );
};

const getTotal = (order) => {
  const value =
    order?.totalAmount ??
    order?.grandTotal ??
    order?.finalAmount ??
    order?.total ??
    order?.order?.totalAmount ??
    order?.order?.grandTotal;

  if (
    value !== undefined &&
    value !== null &&
    value !== ""
  ) {
    return Number(value) || 0;
  }

  return calculateSubtotal(order);
};

const getStatus = (order) => {
  return String(
    order?.orderStatus ||
      order?.status ||
      order?.order?.orderStatus ||
      "PLACED"
  ).toUpperCase();
};

const getPaymentMethod = (order) => {
  return (
    order?.paymentMethod ||
    order?.payment?.method ||
    "COD"
  );
};

const getPaymentStatus = (order) => {
  return String(
    order?.paymentStatus ||
      order?.payment?.status ||
      "PENDING"
  ).toUpperCase();
};

const formatDate = (date) => {
  if (!date) {
    return "N/A";
  }

  const value = new Date(date);

  if (
    Number.isNaN(
      value.getTime()
    )
  ) {
    return "N/A";
  }

  return value.toLocaleDateString(
    "en-IN",
    {
      day: "2-digit",
      month: "short",
      year: "numeric",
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

const statusClass = (status) => {
  const value = String(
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
    value === "ACCEPTED" ||
    value === "CONFIRMED" ||
    value === "PROCESSING" ||
    value === "PACKED"
  ) {
    return "processing";
  }

  return "placed";
};

/* =========================================================
   IMAGE URL
========================================================= */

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

/* =========================================================
   COMPONENT
========================================================= */

function Orders() {
  const navigate =
    useNavigate();

  const [orders, setOrders] =
    useState([]);

  const [loading, setLoading] =
    useState(true);

  const [refreshing, setRefreshing] =
    useState(false);

  const [error, setError] =
    useState("");

  const [search, setSearch] =
    useState("");

  const [statusFilter, setStatusFilter] =
    useState("ALL");

  const [paymentFilter, setPaymentFilter] =
    useState("ALL");

  const [sortBy, setSortBy] =
    useState("NEWEST");

  /* =======================================================
     FETCH SELLER ORDERS
  ======================================================= */

  const fetchOrders = async (
    showLoader = true
  ) => {
    try {
      if (showLoader) {
        setLoading(true);
      }

      setError("");

      console.log(
        "===================================="
      );

      console.log(
        "SELLER ORDERS API"
      );

      console.log(
        "GET /api/orders/seller-orders"
      );

      console.log(
        "===================================="
      );

      const token =
        localStorage.getItem("token") ||
        localStorage.getItem(
          "accessToken"
        );

      if (!token) {
        throw new Error(
          "Authentication token not found. Please login again."
        );
      }

      const response =
        await api.get(
          "/orders/seller-orders"
        );

      console.log(
        "SELLER ORDERS RESPONSE:",
        response.data
      );

      let data =
        response?.data?.orders ??
        response?.data?.data ??
        response?.data?.results ??
        response?.data ??
        [];

      if (
        !Array.isArray(data) &&
        Array.isArray(data?.orders)
      ) {
        data = data.orders;
      }

      if (!Array.isArray(data)) {
        data = [];
      }

      const normalized =
        data.map((order) => ({
          ...order,

          __mongoId:
            getMongoId(order),

          __orderNumber:
            getOrderNumber(order),

          __items:
            getItems(order),

          __customer:
            getCustomer(order),

          __quantity:
            getQuantityTotal(order),

          __total:
            getTotal(order),

          __status:
            getStatus(order),

          __paymentMethod:
            getPaymentMethod(order),

          __paymentStatus:
            getPaymentStatus(order),
        }));

      console.log(
        "NORMALIZED SELLER ORDERS:",
        normalized
      );

      setOrders(normalized);

    } catch (err) {
      console.error(
        "SELLER ORDERS ERROR:",
        err
      );

      const status =
        err?.response?.status;

      if (status === 401) {
        setError(
          "Authentication expired. Please login again."
        );
      } else if (status === 403) {
        setError(
          "You are not authorized to access seller orders."
        );
      } else if (status === 404) {
        setError(
          "Seller Orders API was not found. Check /api/orders/seller-orders."
        );
      } else {
        setError(
          err?.response?.data?.message ||
            err?.message ||
            "Unable to load seller orders."
        );
      }

      setOrders([]);

    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  /* =======================================================
     LOAD
  ======================================================= */

  useEffect(() => {
    fetchOrders();
  }, []);

  /* =======================================================
     REFRESH
  ======================================================= */

  const refreshOrders =
    async () => {
      try {
        setRefreshing(true);

        await fetchOrders(false);

      } finally {
        setRefreshing(false);
      }
    };

  /* =======================================================
     FILTER
  ======================================================= */

  const filteredOrders =
    useMemo(() => {
      let result = [
        ...orders,
      ];

      const keyword =
        search
          .trim()
          .toLowerCase();

      if (keyword) {
        result =
          result.filter(
            (order) => {
              const orderNumber =
                String(
                  order.__orderNumber ||
                    ""
                ).toLowerCase();

              const customer =
                String(
                  order.__customer
                    ?.name || ""
                ).toLowerCase();

              const phone =
                String(
                  order.__customer
                    ?.phone || ""
                ).toLowerCase();

              return (
                orderNumber.includes(
                  keyword
                ) ||
                customer.includes(
                  keyword
                ) ||
                phone.includes(
                  keyword
                )
              );
            }
          );
      }

      if (
        statusFilter !== "ALL"
      ) {
        result =
          result.filter(
            (order) =>
              order.__status ===
              statusFilter
          );
      }

      if (
        paymentFilter !== "ALL"
      ) {
        result =
          result.filter(
            (order) =>
              String(
                order.__paymentMethod
              ).toUpperCase() ===
              paymentFilter
          );
      }

      result.sort((a, b) => {
        const first =
          new Date(
            a.createdAt || 0
          ).getTime();

        const second =
          new Date(
            b.createdAt || 0
          ).getTime();

        return sortBy === "NEWEST"
          ? second - first
          : first - second;
      });

      return result;
    }, [
      orders,
      search,
      statusFilter,
      paymentFilter,
      sortBy,
    ]);

  /* =======================================================
     VIEW SELLER ORDER
  ======================================================= */

  const viewOrder = (
    order
  ) => {
    console.log(
      "===================================="
    );

    console.log(
      "VIEW ORDER BUTTON CLICKED"
    );

    console.log(
      "FULL ORDER:",
      order
    );

    const mongoId =
      order?.__mongoId ||
      order?._id ||
      order?.id ||
      order?.order?._id ||
      "";

    const orderId =
      order?.orderId ||
      order?.__orderId ||
      order?.order?.orderId ||
      "";

    const orderNumber =
      order?.__orderNumber ||
      order?.orderNumber ||
      order?.order?.orderNumber ||
      "";

    const identifier =
      mongoId ||
      orderId ||
      orderNumber;

    console.log(
      "Mongo ID:",
      mongoId
    );

    console.log(
      "Order ID:",
      orderId
    );

    console.log(
      "Order Number:",
      orderNumber
    );

    console.log(
      "FINAL IDENTIFIER:",
      identifier
    );

    if (!identifier) {
      console.error(
        "VIEW ORDER ERROR: No valid order identifier found.",
        order
      );

      alert(
        "Unable to open order. Order ID is missing."
      );

      return;
    }

    const encodedIdentifier =
      encodeURIComponent(
        String(identifier)
      );

    /*
      IMPORTANT:
      Seller must go to seller order details.
    */

    const target =
      `/seller/orders/${encodedIdentifier}`;

    console.log(
      "NAVIGATING TO:",
      target
    );

    console.log(
      "===================================="
    );

    navigate(target);
  };

  /* =======================================================
     UPDATE ORDER STATUS
  ======================================================= */

  const changeStatus = async (
    order,
    newStatus
  ) => {
    try {
      const id =
        order?.__mongoId ||
        order?._id ||
        order?.id ||
        order?.orderId ||
        order?.__orderNumber ||
        order?.orderNumber;

      if (!id) {
        alert(
          "Order ID is missing."
        );

        return;
      }

      const currentStatus =
        String(
          order.__status ||
            order.status ||
            "PLACED"
        ).toUpperCase();

      /* ================================================
         PREVENT INVALID CHANGES
      ================================================= */

      if (
        currentStatus ===
          "DELIVERED" &&
        newStatus !==
          "DELIVERED"
      ) {
        alert(
          "A delivered order cannot be changed."
        );

        return;
      }

      if (
        currentStatus ===
          "CANCELLED"
      ) {
        alert(
          "A cancelled order cannot be changed."
        );

        return;
      }

      /* ================================================
         SELLER REJECTION
      ================================================= */

      if (
        newStatus ===
        "CANCELLED"
      ) {
        const confirmed =
          window.confirm(
            "Reject this order?\n\nThe order will be marked as CANCELLED."
          );

        if (!confirmed) {
          return;
        }
      }

      console.log(
        "===================================="
      );

      console.log(
        "SELLER STATUS UPDATE"
      );

      console.log(
        "ORDER:",
        id
      );

      console.log(
        "CURRENT STATUS:",
        currentStatus
      );

      console.log(
        "NEW STATUS:",
        newStatus
      );

      console.log(
        "ACTOR: seller"
      );

      console.log(
        "===================================="
      );

      /* ================================================
         API REQUEST
      ================================================= */

      const response =
        await api.put(
          `/orders/${encodeURIComponent(
            id
          )}/status`,
          {
            status:
              newStatus,

            actor:
              "seller",
          }
        );

      console.log(
        "STATUS UPDATE RESPONSE:",
        response.data
      );

      /* ================================================
         UPDATE UI
      ================================================= */

      setOrders(
        (previous) =>
          previous.map(
            (item) => {
              const sameOrder =
                item.__mongoId ===
                  order.__mongoId ||
                item._id ===
                  order._id ||
                item.__orderNumber ===
                  order.__orderNumber;

              if (!sameOrder) {
                return item;
              }

              return {
                ...item,

                __status:
                  newStatus,

                orderStatus:
                  newStatus,

                status:
                  newStatus,

                cancelledBy:
                  newStatus ===
                  "CANCELLED"
                    ? "SELLER"
                    : item.cancelledBy,

                cancelledAt:
                  newStatus ===
                  "CANCELLED"
                    ? new Date().toISOString()
                    : item.cancelledAt,
              };
            }
          )
      );

      /* ================================================
         SUCCESS MESSAGE
      ================================================= */

      if (
        newStatus ===
        "CANCELLED"
      ) {
        alert(
          "Order rejected successfully."
        );
      } else {
        alert(
          `Order status changed to ${formatStatus(
            newStatus
          )}.`
        );
      }

    } catch (err) {
      console.error(
        "STATUS UPDATE ERROR:",
        err
      );

      console.error(
        "STATUS UPDATE RESPONSE:",
        err?.response?.data
      );

      alert(
        err?.response?.data?.message ||
          "Unable to update order status."
      );
    }
  };

  /* =======================================================
     REJECT ORDER
  ======================================================= */

  const rejectOrder = async (
    order
  ) => {
    const currentStatus =
      String(
        order?.__status ||
          order?.status ||
          "PLACED"
      ).toUpperCase();

    if (
      currentStatus ===
      "DELIVERED"
    ) {
      alert(
        "A delivered order cannot be rejected."
      );

      return;
    }

    if (
      currentStatus ===
      "CANCELLED"
    ) {
      alert(
        "This order is already cancelled."
      );

      return;
    }

    const orderNumber =
      order?.__orderNumber ||
      order?.orderNumber ||
      "this order";

    const confirmed =
      window.confirm(
        `Reject Order ${orderNumber}?\n\n` +
        `This will permanently mark the order as CANCELLED.`
      );

    if (!confirmed) {
      return;
    }

    await changeStatus(
      order,
      "CANCELLED"
    );
  };

  /* =======================================================
     LOADING
  ======================================================= */

  if (loading) {
    return (
      <div className="seller-orders-loading">
        <RefreshCw
          size={32}
          className="orders-spinner"
        />

        <p>
          Loading seller orders...
        </p>
      </div>
    );
  }

  /* =======================================================
     PAGE
  ======================================================= */

  return (
    <div className="seller-orders-page">

      {/* =================================================
          HEADER
      ================================================= */}

      <div className="seller-orders-header">

        <div>
          <span className="orders-label">
            ORDER MANAGEMENT
          </span>

          <h1>
            Seller Orders
          </h1>

          <p>
            Track and manage all
            customer orders.
          </p>
        </div>

        <button
          type="button"
          className="orders-refresh-button"
          onClick={
            refreshOrders
          }
          disabled={
            refreshing
          }
        >
          <RefreshCw
            size={16}
            className={
              refreshing
                ? "orders-spinner"
                : ""
            }
          />

          {refreshing
            ? "Refreshing..."
            : "Refresh"}
        </button>

      </div>

      {/* =================================================
          ERROR
      ================================================= */}

      {error && (
        <div className="seller-orders-error">

          <span>
            {error}
          </span>

          <button
            type="button"
            onClick={() =>
              fetchOrders()
            }
          >
            Retry
          </button>

        </div>
      )}

      {/* =================================================
          FILTERS
      ================================================= */}

      <div className="seller-orders-filter-bar">

        <div className="orders-search">

          <Search size={18} />

          <input
            type="text"
            placeholder="Search order, customer or phone..."
            value={search}
            onChange={(e) =>
              setSearch(
                e.target.value
              )
            }
          />

        </div>

        <select
          value={
            statusFilter
          }
          onChange={(e) =>
            setStatusFilter(
              e.target.value
            )
          }
        >
          <option value="ALL">
            All Status
          </option>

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

        <select
          value={
            paymentFilter
          }
          onChange={(e) =>
            setPaymentFilter(
              e.target.value
            )
          }
        >
          <option value="ALL">
            All Payments
          </option>

          <option value="COD">
            COD
          </option>

          <option value="ONLINE">
            Online
          </option>
        </select>

        <select
          value={sortBy}
          onChange={(e) =>
            setSortBy(
              e.target.value
            )
          }
        >
          <option value="NEWEST">
            Newest First
          </option>

          <option value="OLDEST">
            Oldest First
          </option>
        </select>

      </div>

      {/* =================================================
          SUMMARY
      ================================================= */}

      <div className="seller-orders-summary">

        <div>
          <strong>
            {
              filteredOrders.length
            }
          </strong>

          <span>
            Orders
          </span>
        </div>

        <div>
          <strong>
            {filteredOrders.reduce(
              (sum, order) =>
                sum +
                order.__quantity,
              0
            )}
          </strong>

          <span>
            Items
          </span>
        </div>

        <div>
          <strong>
            ₹
            {filteredOrders
              .reduce(
                (sum, order) =>
                  sum +
                  order.__total,
                0
              )
              .toLocaleString(
                "en-IN",
                {
                  minimumFractionDigits: 0,
                  maximumFractionDigits: 2,
                }
              )}
          </strong>

          <span>
            Order Value
          </span>
        </div>

      </div>

      {/* =================================================
          EMPTY
      ================================================= */}

      {filteredOrders.length ===
      0 ? (
        <div className="seller-orders-empty">

          <Package size={48} />

          <h2>
            No Orders Found
          </h2>

          <p>
            There are no orders
            matching your filters.
          </p>

        </div>
      ) : (

        <div className="seller-orders-list">

          {filteredOrders.map(
            (order) => {

              const items =
                order.__items;

              const customer =
                order.__customer;

              const firstItem =
                items[0];

              const image =
                getImageUrl(
                  getProductImage(
                    firstItem
                  )
                );

              const isDelivered =
                order.__status ===
                "DELIVERED";

              const isCancelled =
                order.__status ===
                  "CANCELLED" ||
                order.__status ===
                  "CANCELED";

              const canReject =
                !isDelivered &&
                !isCancelled;

              return (
                <div
                  className="seller-order-card"
                  key={
                    order.__mongoId ||
                    order.__orderNumber
                  }
                >

                  {/* ===================================
                      CARD HEADER
                  =================================== */}

                  <div className="seller-order-card-header">

                    <div className="seller-order-title">

                      <div className="seller-order-icon">
                        <Package
                          size={21}
                        />
                      </div>

                      <div>

                        <h2>
                          Order{" "}
                          <strong>
                            {
                              order.__orderNumber
                            }
                          </strong>
                        </h2>

                        <p>
                          <Calendar
                            size={12}
                          />

                          Placed on{" "}

                          {formatDate(
                            order.createdAt
                          )}
                        </p>

                      </div>

                    </div>

                    <span
                      className={`seller-order-status ${statusClass(
                        order.__status
                      )}`}
                    >
                      {formatStatus(
                        order.__status
                      )}
                    </span>

                  </div>

                  {/* ===================================
                      CARD BODY
                  =================================== */}

                  <div className="seller-order-card-body">

                    {/* CUSTOMER */}

                    <div className="seller-order-customer">

                      <div className="customer-avatar">
                        {customer.name
                          ? customer.name
                              .charAt(
                                0
                              )
                              .toUpperCase()
                          : "U"}
                      </div>

                      <div>

                        <span>
                          Customer
                        </span>

                        <strong>
                          {
                            customer.name
                          }
                        </strong>

                        <small>
                          <Phone
                            size={11}
                          />

                          {
                            customer.phone
                          }
                        </small>

                      </div>

                    </div>

                    {/* PRODUCT */}

                    <div className="seller-order-product">

                      <div className="seller-order-product-image">

                        {image ? (
                          <img
                            src={image}
                            alt={
                              firstItem
                                ? getProductName(
                                    firstItem
                                  )
                                : "Product"
                            }
                            onError={(
                              e
                            ) => {
                              e.currentTarget.style.display =
                                "none";

                              const parent =
                                e.currentTarget.parentElement;

                              if (
                                parent &&
                                !parent.querySelector(
                                  ".image-fallback-icon"
                                )
                              ) {
                                const fallback =
                                  document.createElement(
                                    "div"
                                  );

                                fallback.className =
                                  "image-fallback-icon";

                                fallback.innerHTML =
                                  "📦";

                                parent.appendChild(
                                  fallback
                                );
                              }
                            }}
                          />
                        ) : (
                          <Package
                            size={28}
                          />
                        )}

                      </div>

                      <div className="seller-product-text">

                        <strong>
                          {firstItem
                            ? getProductName(
                                firstItem
                              )
                            : "No Product"}
                        </strong>

                        <span>
                          Qty:{" "}
                          {firstItem
                            ? getQuantity(
                                firstItem
                              )
                            : 0}
                        </span>

                        {items.length >
                          1 && (
                          <small>
                            +
                            {items.length -
                              1}{" "}
                            more product
                            {items.length -
                              1 ===
                            1
                              ? ""
                              : "s"}
                          </small>
                        )}

                      </div>

                    </div>

                    {/* TOTAL */}

                    <div className="seller-order-total">

                      <span>
                        Total Amount
                      </span>

                      <strong>
                        ₹
                        {order.__total.toLocaleString(
                          "en-IN",
                          {
                            minimumFractionDigits: 0,
                            maximumFractionDigits: 2,
                          }
                        )}
                      </strong>

                      <small>
                        {
                          order.__quantity
                        }{" "}
                        item
                        {order.__quantity ===
                        1
                          ? ""
                          : "s"}
                      </small>

                    </div>

                  </div>

                  {/* ===================================
                      FOOTER
                  =================================== */}

                  <div className="seller-order-card-footer">

                    <div className="seller-payment-info">

                      <CreditCard
                        size={15}
                      />

                      <span>
                        Payment
                      </span>

                      <strong>
                        {formatStatus(
                          order.__paymentStatus
                        )}
                      </strong>

                      <small>
                        via{" "}
                        {String(
                          order.__paymentMethod
                        ).toUpperCase()}
                      </small>

                    </div>

                    {/* =================================
                        ACTIONS
                    ================================= */}

                    <div className="seller-order-actions">

                      {/* STATUS */}

                      <select
                        className={`seller-status-select ${
                          isCancelled
                            ? "status-cancelled"
                            : ""
                        }`}
                        value={
                          order.__status
                        }
                        disabled={
                          isDelivered ||
                          isCancelled
                        }
                        onChange={(
                          e
                        ) =>
                          changeStatus(
                            order,
                            e.target.value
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

                      </select>

                      {/* =================================
                          REJECT ORDER
                      ================================= */}

                      {canReject && (
                        <button
                          type="button"
                          className="seller-reject-order-button"
                          onClick={() =>
                            rejectOrder(
                              order
                            )
                          }
                        >
                          Reject Order
                        </button>
                      )}

                      {/* =================================
                          VIEW ORDER
                      ================================= */}

                      <button
                        type="button"
                        className="seller-view-order-button"
                        onClick={() =>
                          viewOrder(
                            order
                          )
                        }
                      >
                        <Eye
                          size={16}
                        />

                        View Order
                      </button>

                    </div>

                  </div>

                </div>
              );
            }
          )}

        </div>
      )}

    </div>
  );
}

export default Orders;