import { useEffect, useState } from "react";

import {
  Users,
  Store,
  Package,
  ShoppingCart,
  IndianRupee,
  UserCheck,
  Clock,
  TrendingUp,
} from "lucide-react";

import Sidebar from "../../components/admin/Sidebar";
import Navbar from "../../components/admin/Navbar";
import api from "../../services/api";

import "../../Styles/admin/AdminDashboard.css";

function AdminDashboard() {
  const [stats, setStats] = useState({
    users: 0,
    farmers: 0,
    sellers: 0,
    products: 0,
    orders: 0,
    revenue: 0,
    pendingSellers: 0,
    pendingProducts: 0,
  });

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      const { data } = await api.get("/admin/dashboard");

      if (data?.success && data?.stats) {
        setStats({
          users: data.stats.users ?? 0,
          farmers: data.stats.farmers ?? 0,
          sellers: data.stats.sellers ?? 0,
          products: data.stats.products ?? 0,
          orders: data.stats.orders ?? 0,
          revenue: data.stats.revenue ?? 0,
          pendingSellers: data.stats.pendingSellers ?? 0,
          pendingProducts: data.stats.pendingProducts ?? 0,
        });
      }
    } catch (err) {
      console.error("Dashboard loading error:", err);
    } finally {
      setLoading(false);
    }
  };

  const cards = [
    {
      title: "Total Users",
      value: stats.users,
      icon: <Users size={30} />,
      color: "#2563eb",
    },
    {
      title: "Farmers",
      value: stats.farmers,
      icon: <UserCheck size={30} />,
      color: "#16a34a",
    },
    {
      title: "Sellers",
      value: stats.sellers,
      icon: <Store size={30} />,
      color: "#7c3aed",
    },
    {
      title: "Products",
      value: stats.products,
      icon: <Package size={30} />,
      color: "#ea580c",
    },
    {
      title: "Orders",
      value: stats.orders,
      icon: <ShoppingCart size={30} />,
      color: "#0891b2",
    },
    {
      title: "Revenue",
      value: `₹${Number(stats.revenue || 0).toLocaleString("en-IN")}`,
      icon: <IndianRupee size={30} />,
      color: "#059669",
    },
    {
      title: "Pending Sellers",
      value: stats.pendingSellers,
      icon: <Clock size={30} />,
      color: "#dc2626",
    },
    {
      title: "Pending Products",
      value: stats.pendingProducts,
      icon: <TrendingUp size={30} />,
      color: "#d97706",
    },
  ];

  return (
    <div className="admin-layout">

      {/* LEFT SIDEBAR */}
      <Sidebar />

      {/* RIGHT SIDE */}
      <main className="admin-main">

        {/* TOP NAVBAR */}
        <Navbar title="Admin Dashboard" />

        {/* PAGE CONTENT */}
        <div className="admin-content">

          <div className="dashboard-container">

            {/* PAGE HEADING */}
            <div className="dashboard-header">
              <div>
                <h1>Welcome Administrator 👋</h1>

                <p>
                  Monitor users, sellers, products and orders
                  from one place.
                </p>
              </div>
            </div>

            {/* STAT CARDS */}
            {loading ? (
              <div className="loading">
                Loading Dashboard...
              </div>
            ) : (
              <div className="stats-grid">

                {cards.map((card, index) => (
                  <div
                    className="stat-card"
                    key={index}
                  >

                    <div
                      className="stat-icon"
                      style={{
                        backgroundColor: card.color,
                      }}
                    >
                      {card.icon}
                    </div>

                    <div className="stat-info">
                      <h3>{card.value}</h3>
                      <span>{card.title}</span>
                    </div>

                  </div>
                ))}

              </div>
            )}

            {/* DASHBOARD LOWER SECTION */}
            <div className="dashboard-row">

              {/* REVENUE */}
              <div className="chart-box">

                <div className="box-header">
                  <div>
                    <h3>Revenue Overview</h3>
                    <p>Marketplace revenue performance</p>
                  </div>
                </div>

                <div className="chart-placeholder">
                  <TrendingUp size={32} />
                  <span>Revenue Chart</span>
                </div>

              </div>

              {/* RECENT ACTIVITY */}
              <div className="chart-box">

                <div className="box-header">
                  <div>
                    <h3>Recent Activity</h3>
                    <p>Latest marketplace activity</p>
                  </div>
                </div>

                <div className="activity-placeholder">

                  <div className="activity-item">
                    <UserCheck size={20} />
                    <span>
                      Latest users, approvals and orders
                      will appear here.
                    </span>
                  </div>

                </div>

              </div>

            </div>

          </div>

        </div>

      </main>

    </div>
  );
}

export default AdminDashboard;