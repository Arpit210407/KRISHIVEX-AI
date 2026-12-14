import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

function RecentActivities() {
  const navigate = useNavigate();

  const [activities, setActivities] = useState([]);
  const [filteredActivities, setFilteredActivities] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  // ==========================================
  // Load Activities
  // ==========================================
  const loadActivities = async () => {
    try {
      const res = await api.get("/activity");

      setActivities(res.data);
    } catch (error) {
      console.error(
        "Failed to load activities:",
        error.response?.data || error.message
      );
    }
  };

  // ==========================================
  // Delete One Specific Activity
  // ==========================================
  const handleDelete = async (id, event) => {
    // Prevent activity card navigation
    event.stopPropagation();

    try {
      await api.delete(`/activity/${id}`);

      // Remove only the selected activity
      setActivities((prevActivities) =>
        prevActivities.filter(
          (activity) => activity._id !== id
        )
      );

      console.log("Activity deleted successfully");
    } catch (error) {
      console.error(
        "Failed to delete activity:",
        error.response?.data || error.message
      );

      alert("Failed to delete activity");
    }
  };

  // ==========================================
  // Load Activities + Auto Refresh
  // ==========================================
  useEffect(() => {
    loadActivities();

    const interval = setInterval(
      loadActivities,
      30000
    );

    return () => clearInterval(interval);
  }, []);

  // ==========================================
  // Search and Filter
  // ==========================================
  useEffect(() => {
    let data = [...activities];

    if (filter !== "All") {
      data = data.filter((item) =>
        item.type
          ?.toLowerCase()
          .includes(filter.toLowerCase())
      );
    }

    if (search.trim() !== "") {
      const searchText =
        search.toLowerCase();

      data = data.filter(
        (item) =>
          item.message
            ?.toLowerCase()
            .includes(searchText) ||
          item.type
            ?.toLowerCase()
            .includes(searchText)
      );
    }

    setFilteredActivities(data);
  }, [search, filter, activities]);

  // ==========================================
  // Time Ago
  // ==========================================
  const getTimeAgo = (date) => {
    const seconds = Math.floor(
      (new Date() - new Date(date)) / 1000
    );

    if (seconds < 60) {
      return `${seconds}s ago`;
    }

    const minutes = Math.floor(
      seconds / 60
    );

    if (minutes < 60) {
      return `${minutes}m ago`;
    }

    const hours = Math.floor(
      minutes / 60
    );

    if (hours < 24) {
      return `${hours}h ago`;
    }

    const days = Math.floor(
      hours / 24
    );

    return `${days}d ago`;
  };

  // ==========================================
  // Navigate Based on Activity Type
  // ==========================================
  const handleClick = (activity) => {
    switch (activity.type) {
      case "Crop Recommendation":
        navigate("/history");
        break;

      case "Disease Detection":
        navigate("/disease-history");
        break;

      case "Weather":
        navigate("/weather");
        break;

      case "Marketplace":
        navigate("/marketplace");
        break;

      case "Government Schemes":
        navigate("/schemes");
        break;

      default:
        navigate("/dashboard");
    }
  };

  return (
    <div className="activity-widget">

      {/* Header */}
      <div className="activity-top">

        <h2>📋 Recent Activities</h2>

        <input
          type="text"
          placeholder="Search..."
          value={search}
          onChange={(e) =>
            setSearch(e.target.value)
          }
          className="activity-search"
        />

      </div>

      {/* Filters */}
      <div className="activity-filters">

        <button
          className={
            filter === "All"
              ? "active-filter"
              : ""
          }
          onClick={() =>
            setFilter("All")
          }
        >
          All
        </button>

        <button
          className={
            filter === "Crop"
              ? "active-filter"
              : ""
          }
          onClick={() =>
            setFilter("Crop")
          }
        >
          🌾 Crop
        </button>

        <button
          className={
            filter === "Disease"
              ? "active-filter"
              : ""
          }
          onClick={() =>
            setFilter("Disease")
          }
        >
          🦠 Disease
        </button>

        <button
          className={
            filter === "Weather"
              ? "active-filter"
              : ""
          }
          onClick={() =>
            setFilter("Weather")
          }
        >
          🌦 Weather
        </button>

      </div>

      {/* Activities */}
      {filteredActivities.length === 0 ? (

        <div className="empty-activity">

          <h3>No Activities Found</h3>

          <p>
            Perform an AI operation to see
            recent activities.
          </p>

        </div>

      ) : (

        filteredActivities.map(
          (activity) => (

            <div
              key={activity._id}
              className="activity-card"
              onClick={() =>
                handleClick(activity)
              }
            >

              <div className="activity-left">

                <div className="activity-icon">
                  {activity.icon}
                </div>

              </div>

              <div className="activity-middle">

                <h4>
                  {activity.type}
                </h4>

                <p>
                  {activity.message}
                </p>

                <small>
                  {getTimeAgo(
                    activity.createdAt
                  )}
                </small>

              </div>

              <div className="activity-actions">

                {/* Delete Button */}
                <button
                  className="activity-delete-btn"
                  onClick={(event) =>
                    handleDelete(
                      activity._id,
                      event
                    )
                  }
                  title="Delete activity"
                >
                  🗑️
                </button>

                {/* Navigation Arrow */}
                <button
                  className="activity-arrow-btn"
                  onClick={(event) => {
                    event.stopPropagation();
                    handleClick(activity);
                  }}
                  title="View details"
                >
                  ➜
                </button>

              </div>

            </div>

          )
        )

      )}

    </div>
  );
}

export default RecentActivities;