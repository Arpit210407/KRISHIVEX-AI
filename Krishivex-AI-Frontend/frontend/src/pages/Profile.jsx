import {
  useEffect,
  useState,
} from "react";

import {
  Link,
  useNavigate,
} from "react-router-dom";

import Layout from "../components/Layout";
import api from "../services/api";

function Profile() {
  const navigate =
    useNavigate();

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

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  // ==========================================
  // LOAD CURRENT LOGGED-IN FARMER
  // ==========================================
  useEffect(() => {
    const loadProfile =
      async () => {
        try {
          setLoading(true);
          setError("");

          const token =
            localStorage.getItem(
              "token"
            );

          // No login token
          if (!token) {
            navigate(
              "/login",
              {
                replace: true,
              }
            );

            return;
          }

          // Get current logged-in farmer
          const response =
            await api.get(
              "/auth/me"
            );

          const currentUser =
            response.data.user;

          setUser(
            currentUser
          );

          // Keep localStorage synchronized
          localStorage.setItem(
            "user",
            JSON.stringify(
              currentUser
            )
          );
        } catch (error) {
          console.error(
            "PROFILE LOAD ERROR:",
            error.response?.data ||
              error.message
          );

          // Unauthorized
          if (
            error.response
              ?.status === 401
          ) {
            localStorage.removeItem(
              "token"
            );

            localStorage.removeItem(
              "user"
            );

            navigate(
              "/login",
              {
                replace: true,
              }
            );

            return;
          }

          setError(
            error.response?.data
              ?.message ||
              "Unable to load your profile."
          );
        } finally {
          setLoading(false);
        }
      };

    loadProfile();
  }, [navigate]);

  // ==========================================
  // LOGOUT
  // ==========================================
  const handleLogout = () => {
    localStorage.removeItem(
      "token"
    );

    localStorage.removeItem(
      "user"
    );

    navigate(
      "/login",
      {
        replace: true,
      }
    );
  };

  // ==========================================
  // GET USER INITIAL
  // ==========================================
  const getInitial = () => {
    return (
      user?.name
        ?.trim()
        ?.charAt(0)
        ?.toUpperCase() ||
      "F"
    );
  };

  // ==========================================
  // FORMAT DATE
  // ==========================================
  const formatDate = (
    date
  ) => {
    if (!date) {
      return "Not available";
    }

    return new Date(
      date
    ).toLocaleDateString(
      "en-IN",
      {
        day: "2-digit",
        month: "long",
        year: "numeric",
      }
    );
  };

  // ==========================================
  // LOADING
  // ==========================================
  if (loading) {
    return (
      <Layout>
        <div
          className="profile-page"
          style={{
            padding: "30px",
          }}
        >
          <div
            style={{
              minHeight: "300px",
              display: "flex",
              alignItems:
                "center",
              justifyContent:
                "center",
            }}
          >
            <p>
              Loading farmer
              profile...
            </p>
          </div>
        </div>
      </Layout>
    );
  }

  // ==========================================
  // ERROR
  // ==========================================
  if (error) {
    return (
      <Layout>
        <div
          className="profile-page"
          style={{
            padding: "30px",
          }}
        >
          <div
            style={{
              padding: "20px",
              background:
                "#fff1f2",
              border:
                "1px solid #fecdd3",
              borderRadius:
                "12px",
              color:
                "#be123c",
            }}
          >
            <h3>
              Unable to Load
              Profile
            </h3>

            <p>
              {error}
            </p>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>

      <div className="profile-page">

        {/* ==================================
            PAGE HEADER
        ================================== */}
        <div className="profile-page-heading">

          <div>
            <span className="profile-page-label">
              MY ACCOUNT
            </span>

            <h1>
              Farmer Profile
            </h1>

            <p>
              View and manage your
              personal and farming
              information.
            </p>
          </div>

          <Link
            to="/profile/edit"
            className="profile-edit-btn"
          >
            ✏️ Edit Profile
          </Link>

        </div>

        {/* ==================================
            MAIN PROFILE CARD
        ================================== */}
        <section className="profile-hero-card">

          <div className="profile-large-avatar">

            {user?.profilePicture ? (
              <img
                src={
                  user.profilePicture
                }
                alt={
                  user.name ||
                  "Farmer"
                }
              />
            ) : (
              <span>
                {getInitial()}
              </span>
            )}

          </div>

          <div className="profile-main-info">

            <span className="profile-role-badge">
              🌾{" "}
              {user?.role ===
              "admin"
                ? "ADMINISTRATOR"
                : "FARMER"}
            </span>

            <h2>
              {user?.name ||
                "Farmer"}
            </h2>

            <p>
              {user?.email ||
                "Email not added"}
            </p>

            <div className="profile-location">

              <span>
                📍
              </span>

              <span>
                {user?.village
                  ? `${user.village}, `
                  : ""}

                {user?.district
                  ? `${user.district}, `
                  : ""}

                {user?.state ||
                  "Location not added"}
              </span>

            </div>

          </div>

          <div className="profile-status">

            <span className="profile-status-dot">
            </span>

            Active Account

          </div>

        </section>

        {/* ==================================
            PROFILE INFORMATION GRID
        ================================== */}
        <div className="profile-content-grid">

          {/* PERSONAL INFORMATION */}
          <section className="profile-info-card">

            <div className="profile-card-heading">

              <div className="profile-card-icon">
                👤
              </div>

              <div>
                <h3>
                  Personal
                  Information
                </h3>

                <p>
                  Your account
                  information
                </p>
              </div>

            </div>

            <div className="profile-details-list">

              <div className="profile-detail-item">

                <span>
                  Full Name
                </span>

                <strong>
                  {user?.name ||
                    "Not added"}
                </strong>

              </div>

              <div className="profile-detail-item">

                <span>
                  Email Address
                </span>

                <strong>
                  {user?.email ||
                    "Not added"}
                </strong>

              </div>

              <div className="profile-detail-item">

                <span>
                  Mobile Number
                </span>

                <strong>
                  {user?.mobile ||
                    "Not added"}
                </strong>

              </div>

              <div className="profile-detail-item">

                <span>
                  Account Role
                </span>

                <strong>
                  {user?.role ===
                  "admin"
                    ? "Administrator"
                    : "Farmer"}
                </strong>

              </div>

            </div>

          </section>

          {/* FARM INFORMATION */}
          <section className="profile-info-card">

            <div className="profile-card-heading">

              <div className="profile-card-icon">
                🌾
              </div>

              <div>
                <h3>
                  Farm Information
                </h3>

                <p>
                  Your farming
                  profile details
                </p>
              </div>

            </div>

            <div className="profile-details-list">

              <div className="profile-detail-item">

                <span>
                  State
                </span>

                <strong>
                  {user?.state ||
                    "Not added"}
                </strong>

              </div>

              <div className="profile-detail-item">

                <span>
                  District
                </span>

                <strong>
                  {user?.district ||
                    "Not added"}
                </strong>

              </div>

              <div className="profile-detail-item">

                <span>
                  Village
                </span>

                <strong>
                  {user?.village ||
                    "Not added"}
                </strong>

              </div>

              <div className="profile-detail-item">

                <span>
                  Farm Area
                </span>

                <strong>
                  {Number(
                    user?.farmArea
                  ) > 0
                    ? `${user.farmArea} ${
                        user?.farmAreaUnit ||
                        "Acres"
                      }`
                    : "Not added"}
                </strong>

              </div>

              <div className="profile-detail-item">

                <span>
                  Farming Experience
                </span>

                <strong>
                  {Number(
                    user?.experience
                  ) > 0
                    ? `${user.experience} Years`
                    : "Not added"}
                </strong>

              </div>

            </div>

          </section>

        </div>

        {/* ==================================
            PREFERRED CROPS
        ================================== */}
        <section className="profile-info-card profile-full-card">

          <div className="profile-card-heading">

            <div className="profile-card-icon">
              🌱
            </div>

            <div>
              <h3>
                Preferred Crops
              </h3>

              <p>
                Crops you commonly
                grow or prefer
              </p>
            </div>

          </div>

          {user?.preferredCrops
            ?.length > 0 ? (

            <div className="profile-crop-tags">

              {user.preferredCrops.map(
                (
                  crop,
                  index
                ) => (
                  <span
                    key={`${crop}-${index}`}
                    className="profile-crop-tag"
                  >
                    🌱 {crop}
                  </span>
                )
              )}

            </div>

          ) : (

            <div className="profile-empty-crops">

              <span>
                🌱
              </span>

              <p>
                No preferred crops
                added yet.
              </p>

              <Link
                to="/profile/edit"
              >
                Add Crops
              </Link>

            </div>

          )}

        </section>

        {/* ==================================
            ACCOUNT INFORMATION
        ================================== */}
        <section className="profile-info-card profile-full-card">

          <div className="profile-card-heading">

            <div className="profile-card-icon">
              🔐
            </div>

            <div>
              <h3>
                Account Information
              </h3>

              <p>
                Krishivex AI
                account details
              </p>
            </div>

          </div>

          <div className="profile-account-grid">

            <div>
              <span>
                Member Since
              </span>

              <strong>
                {formatDate(
                  user?.createdAt
                )}
              </strong>
            </div>

            <div>
              <span>
                Last Login
              </span>

              <strong>
                {formatDate(
                  user?.lastLogin
                )}
              </strong>
            </div>

            <div>
              <span>
                Account Status
              </span>

              <strong className="profile-active-text">
                ● Active
              </strong>
            </div>

          </div>

        </section>

        {/* ==================================
            ACTION BUTTONS
        ================================== */}
        <div className="profile-actions">

          <Link
            to="/dashboard"
            className="profile-dashboard-btn"
          >
            ← Back to Dashboard
          </Link>

          <div className="profile-right-actions">

            <Link
              to="/profile/edit"
              className="profile-edit-action-btn"
            >
              ✏️ Edit Profile
            </Link>

            <button
              type="button"
              className="profile-logout-btn"
              onClick={
                handleLogout
              }
            >
              ↪ Logout
            </button>

          </div>

        </div>

      </div>

    </Layout>
  );
}

export default Profile;