import {
  useEffect,
  useState,
} from "react";

import {
  Link,
} from "react-router-dom";

import api from "../services/api";

function Header() {
  const [user, setUser] =
    useState(() => {
      try {
        const savedUser =
          localStorage.getItem(
            "user"
          );

        return savedUser
          ? JSON.parse(savedUser)
          : null;
      } catch {
        return null;
      }
    });

  // ==========================================
  // LOAD CURRENT LOGGED-IN FARMER
  // ==========================================
  useEffect(() => {
    const loadCurrentUser =
      async () => {
        try {
          const token =
            localStorage.getItem(
              "token"
            );

          if (!token) {
            setUser(null);
            return;
          }

          const response =
            await api.get(
              "/auth/me"
            );

          const currentUser =
            response.data.user;

          setUser(
            currentUser
          );

          // Keep browser storage synchronized
          localStorage.setItem(
            "user",
            JSON.stringify(
              currentUser
            )
          );
        } catch (error) {
          console.error(
            "HEADER USER ERROR:",
            error.response?.data ||
              error.message
          );
        }
      };

    loadCurrentUser();
  }, []);

  // ==========================================
  // GET FARMER INITIAL
  // ==========================================
  const getUserInitial = () => {
    return (
      user?.name
        ?.trim()
        ?.charAt(0)
        ?.toUpperCase() ||
      "F"
    );
  };

  return (
    <header className="topbar">

      {/* ==============================
          SEARCH
      ============================== */}
      <div className="topbar-search">

        <input
          type="text"
          placeholder="Search crops..."
          aria-label="Search crops"
        />

      </div>

      {/* ==============================
          RIGHT SIDE
      ============================== */}
      <div className="topbar-user-section">

        {/* Notification */}
        <button
          type="button"
          className="notification-btn"
          title="Notifications"
          aria-label="Notifications"
        >
          🔔
        </button>

        {/* ==============================
            CLICKABLE FARMER PROFILE
        ============================== */}
        <Link
          to="/profile"
          className="topbar-profile-link"
          title="View My Profile"
          aria-label="Open my profile"
        >

          {/* Profile Picture or Initial */}
          {user?.profilePicture ? (

            <img
              src={
                user.profilePicture
              }
              alt={
                user.name ||
                "Farmer"
              }
              className="topbar-user-image"
            />

          ) : (

            <div className="topbar-user-avatar">

              {getUserInitial()}

            </div>

          )}

          {/* Dynamic Farmer Information */}
          <div className="topbar-user-info">

            <strong>
              {user?.name ||
                "Farmer"}
            </strong>

            <span>
              {user?.role ===
              "admin"
                ? "Administrator"
                : "Farmer"}
            </span>

          </div>

        </Link>

      </div>

    </header>
  );
}

export default Header;