import {
  useEffect,
  useState,
} from "react";

import {
  useNavigate,
} from "react-router-dom";

import Layout from "../components/Layout";
import api from "../services/api";

function EditProfile() {
  const navigate = useNavigate();

  const [formData, setFormData] =
    useState({
      name: "",
      state: "",
      district: "",
      village: "",
      farmArea: "",
      farmAreaUnit: "Acres",
      experience: "",
      preferredCrops: "",
    });

  const [loading, setLoading] =
    useState(true);

  const [saving, setSaving] =
    useState(false);

  const [error, setError] =
    useState("");

  const [success, setSuccess] =
    useState("");

  // ==========================================
  // LOAD CURRENT FARMER PROFILE
  // ==========================================
  useEffect(() => {
    const loadProfile = async () => {
      try {
        setLoading(true);
        setError("");

        const response =
          await api.get(
            "/auth/me"
          );

        const user =
          response.data.user;

        setFormData({
          name:
            user.name || "",

          state:
            user.state || "",

          district:
            user.district || "",

          village:
            user.village || "",

          farmArea:
            user.farmArea || "",

          farmAreaUnit:
            user.farmAreaUnit ||
            "Acres",

          experience:
            user.experience || "",

          preferredCrops:
            user.preferredCrops
              ?.join(", ") || "",
        });
      } catch (error) {
        console.error(
          "LOAD PROFILE ERROR:",
          error.response?.data ||
            error.message
        );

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
  }, []);

  // ==========================================
  // INPUT CHANGE
  // ==========================================
  const handleChange = (e) => {
    const {
      name,
      value,
    } = e.target;

    setFormData(
      (previousData) => ({
        ...previousData,

        [name]:
          value,
      })
    );

    if (error) {
      setError("");
    }

    if (success) {
      setSuccess("");
    }
  };

  // ==========================================
  // SAVE PROFILE
  // ==========================================
  const handleSubmit =
    async (e) => {
      e.preventDefault();

      try {
        setSaving(true);
        setError("");
        setSuccess("");

        const response =
          await api.put(
            "/auth/profile",
            {
              name:
                formData.name,

              state:
                formData.state,

              district:
                formData.district,

              village:
                formData.village,

              farmArea:
                formData.farmArea === ""
                  ? 0
                  : Number(
                      formData.farmArea
                    ),

              farmAreaUnit:
                formData.farmAreaUnit,

              experience:
                formData.experience === ""
                  ? 0
                  : Number(
                      formData.experience
                    ),

              preferredCrops:
                formData.preferredCrops,
            }
          );

        const updatedUser =
          response.data.user;

        // Keep localStorage synchronized
        localStorage.setItem(
          "user",
          JSON.stringify(
            updatedUser
          )
        );

        setSuccess(
          "Profile updated successfully."
        );

        // Update form with clean server data
        setFormData({
          name:
            updatedUser.name ||
            "",

          state:
            updatedUser.state ||
            "",

          district:
            updatedUser.district ||
            "",

          village:
            updatedUser.village ||
            "",

          farmArea:
            updatedUser.farmArea ||
            "",

          farmAreaUnit:
            updatedUser
              .farmAreaUnit ||
            "Acres",

          experience:
            updatedUser.experience ||
            "",

          preferredCrops:
            updatedUser
              .preferredCrops
              ?.join(", ") ||
            "",
        });
      } catch (error) {
        console.error(
          "UPDATE PROFILE ERROR:",
          error.response?.data ||
            error.message
        );

        setError(
          error.response?.data
            ?.message ||
            "Unable to update your profile."
        );
      } finally {
        setSaving(false);
      }
    };

  // ==========================================
  // LOADING
  // ==========================================
  if (loading) {
    return (
      <Layout>
        <div className="edit-profile-page">
          <div className="edit-profile-loading">
            Loading your profile...
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>

      <div className="edit-profile-page">

        {/* Header */}
        <div className="edit-profile-header">

          <div>
            <span className="profile-page-label">
              FARMER ACCOUNT
            </span>

            <h1>
              👤 Edit Farmer Profile
            </h1>

            <p>
              Keep your farm information
              updated for personalized
              Krishivex AI insights.
            </p>
          </div>

          <button
            type="button"
            className="profile-back-btn"
            onClick={() =>
              navigate(
                "/dashboard"
              )
            }
          >
            ← Back to Dashboard
          </button>

        </div>

        {/* Error */}
        {error && (
          <div className="profile-message profile-message-error">
            ⚠️ {error}
          </div>
        )}

        {/* Success */}
        {success && (
          <div className="profile-message profile-message-success">
            ✓ {success}
          </div>
        )}

        <div className="edit-profile-layout">

          {/* Profile Summary */}
          <div className="profile-summary-card">

            <div className="profile-summary-avatar">
              {formData.name
                ?.charAt(0)
                .toUpperCase() ||
                "F"}
            </div>

            <h2>
              {formData.name ||
                "Farmer"}
            </h2>

            <span>
              Krishivex AI Farmer
            </span>

            <div className="profile-summary-info">

              <div>
                <small>
                  Location
                </small>

                <strong>
                  {formData.district ||
                    formData.state ||
                    "Not added"}
                </strong>
              </div>

              <div>
                <small>
                  Farm Area
                </small>

                <strong>
                  {formData.farmArea
                    ? `${formData.farmArea} ${formData.farmAreaUnit}`
                    : "Not added"}
                </strong>
              </div>

              <div>
                <small>
                  Experience
                </small>

                <strong>
                  {formData.experience
                    ? `${formData.experience} Years`
                    : "Not added"}
                </strong>
              </div>

            </div>

          </div>

          {/* Edit Form */}
          <form
            className="edit-profile-form-card"
            onSubmit={
              handleSubmit
            }
          >

            <div className="profile-form-title">
              <h2>
                Farm Information
              </h2>

              <p>
                Update your personal and
                agricultural details.
              </p>
            </div>

            <div className="profile-form-grid">

              {/* Name */}
              <div className="profile-form-group">

                <label htmlFor="name">
                  Full Name
                </label>

                <input
                  id="name"
                  type="text"
                  name="name"
                  value={
                    formData.name
                  }
                  onChange={
                    handleChange
                  }
                  placeholder="Enter full name"
                  required
                />

              </div>

              {/* State */}
              <div className="profile-form-group">

                <label htmlFor="state">
                  State
                </label>

                <input
                  id="state"
                  type="text"
                  name="state"
                  value={
                    formData.state
                  }
                  onChange={
                    handleChange
                  }
                  placeholder="Uttar Pradesh"
                />

              </div>

              {/* District */}
              <div className="profile-form-group">

                <label htmlFor="district">
                  District
                </label>

                <input
                  id="district"
                  type="text"
                  name="district"
                  value={
                    formData.district
                  }
                  onChange={
                    handleChange
                  }
                  placeholder="Kanpur Nagar"
                />

              </div>

              {/* Village */}
              <div className="profile-form-group">

                <label htmlFor="village">
                  Village
                </label>

                <input
                  id="village"
                  type="text"
                  name="village"
                  value={
                    formData.village
                  }
                  onChange={
                    handleChange
                  }
                  placeholder="Enter village name"
                />

              </div>

              {/* Farm Area */}
              <div className="profile-form-group">

                <label htmlFor="farmArea">
                  Farm Area
                </label>

                <input
                  id="farmArea"
                  type="number"
                  name="farmArea"
                  min="0"
                  step="0.01"
                  value={
                    formData.farmArea
                  }
                  onChange={
                    handleChange
                  }
                  placeholder="12"
                />

              </div>

              {/* Farm Unit */}
              <div className="profile-form-group">

                <label htmlFor="farmAreaUnit">
                  Farm Area Unit
                </label>

                <select
                  id="farmAreaUnit"
                  name="farmAreaUnit"
                  value={
                    formData
                      .farmAreaUnit
                  }
                  onChange={
                    handleChange
                  }
                >
                  <option value="Acres">
                    Acres
                  </option>

                  <option value="Hectares">
                    Hectares
                  </option>

                  <option value="Bigha">
                    Bigha
                  </option>
                </select>

              </div>

              {/* Experience */}
              <div className="profile-form-group">

                <label htmlFor="experience">
                  Farming Experience
                  (Years)
                </label>

                <input
                  id="experience"
                  type="number"
                  name="experience"
                  min="0"
                  step="1"
                  value={
                    formData.experience
                  }
                  onChange={
                    handleChange
                  }
                  placeholder="5"
                />

              </div>

              {/* Preferred Crops */}
              <div className="profile-form-group profile-form-full">

                <label htmlFor="preferredCrops">
                  Preferred Crops
                </label>

                <input
                  id="preferredCrops"
                  type="text"
                  name="preferredCrops"
                  value={
                    formData
                      .preferredCrops
                  }
                  onChange={
                    handleChange
                  }
                  placeholder="Wheat, Rice, Maize"
                />

                <small>
                  Separate multiple crops
                  with commas.
                </small>

              </div>

            </div>

            {/* Actions */}
            <div className="profile-form-actions">

              <button
                type="button"
                className="profile-cancel-btn"
                onClick={() =>
                  navigate(
                    "/dashboard"
                  )
                }
              >
                Cancel
              </button>

              <button
                type="submit"
                className="profile-save-btn"
                disabled={saving}
              >
                {saving
                  ? "Saving..."
                  : "✓ Save Profile"}
              </button>

            </div>

          </form>

        </div>

      </div>

    </Layout>
  );
}

export default EditProfile;