import {
  useEffect,
  useState,
} from "react";

import {
  Link,
} from "react-router-dom";

import api from "../services/api";

function ProfileCard() {
  const [user, setUser] =
    useState(null);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  // ==========================================
  // LOAD CURRENT FARMER PROFILE
  // ==========================================
  const loadProfile = async () => {
    try {
      setLoading(true);
      setError("");

      const response =
        await api.get(
          "/auth/me"
        );

      const farmer =
        response.data.user;

      setUser(farmer);

      // Keep localStorage synchronized
      localStorage.setItem(
        "user",
        JSON.stringify(farmer)
      );
    } catch (error) {
      console.error(
        "PROFILE LOAD ERROR:",
        error.response?.data ||
          error.message
      );

      setError(
        error.response?.data
          ?.message ||
          "Unable to load farmer profile."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProfile();
  }, []);

  // ==========================================
  // LOADING
  // ==========================================
  if (loading) {
    return (
      <div className="widget farmer-profile-card">

        <div className="profile-loading">
          <div className="profile-loading-avatar">
          </div>

          <p>
            Loading farmer profile...
          </p>
        </div>

      </div>
    );
  }

  // ==========================================
  // ERROR
  // ==========================================
  if (error) {
    return (
      <div className="widget farmer-profile-card">

        <div className="profile-card-title">
          <h3>
            👤 Farmer Profile
          </h3>
        </div>

        <div className="profile-error">
          ⚠️ {error}
        </div>

      </div>
    );
  }

  // ==========================================
  // PROFILE
  // ==========================================
  return (
    <div className="widget farmer-profile-card">

      {/* ==============================
          CARD TITLE
      ============================== */}
      <div className="profile-card-title">

        <h3>
          👤 Farmer Profile
        </h3>

        <Link
          to="/profile/edit"
          className="profile-small-edit-btn"
          title="Edit farmer profile"
        >
          ✏️ Edit
        </Link>

      </div>

      {/* ==============================
          PROFILE HEADER
      ============================== */}
      <div className="profile-card-header">

        <div className="profile-avatar">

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
              {user?.name
                ?.trim()
                ?.charAt(0)
                ?.toUpperCase() ||
                "F"}
            </span>
          )}

        </div>

        <div className="profile-main-info">

          <span className="profile-role">
            FARMER
          </span>

          <h2>
            {user?.name ||
              "Farmer"}
          </h2>

          <p>
            {user?.email ||
              "No email available"}
          </p>

        </div>

      </div>

      {/* ==============================
          FARMER DETAILS
      ============================== */}
      <div className="profile-details">

        <div className="profile-detail-row">

          <span>
            📱 Mobile
          </span>

          <strong>
            {user?.mobile ||
              "Not added"}
          </strong>

        </div>

        <div className="profile-detail-row">

          <span>
            📍 State
          </span>

          <strong>
            {user?.state ||
              "Not added"}
          </strong>

        </div>

        <div className="profile-detail-row">

          <span>
            🏙 District
          </span>

          <strong>
            {user?.district ||
              "Not added"}
          </strong>

        </div>

        <div className="profile-detail-row">

          <span>
            🏡 Village
          </span>

          <strong>
            {user?.village ||
              "Not added"}
          </strong>

        </div>

        <div className="profile-detail-row">

          <span>
            🌾 Farm Area
          </span>

          <strong>
            {Number(
              user?.farmArea
            ) > 0
              ? `${
                  user.farmArea
                } ${
                  user.farmAreaUnit ||
                  "Acres"
                }`
              : "Not added"}
          </strong>

        </div>

        <div className="profile-detail-row">

          <span>
            🧑‍🌾 Experience
          </span>

          <strong>
            {Number(
              user?.experience
            ) > 0
              ? `${
                  user.experience
                } ${
                  Number(
                    user.experience
                  ) === 1
                    ? "Year"
                    : "Years"
                }`
              : "Not added"}
          </strong>

        </div>

      </div>

      {/* ==============================
          PREFERRED CROPS
      ============================== */}
      <div className="preferred-crops">

        <h4>
          🌱 Preferred Crops
        </h4>

        {user?.preferredCrops
          ?.length > 0 ? (

          <div className="crop-tags">

            {user.preferredCrops.map(
              (crop, index) => (

                <span
                  key={`${crop}-${index}`}
                  className="crop-tag"
                >
                  {crop}
                </span>

              )
            )}

          </div>

        ) : (

          <p className="no-preferred-crops">
            No preferred crops added yet.
          </p>

        )}

      </div>

      {/* ==============================
          MAIN EDIT BUTTON
      ============================== */}
      <Link
        to="/profile/edit"
        className="edit-profile-btn"
      >
        <span>
          ✏️
        </span>

        Edit Farmer Profile
      </Link>

    </div>
  );
}

export default ProfileCard;