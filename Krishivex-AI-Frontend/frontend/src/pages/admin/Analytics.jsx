import React, { useEffect, useState } from "react";
import axios from "axios";
import "../../Styles/admin/Analytics.css";

const API = "http://localhost:5000/api/admin";

function Analytics() {
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalFarmers: 0,
    totalSellers: 0,
    totalProducts: 0,
    totalOrders: 0,
    totalRevenue: 0,
  });

  const [loading, setLoading] = useState(true);

  const token = localStorage.getItem("token");

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      const { data } = await axios.get(`${API}/analytics`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setStats(data);
    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="analytics-loading">
        Loading Analytics...
      </div>
    );
  }

  return (
    <div className="analytics-page">

      <div className="analytics-header">
        <h1>Admin Analytics Dashboard</h1>

        <button onClick={fetchAnalytics}>
          Refresh
        </button>
      </div>

      <div className="analytics-grid">

        <div className="analytics-card">
          <h3>Total Users</h3>
          <h1>{stats.totalUsers}</h1>
        </div>

        <div className="analytics-card">
          <h3>Farmers</h3>
          <h1>{stats.totalFarmers}</h1>
        </div>

        <div className="analytics-card">
          <h3>Sellers</h3>
          <h1>{stats.totalSellers}</h1>
        </div>

        <div className="analytics-card">
          <h3>Products</h3>
          <h1>{stats.totalProducts}</h1>
        </div>

        <div className="analytics-card">
          <h3>Orders</h3>
          <h1>{stats.totalOrders}</h1>
        </div>

        <div className="analytics-card revenue">
          <h3>Total Revenue</h3>
          <h1>₹ {stats.totalRevenue}</h1>
        </div>

      </div>

      <div className="analytics-summary">

        <h2>Platform Summary</h2>

        <table>

          <tbody>

            <tr>
              <td>Total Registered Users</td>
              <td>{stats.totalUsers}</td>
            </tr>

            <tr>
              <td>Total Farmers</td>
              <td>{stats.totalFarmers}</td>
            </tr>

            <tr>
              <td>Total Sellers</td>
              <td>{stats.totalSellers}</td>
            </tr>

            <tr>
              <td>Total Products</td>
              <td>{stats.totalProducts}</td>
            </tr>

            <tr>
              <td>Total Orders</td>
              <td>{stats.totalOrders}</td>
            </tr>

            <tr>
              <td>Total Revenue</td>
              <td>₹ {stats.totalRevenue}</td>
            </tr>

          </tbody>

        </table>

      </div>

    </div>
  );
}

export default Analytics;