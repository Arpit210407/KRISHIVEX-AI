import { useEffect, useState } from "react";
import api from "../services/api";

function RecentActivity() {
  const [activities, setActivities] = useState([]);

  const fetchActivities = async () => {
    try {
      const res = await api.get("/activity");
      setActivities(res.data);
    } catch (error) {
      console.error("Failed to load activities:", error);
    }
  };

  useEffect(() => {
    fetchActivities();

    const interval = setInterval(() => {
      fetchActivities();
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  const timeAgo = (date) => {
    const diff = Math.floor((new Date() - new Date(date)) / 1000);

    if (diff < 60) return `${diff} sec ago`;

    const minutes = Math.floor(diff / 60);
    if (minutes < 60) return `${minutes} min ago`;

    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours} hrs ago`;

    const days = Math.floor(hours / 24);
    return `${days} day${days > 1 ? "s" : ""} ago`;
  };

  return (
    <div className="activity">

      <div className="activity-header">
        <h2>📋 Recent Activities</h2>
      </div>

      {activities.length === 0 ? (
        <div className="empty-activity">
          <h3>No recent activity</h3>
          <p>
            Perform a crop recommendation or disease detection to see activities.
          </p>
        </div>
      ) : (
        activities.map((item) => (
          <div className="activity-card" key={item._id}>

            <div className="activity-icon">
              {item.icon}
            </div>

            <div className="activity-info">

              <h4>{item.type}</h4>

              <p>{item.message}</p>

              <span>{timeAgo(item.createdAt)}</span>

            </div>

          </div>
        ))
      )}

    </div>
  );
}

export default RecentActivity;