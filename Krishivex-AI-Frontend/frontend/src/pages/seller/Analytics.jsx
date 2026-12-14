import { useEffect, useState } from "react";
import Sidebar from "../../components/seller/Sidebar";
import Navbar from "../../components/seller/Navbar";
import api from "../../services/api";

import "../../Styles/seller/analytics.css";

function Analytics() {

  const [stats, setStats] = useState({
    totalProducts: 0,
    totalOrders: 0,
    totalRevenue: 0,
    pendingOrders: 0,
    completedOrders: 0,
  });

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAnalytics();
  }, []);

  const loadAnalytics = async () => {

    try {

      const { data } = await api.get(
        "/seller/analytics"
      );

      setStats(data);

    } catch (err) {

      console.error(err);

    } finally {

      setLoading(false);

    }

  };

  return (

    <div className="seller-layout">

      <Sidebar />

      <div className="seller-main">

        <Navbar />

        <div className="analytics-page">

          <h1>Analytics</h1>

          <p>Sales performance overview</p>

          {loading ? (

            <h2>Loading...</h2>

          ) : (

            <div className="analytics-grid">

              <div className="analytics-card">
                <h2>{stats.totalProducts}</h2>
                <p>Total Products</p>
              </div>

              <div className="analytics-card">
                <h2>{stats.totalOrders}</h2>
                <p>Total Orders</p>
              </div>

              <div className="analytics-card">
                <h2>â‚¹{stats.totalRevenue}</h2>
                <p>Total Revenue</p>
              </div>

              <div className="analytics-card">
                <h2>{stats.pendingOrders}</h2>
                <p>Pending Orders</p>
              </div>

              <div className="analytics-card">
                <h2>{stats.completedOrders}</h2>
                <p>Completed Orders</p>
              </div>

            </div>

          )}

        </div>

      </div>

    </div>

  );

}

export default Analytics;
