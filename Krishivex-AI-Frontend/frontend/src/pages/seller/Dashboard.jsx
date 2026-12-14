import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  IndianRupee,
  ShoppingCart,
  Package,
  Users,
  Clock3,
  WalletCards,
  RefreshCw,
  Plus,
  CheckCircle2,
  Truck,
  XCircle,
  AlertTriangle,
  Eye,
  ArrowRight,
  BarChart3,
  Store,
} from "lucide-react";

import Sidebar from "../../components/seller/Sidebar";
import Navbar from "../../components/seller/Navbar";
import api from "../../services/api";

import "../../Styles/seller/sellerDashboard.css";

function SellerDashboard() {
  const navigate = useNavigate();

  // =========================================================
  // STATE
  // =========================================================

  const [seller, setSeller] = useState(null);

  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [wallet, setWallet] = useState(null);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // =========================================================
  // GET LOGGED-IN SELLER
  // =========================================================

  const getLoggedInSeller = () => {
    try {
      const storedUser = localStorage.getItem("user");

      if (!storedUser) {
        return null;
      }

      return JSON.parse(storedUser);
    } catch (error) {
      console.error("User parsing error:", error);
      return null;
    }
  };

  // =========================================================
  // LOAD PRODUCTS
  // =========================================================

  const loadProducts = async () => {
    try {
      const response = await api.get(
        "/products/seller/my-products"
      );

      const productData =
        response?.data?.products ||
        response?.data?.data ||
        [];

      setProducts(
        Array.isArray(productData)
          ? productData
          : []
      );
    } catch (error) {
      console.error(
        "Product loading error:",
        error
      );

      setProducts([]);
    }
  };

  // =========================================================
  // LOAD WALLET
  // =========================================================

  const loadWallet = async () => {
    try {
      /*
       * IMPORTANT:
       *
       * api.js should have:
       *
       * baseURL:
       * http://localhost:5000/api
       *
       * Therefore this becomes:
       *
       * http://localhost:5000/api/seller/wallet
       */

      const response = await api.get(
        "/seller/wallet"
      );

      const walletData =
        response?.data?.wallet ||
        response?.data?.data ||
        response?.data ||
        null;

      setWallet(walletData);
    } catch (error) {
      console.error(
        "Wallet loading error:",
        error
      );

      setWallet(null);
    }
  };

  // =========================================================
  // LOAD ORDERS
  // =========================================================

  const loadOrders = async () => {
    try {
      /*
       * Try the seller order endpoint.
       *
       * If your backend uses another seller-order route,
       * only this endpoint needs to be changed.
       */

      const response = await api.get(
        "/orders/seller"
      );

      const orderData =
        response?.data?.orders ||
        response?.data?.data ||
        [];

      setOrders(
        Array.isArray(orderData)
          ? orderData
          : []
      );
    } catch (error) {
      console.warn(
        "Seller orders endpoint unavailable:",
        error?.response?.status || error.message
      );

      /*
       * Do NOT insert fake orders.
       *
       * If the backend does not provide seller orders,
       * dashboard shows zero order information instead
       * of fake data.
       */

      setOrders([]);
    }
  };

  // =========================================================
  // LOAD EVERYTHING
  // =========================================================

  const loadDashboard = async () => {
    try {
      setRefreshing(true);

      const currentSeller =
        getLoggedInSeller();

      if (!currentSeller) {
        navigate("/login");
        return;
      }

      setSeller(currentSeller);

      await Promise.all([
        loadProducts(),
        loadWallet(),
        loadOrders(),
      ]);
    } catch (error) {
      console.error(
        "Dashboard loading error:",
        error
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // =========================================================
  // INITIAL LOAD
  // =========================================================

  useEffect(() => {
    loadDashboard();
  }, []);

  // =========================================================
  // SELLER NAME
  // =========================================================

  const sellerName =
    seller?.businessName ||
    seller?.name ||
    seller?.fullName ||
    seller?.username ||
    "Seller";

  // =========================================================
  // BUSINESS NAME
  // =========================================================

  const businessName =
    seller?.businessName ||
    seller?.name ||
    "Your Store";

  // =========================================================
  // REAL WALLET VALUES
  // =========================================================

  const lifetimeEarnings = Number(
    wallet?.lifetimeEarnings ??
      wallet?.totalEarnings ??
      wallet?.totalRevenue ??
      wallet?.earnings ??
      0
  );

  const availableBalance = Number(
    wallet?.availableBalance ??
      wallet?.balance ??
      wallet?.available ??
      0
  );

  const awaitingSettlement = Number(
    wallet?.awaitingSettlement ??
      wallet?.pendingBalance ??
      wallet?.pending ??
      0
  );

  const totalWithdrawn = Number(
    wallet?.totalWithdrawn ??
      wallet?.withdrawn ??
      0
  );

  // =========================================================
  // PRODUCT COUNT
  // =========================================================

  const totalProducts =
    products.length;

  // =========================================================
  // ORDER STATUS
  // =========================================================

  const getOrderStatus = (order) => {
    return String(
      order?.status ||
        order?.orderStatus ||
        ""
    ).toLowerCase();
  };

  const deliveredOrders = orders.filter(
    (order) => {
      const status =
        getOrderStatus(order);

      return [
        "delivered",
        "completed",
      ].includes(status);
    }
  ).length;

  const pendingOrders = orders.filter(
    (order) => {
      const status =
        getOrderStatus(order);

      return [
        "pending",
        "processing",
        "confirmed",
        "accepted",
      ].includes(status);
    }
  ).length;

  const shippingOrders = orders.filter(
    (order) => {
      const status =
        getOrderStatus(order);

      return [
        "shipping",
        "shipped",
        "out_for_delivery",
        "out-for-delivery",
      ].includes(status);
    }
  ).length;

  const cancelledOrders = orders.filter(
    (order) => {
      const status =
        getOrderStatus(order);

      return [
        "cancelled",
        "canceled",
        "rejected",
      ].includes(status);
    }
  ).length;

  // =========================================================
  // UNIQUE CUSTOMERS
  // =========================================================

  const totalCustomers = useMemo(() => {
    const ids = new Set();

    orders.forEach((order) => {
      const customerId =
        order?.customer?._id ||
        order?.customer?.id ||
        order?.user?._id ||
        order?.user?.id ||
        order?.customerId ||
        order?.userId;

      if (customerId) {
        ids.add(String(customerId));
      }
    });

    return ids.size;
  }, [orders]);

  // =========================================================
  // TOTAL ORDER REVENUE
  // =========================================================

  const orderRevenue = useMemo(() => {
    return orders.reduce(
      (total, order) => {
        const amount =
          Number(
            order?.totalAmount ??
              order?.total ??
              order?.amount ??
              order?.grandTotal ??
              0
          );

        return total + amount;
      },
      0
    );
  }, [orders]);

  /*
   * Prefer wallet lifetime earnings.
   * If wallet does not have earnings but orders do,
   * use the real order total.
   */

  const displayedRevenue =
    lifetimeEarnings > 0
      ? lifetimeEarnings
      : orderRevenue;

  // =========================================================
  // LOW STOCK PRODUCTS
  // =========================================================

  const lowStockProducts = useMemo(() => {
    return products
      .filter((product) => {
        const stock = Number(
          product?.stock ??
            product?.quantity ??
            0
        );

        return stock <= 10;
      })
      .sort((a, b) => {
        const stockA = Number(
          a?.stock ??
            a?.quantity ??
            0
        );

        const stockB = Number(
          b?.stock ??
            b?.quantity ??
            0
        );

        return stockA - stockB;
      })
      .slice(0, 5);
  }, [products]);

  // =========================================================
  // TOP PRODUCTS
  // =========================================================

  const topProducts = useMemo(() => {
    return [...products]
      .sort((a, b) => {
        const salesA = Number(
          a?.totalSold ??
            a?.sold ??
            a?.sales ??
            0
        );

        const salesB = Number(
          b?.totalSold ??
            b?.sold ??
            b?.sales ??
            0
        );

        return salesB - salesA;
      })
      .slice(0, 5);
  }, [products]);

  // =========================================================
  // RECENT ORDERS
  // =========================================================

  const recentOrders = useMemo(() => {
    return [...orders]
      .sort((a, b) => {
        return (
          new Date(
            b?.createdAt ||
              b?.date ||
              0
          ) -
          new Date(
            a?.createdAt ||
              a?.date ||
              0
          )
        );
      })
      .slice(0, 5);
  }, [orders]);

  // =========================================================
  // STAT CARDS
  // EXACTLY 3 + 3
  // =========================================================

  const stats = [
    {
      title: "Revenue",
      value: `â‚¹${displayedRevenue.toLocaleString(
        "en-IN"
      )}`,
      description: "Lifetime earnings",
      icon: IndianRupee,
      className: "stat-green",
    },

    {
      title: "Orders",
      value: totalOrdersSafe(orders),
      description: "Total seller orders",
      icon: ShoppingCart,
      className: "stat-blue",
    },

    {
      title: "Products",
      value: totalProducts,
      description: "Marketplace products",
      icon: Package,
      className: "stat-orange",
    },

    {
      title: "Customers",
      value: totalCustomers,
      description: "Unique customers",
      icon: Users,
      className: "stat-purple",
    },

    {
      title: "Pending",
      value: pendingOrders,
      description: "Orders requiring action",
      icon: Clock3,
      className: "stat-yellow",
    },

    {
      title: "Balance",
      value: `â‚¹${availableBalance.toLocaleString(
        "en-IN"
      )}`,
      description: "Available to withdraw",
      icon: WalletCards,
      className: "stat-gold",
    },
  ];

  // =========================================================
  // LOADING
  // =========================================================

  if (loading) {
    return (
      <div className="seller-dashboard-layout">
        <Sidebar />

        <div className="seller-dashboard-main">
          <Navbar />

          <main className="seller-dashboard-content">
            <div className="dashboard-loading">
              <div className="loading-spinner"></div>

              <h2>
                Loading Seller Dashboard
              </h2>

              <p>
                Fetching your store data...
              </p>
            </div>
          </main>
        </div>
      </div>
    );
  }

  // =========================================================
  // MAIN
  // =========================================================

  return (
    <div className="seller-dashboard-layout">

      {/* =====================================================
          SIDEBAR
      ===================================================== */}

      <Sidebar />

      {/* =====================================================
          MAIN AREA
      ===================================================== */}

      <div className="seller-dashboard-main">

        {/* ===================================================
            FIXED NAVBAR
        =================================================== */}

        <Navbar />

        {/* ===================================================
            PAGE CONTENT
        =================================================== */}

        <main className="seller-dashboard-content">

          {/* =================================================
              WELCOME SECTION
          ================================================= */}

          <section className="dashboard-welcome">

            <div className="welcome-text">

              <span className="welcome-label">
                SELLER DASHBOARD
              </span>

              <h1>
                Welcome, {sellerName}
                <span className="welcome-wave">
                  ðŸ‘‹
                </span>
              </h1>

              <p>
                Here's what's happening with{" "}
                <strong>
                  {businessName}
                </strong>{" "}
                today.
              </p>

            </div>

            <div className="welcome-actions">

              <button
                className="refresh-button"
                onClick={loadDashboard}
                disabled={refreshing}
              >
                <RefreshCw
                  size={17}
                  className={
                    refreshing
                      ? "refresh-spin"
                      : ""
                  }
                />

                {refreshing
                  ? "Refreshing..."
                  : "Refresh"}
              </button>

              <button
                className="add-product-button"
                onClick={() =>
                  navigate(
                    "/seller/add-product"
                  )
                }
              >
                <Plus size={18} />

                Add Product
              </button>

            </div>

          </section>

          {/* =================================================
              SIX STAT CARDS
              3 + 3
          ================================================= */}

          <section className="stats-section">

            <div className="stats-grid">

              {stats.map((card) => {

                const Icon =
                  card.icon;

                return (
                  <article
                    className={`stat-card ${card.className}`}
                    key={card.title}
                  >

                    <div className="stat-card-icon">
                      <Icon size={23} />
                    </div>

                    <div className="stat-card-content">

                      <span className="stat-card-title">
                        {card.title}
                      </span>

                      <strong className="stat-card-value">
                        {card.value}
                      </strong>

                      <span className="stat-card-description">
                        {card.description}
                      </span>

                    </div>

                  </article>
                );
              })}

            </div>

          </section>

          {/* =================================================
              MAIN ANALYTICS ROW
          ================================================= */}

          <section className="dashboard-main-grid">

            {/* ===============================================
                SALES OVERVIEW
            =============================================== */}

            <article className="dashboard-panel sales-overview">

              <div className="panel-header">

                <div>
                  <h2>
                    Sales Overview
                  </h2>

                  <p>
                    Real order performance
                  </p>
                </div>

                <div className="panel-revenue">
                  <strong>
                    â‚¹
                    {displayedRevenue.toLocaleString(
                      "en-IN"
                    )}
                  </strong>

                  <span>
                    Total revenue
                  </span>
                </div>

              </div>

              <div className="sales-status-grid">

                <div className="sales-status delivered">

                  <div className="status-icon">
                    <CheckCircle2 size={18} />
                  </div>

                  <div>
                    <strong>
                      {deliveredOrders}
                    </strong>

                    <span>
                      Delivered
                    </span>
                  </div>

                </div>


                <div className="sales-status pending">

                  <div className="status-icon">
                    <Clock3 size={18} />
                  </div>

                  <div>
                    <strong>
                      {pendingOrders}
                    </strong>

                    <span>
                      Pending
                    </span>
                  </div>

                </div>


                <div className="sales-status shipping">

                  <div className="status-icon">
                    <Truck size={18} />
                  </div>

                  <div>
                    <strong>
                      {shippingOrders}
                    </strong>

                    <span>
                      Shipping
                    </span>
                  </div>

                </div>


                <div className="sales-status cancelled">

                  <div className="status-icon">
                    <XCircle size={18} />
                  </div>

                  <div>
                    <strong>
                      {cancelledOrders}
                    </strong>

                    <span>
                      Cancelled
                    </span>
                  </div>

                </div>

              </div>

              <div className="progress-area">

                <div className="progress-row">

                  <div>
                    <span>
                      Delivered Orders
                    </span>
                  </div>

                  <strong>
                    {orders.length
                      ? Math.round(
                          (deliveredOrders /
                            orders.length) *
                            100
                        )
                      : 0}
                    %
                  </strong>

                </div>

                <div className="progress-track">
                  <div
                    className="progress-fill green"
                    style={{
                      width: `${
                        orders.length
                          ? Math.round(
                              (deliveredOrders /
                                orders.length) *
                                100
                            )
                          : 0
                      }%`,
                    }}
                  />
                </div>


                <div className="progress-row">

                  <div>
                    <span>
                      Pending Orders
                    </span>
                  </div>

                  <strong>
                    {orders.length
                      ? Math.round(
                          (pendingOrders /
                            orders.length) *
                            100
                        )
                      : 0}
                    %
                  </strong>

                </div>

                <div className="progress-track">
                  <div
                    className="progress-fill yellow"
                    style={{
                      width: `${
                        orders.length
                          ? Math.round(
                              (pendingOrders /
                                orders.length) *
                                100
                            )
                          : 0
                      }%`,
                    }}
                  />
                </div>

              </div>

            </article>


            {/* ===============================================
                QUICK SUMMARY
            =============================================== */}

            <article className="dashboard-panel quick-summary">

              <div className="panel-header">

                <div>
                  <h2>
                    Quick Summary
                  </h2>

                  <p>
                    Today's store activity
                  </p>
                </div>

              </div>

              <div className="summary-list">

                <div className="summary-row">

                  <div>
                    <strong>
                      Today's Sales
                    </strong>

                    <span>
                      From today's orders
                    </span>
                  </div>

                  <strong>
                    â‚¹0
                  </strong>

                </div>


                <div className="summary-row">

                  <div>
                    <strong>
                      Today's Orders
                    </strong>

                    <span>
                      Orders received today
                    </span>
                  </div>

                  <strong>
                    0
                  </strong>

                </div>


                <div className="summary-row">

                  <div>
                    <strong>
                      Pending Delivery
                    </strong>

                    <span>
                      Orders requiring action
                    </span>
                  </div>

                  <strong>
                    {pendingOrders}
                  </strong>

                </div>


                <div className="summary-row">

                  <div>
                    <strong>
                      Cancelled Orders
                    </strong>

                    <span>
                      Cancelled or rejected
                    </span>
                  </div>

                  <strong>
                    {cancelledOrders}
                  </strong>

                </div>


                <div className="summary-row">

                  <div>
                    <strong>
                      Available Balance
                    </strong>

                    <span>
                      Seller wallet balance
                    </span>
                  </div>

                  <strong>
                    â‚¹
                    {availableBalance.toLocaleString(
                      "en-IN"
                    )}
                  </strong>

                </div>

              </div>

            </article>

          </section>


          {/* =================================================
              BOTTOM GRID
          ================================================= */}

          <section className="dashboard-bottom-grid">

            {/* ===============================================
                RECENT ORDERS
            =============================================== */}

            <article className="dashboard-panel recent-orders">

              <div className="panel-header">

                <div>
                  <h2>
                    Recent Orders
                  </h2>

                  <p>
                    Latest customer orders
                  </p>
                </div>

                <button
                  className="panel-link"
                  onClick={() =>
                    navigate(
                      "/seller/orders"
                    )
                  }
                >
                  View All
                  <ArrowRight size={15} />
                </button>

              </div>

              {recentOrders.length === 0 ? (

                <div className="empty-panel">

                  <div className="empty-icon">
                    <ShoppingCart size={28} />
                  </div>

                  <h3>
                    No orders yet
                  </h3>

                  <p>
                    Your customer orders will
                    appear here.
                  </p>

                </div>

              ) : (

                <div className="orders-list">

                  {recentOrders.map(
                    (order, index) => {

                      const status =
                        getOrderStatus(
                          order
                        );

                      const customerName =
                        order?.customer
                          ?.name ||
                        order?.user
                          ?.name ||
                        order?.customerName ||
                        "Customer";

                      const amount =
                        Number(
                          order?.totalAmount ??
                            order?.total ??
                            order?.amount ??
                            0
                        );

                      return (
                        <div
                          className="order-row"
                          key={
                            order?._id ||
                            order?.id ||
                            index
                          }
                        >

                          <div className="order-info">

                            <strong>
                              #
                              {String(
                                order?._id ||
                                  order?.id ||
                                  index + 1
                              ).slice(-8)}
                            </strong>

                            <span>
                              {customerName}
                            </span>

                          </div>

                          <span
                            className={`order-status ${getStatusClass(
                              status
                            )}`}
                          >
                            {formatStatus(
                              status
                            )}
                          </span>

                          <strong className="order-amount">
                            â‚¹
                            {amount.toLocaleString(
                              "en-IN"
                            )}
                          </strong>

                        </div>
                      );
                    }
                  )}

                </div>

              )}

            </article>


            {/* ===============================================
                TOP PRODUCTS
            =============================================== */}

            <article className="dashboard-panel top-products">

              <div className="panel-header">

                <div>
                  <h2>
                    Top Products
                  </h2>

                  <p>
                    Based on product sales data
                  </p>
                </div>

                <button
                  className="text-link"
                  onClick={() =>
                    navigate(
                      "/seller/products"
                    )
                  }
                >
                  View
                </button>

              </div>

              {topProducts.length === 0 ? (

                <div className="empty-small">

                  <Package size={27} />

                  <span>
                    No product data available.
                  </span>

                </div>

              ) : (

                <div className="top-products-list">

                  {topProducts.map(
                    (product, index) => {

                      const image =
                        product?.images?.[0] ||
                        product?.image ||
                        "";

                      const imageUrl =
                        image
                          ? image.startsWith(
                              "http"
                            )
                            ? image
                            : `http://localhost:5000${image}`
                          : "";

                      const sold =
                        Number(
                          product?.totalSold ??
                            product?.sold ??
                            product?.sales ??
                            0
                        );

                      return (
                        <div
                          className="top-product-row"
                          key={
                            product?._id ||
                            index
                          }
                        >

                          <div className="product-thumb">

                            {imageUrl ? (

                              <img
                                src={imageUrl}
                                alt={
                                  product?.name ||
                                  "Product"
                                }
                                onError={(e) => {
                                  e.currentTarget.style.display =
                                    "none";
                                }}
                              />

                            ) : (

                              <Package size={20} />

                            )}

                          </div>


                          <div className="top-product-details">

                            <strong>
                              {product?.name ||
                                "Unnamed Product"}
                            </strong>

                            <span>
                              {sold} sold
                            </span>

                          </div>


                          <strong>
                            â‚¹
                            {Number(
                              product?.price ||
                                0
                            ).toLocaleString(
                              "en-IN"
                            )}
                          </strong>

                        </div>
                      );
                    }
                  )}

                </div>

              )}

            </article>


            {/* ===============================================
                LOW STOCK
            =============================================== */}

            <article className="dashboard-panel low-stock">

              <div className="panel-header">

                <div>
                  <h2>
                    Low Stock Alert
                  </h2>

                  <p>
                    Products needing attention
                  </p>
                </div>

                <button
                  className="text-link"
                  onClick={() =>
                    navigate(
                      "/seller/inventory"
                    )
                  }
                >
                  Inventory
                </button>

              </div>

              {lowStockProducts.length === 0 ? (

                <div className="stock-good">

                  <CheckCircle2 size={26} />

                  <div>
                    <strong>
                      All products have
                      sufficient stock.
                    </strong>

                    <span>
                      No inventory action
                      is currently required.
                    </span>
                  </div>

                </div>

              ) : (

                <div className="low-stock-list">

                  {lowStockProducts.map(
                    (product, index) => {

                      const stock =
                        Number(
                          product?.stock ??
                            product?.quantity ??
                            0
                        );

                      return (
                        <div
                          className="low-stock-row"
                          key={
                            product?._id ||
                            index
                          }
                        >

                          <div className="stock-product">

                            <AlertTriangle
                              size={18}
                            />

                            <div>
                              <strong>
                                {product?.name ||
                                  "Product"}
                              </strong>

                              <span>
                                Needs
                                restocking
                              </span>
                            </div>

                          </div>

                          <strong
                            className={
                              stock === 0
                                ? "stock-zero"
                                : "stock-low"
                            }
                          >
                            {stock} left
                          </strong>

                        </div>
                      );
                    }
                  )}

                </div>

              )}

            </article>

          </section>


          {/* =================================================
              STORE FOOTER CARD
          ================================================= */}

          <section className="seller-store-card">

            <div className="store-card-icon">
              <Store size={22} />
            </div>

            <div>

              <span>
                Seller Store
              </span>

              <strong>
                {businessName}
              </strong>

              <small>
                {seller?.email ||
                  "Seller account"}
              </small>

            </div>

            <button
              onClick={() =>
                navigate(
                  "/seller/profile"
                )
              }
            >
              <Eye size={16} />
              View Profile
            </button>

          </section>

        </main>

      </div>

    </div>
  );
}


// =============================================================
// HELPERS
// =============================================================

function totalOrdersSafe(orders) {
  return Array.isArray(orders)
    ? orders.length
    : 0;
}


function formatStatus(status) {
  if (!status) {
    return "Unknown";
  }

  return status
    .replace(/[_-]/g, " ")
    .replace(/\b\w/g, (letter) =>
      letter.toUpperCase()
    );
}


function getStatusClass(status) {
  if (
    [
      "delivered",
      "completed",
    ].includes(status)
  ) {
    return "status-delivered";
  }

  if (
    [
      "pending",
      "processing",
      "confirmed",
    ].includes(status)
  ) {
    return "status-pending";
  }

  if (
    [
      "shipping",
      "shipped",
      "out_for_delivery",
      "out-for-delivery",
    ].includes(status)
  ) {
    return "status-shipping";
  }

  if (
    [
      "cancelled",
      "canceled",
      "rejected",
    ].includes(status)
  ) {
    return "status-cancelled";
  }

  return "status-default";
}


export default SellerDashboard;
