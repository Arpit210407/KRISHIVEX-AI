import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import Layout from "../components/Layout";

import Charts from "../components/Charts";
import WeatherWidget from "../components/WeatherWidget";
import SoilHealth from "../components/SoilHealth";
import CalendarWidget from "../components/CalendarWidget";
import RecentActivities from "../components/RecentActivities";
import Notifications from "../components/Notifications";
import FarmMap from "../components/FarmMap";
import ProfileCard from "../components/ProfileCard";

import api from "../services/api";

function Dashboard() {
  const navigate = useNavigate();

  /* ==========================
      STATES
  ========================== */

  const [user, setUser] = useState(null);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const [recommendedProducts, setRecommendedProducts] = useState([]);

  const [recentOrders, setRecentOrders] = useState([]);

  /* ==========================
      DASHBOARD CARDS
  ========================== */

  const cards = [
    
  ];

  /* ==========================
      LOAD DASHBOARD
  ========================== */

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      const token = localStorage.getItem("token");

      if (!token) {
        navigate("/login");
        return;
      }

      const response = await api.get("/auth/me");

      const currentUser = response.data.user;

      setUser(currentUser);

      localStorage.setItem(
        "user",
        JSON.stringify(currentUser)
      );

    } catch (err) {
      console.error(err);

      setError(
        err?.response?.data?.message ||
          "Unable to load dashboard."
      );
    } finally {
      setLoading(false);
    }
  };

  /* ==========================
      NAVIGATION
  ========================== */

  const openPage = (path) => {
    navigate(path);
  };

  /* ==========================
      LOADING
  ========================== */

  if (loading) {
    return (
      <Layout>
        <div className="dashboard-loading">
          <h2>Loading Dashboard...</h2>
        </div>
      </Layout>
    );
  }

  /* ==========================
      MAIN RETURN
  ========================== */

  return (
    <Layout>
      <div className="dashboard-container">
              {/* ======================================
          HEADER
      ====================================== */}

      <div className="dashboard-header">

        <div className="dashboard-header-left">

          <span className="dashboard-badge">
            🌾 KRISHIMITRA AI
          </span>

          <h1>
            Welcome,
            <span className="farmer-name">
              {" "}
              {user?.name || "Farmer"}
            </span>
            👋
          </h1>

          

        </div>

        <div className="dashboard-profile">

          {user?.profilePicture ? (

            <img
              src={user.profilePicture}
              alt="Profile"
              className="profile-image"
            />

          ) : (

            <div className="profile-avatar">
              {user?.name?.charAt(0).toUpperCase() || "F"}
            </div>

          )}

          <div>

            <h3>{user?.name}</h3>

            <p>📧 {user?.email}</p>

            <p>📱 {user?.mobile}</p>

          </div>

        </div>

      </div>

      {/* ======================================
          ERROR
      ====================================== */}

      {error && (

        <div className="dashboard-error">

          ⚠ {error}

        </div>

      )}

      {/* ======================================
          STATISTICS
      ====================================== */}

      <div className="stats-grid">

        {cards.map((card, index) => (

          <div
            key={index}
            className="stats-card"
          >

            <div
              className="stats-icon"
              style={{
                background: card.color,
              }}
            >
              {card.icon}
            </div>

            <div>

              <h3>{card.title}</h3>

              <h2>{card.value}</h2>

            </div>

          </div>

        ))}

      </div>

      
      {/* ======================================
          MAIN DASHBOARD
      ====================================== */}

      <div className="dashboard-main-grid">

        {/* LEFT */}

        <div className="dashboard-left">

          <WeatherWidget />

          

          <Charts />

          <CalendarWidget />

        

        </div>

        {/* RIGHT */}

        <div className="dashboard-right">

          

          <RecentActivities />

          <ProfileCard user={user} />

        </div>

      </div>


      </div>
    </Layout>
  );
}

export default Dashboard;