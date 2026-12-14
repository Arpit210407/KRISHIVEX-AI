import { Link } from "react-router-dom";

function TopbarUser({ user }) {
  const getInitial = () => {
    return (
      user?.name
        ?.trim()
        .charAt(0)
        .toUpperCase() || "F"
    );
  };

  return (
    <div className="topbar-right">

      {/* Notification */}
      <button
        type="button"
        className="topbar-notification-btn"
        title="Notifications"
        aria-label="Notifications"
      >
        🔔
      </button>

      {/* Clickable Profile */}
      <Link
        to="/profile"
        className="topbar-profile-link"
        title="View My Profile"
        aria-label="Open my profile"
      >
        {/* Profile Icon */}
        <div className="topbar-profile-avatar">
          {user?.profilePicture ? (
            <img
              src={user.profilePicture}
              alt={
                user?.name ||
                "Farmer Profile"
              }
            />
          ) : (
            <span>
              {getInitial()}
            </span>
          )}
        </div>

        {/* Farmer Details */}
        <div className="topbar-profile-details">
          <strong>
            {user?.name || "Farmer"}
          </strong>

          <span>
            {user?.role === "admin"
              ? "Admin"
              : "Farmer"}
          </span>
        </div>
      </Link>

    </div>
  );
}

export default TopbarUser;