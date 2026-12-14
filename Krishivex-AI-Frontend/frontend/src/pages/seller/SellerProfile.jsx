import React, { useEffect, useState } from "react";
import {
  User,
  Mail,
  Phone,
  MapPin,
  Store,
  ShieldCheck,
  BadgeCheck,
  Pencil,
  Save,
  X,
  Camera,
  Globe,
  
  Building2,
  FileText,
  ExternalLink,
  CheckCircle2,
  BriefcaseBusiness,
} from "lucide-react";

import Sidebar from "../../components/seller/Sidebar";
import Navbar from "../../components/seller/Navbar";
import api from "../../services/api";

import "../../Styles/seller/Profile.css";

const DEFAULT_PROFILE = {
  name: "",
  email: "",
  mobile: "",
  businessName: "",
  gst: "",
  pan: "",
  address: "",
  businessType: "Individual",
  about:
    "Trusted agriculture products seller providing quality seeds, fertilizers and farming equipment.",

  website: "",
 
  profileImage: "",
  coverImage: "",

  verified: false,
};

function SellerProfile() {
  const [profile, setProfile] = useState(DEFAULT_PROFILE);
  const [editData, setEditData] = useState(DEFAULT_PROFILE);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [editOpen, setEditOpen] = useState(false);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // =========================================================
  // GET LOGGED-IN USER
  // =========================================================

  const getStoredUser = () => {
    try {
      const storedUser =
        localStorage.getItem("user") ||
        localStorage.getItem("seller") ||
        localStorage.getItem("currentUser");

      if (!storedUser) return null;

      return JSON.parse(storedUser);
    } catch (err) {
      console.error("Unable to read stored user:", err);
      return null;
    }
  };

  // =========================================================
  // NORMALIZE USER DATA
  // =========================================================

  const normalizeProfile = (data = {}) => {
    const user = data.user || data.seller || data;

    return {
      name:
        user.name ||
        user.fullName ||
        user.username ||
        "",

      email:
        user.email ||
        "",

      mobile:
        user.mobile ||
        user.phone ||
        user.phoneNumber ||
        "",

      businessName:
        user.businessName ||
        user.storeName ||
        user.shopName ||
        "",

      gst:
        user.gst ||
        user.gstNumber ||
        "",

      pan:
        user.pan ||
        user.panNumber ||
        "",

      address:
        user.address ||
        user.location ||
        "",

      businessType:
        user.businessType ||
        "Individual",

      about:
        user.about ||
        user.description ||
        DEFAULT_PROFILE.about,

      website:
        user.website ||
        user.socialLinks?.website ||
        "",


      profileImage:
        user.profileImage ||
        user.avatar ||
        user.photo ||
        "",

      coverImage:
        user.coverImage ||
        user.bannerImage ||
        "",

      verified:
        Boolean(
          user.verified ||
          user.isVerified ||
          user.sellerVerified
        ),
    };
  };

  // =========================================================
  // LOAD PROFILE
  // =========================================================

  const loadProfile = async () => {
    try {
      setLoading(true);
      setError("");

      const storedUser = getStoredUser();

      // First use stored login data
      if (storedUser) {
        const localProfile = normalizeProfile(storedUser);

        setProfile(localProfile);
        setEditData(localProfile);
      }

      // Then try backend
      try {
        const response = await api.get("/seller/profile");

        const serverData =
          response?.data?.user ||
          response?.data?.seller ||
          response?.data?.profile ||
          response?.data;

        if (serverData) {
          const normalized = normalizeProfile(serverData);

          setProfile(normalized);
          setEditData(normalized);

          // Keep local login data updated
          const currentUser = getStoredUser();

          if (currentUser) {
            localStorage.setItem(
              "user",
              JSON.stringify({
                ...currentUser,
                ...serverData,
              })
            );
          }
        }
      } catch (apiError) {
        console.warn(
          "Seller profile API unavailable. Using login data.",
          apiError
        );
      }
    } catch (err) {
      console.error("Profile loading error:", err);
      setError("Unable to load seller profile.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProfile();
  }, []);

  // =========================================================
  // EDIT
  // =========================================================

  const openEdit = () => {
    setEditData({
      ...profile,
    });

    setMessage("");
    setError("");
    setEditOpen(true);
  };

  const closeEdit = () => {
    if (saving) return;

    setEditOpen(false);
    setEditData({
      ...profile,
    });
  };

  // =========================================================
  // FORM CHANGE
  // =========================================================

  const handleChange = (event) => {
    const { name, value } = event.target;

    setEditData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // =========================================================
  // URL NORMALIZATION
  // =========================================================

  const normalizeUrl = (value) => {
    if (!value) return "";

    const trimmed = value.trim();

    if (
      trimmed.startsWith("http://") ||
      trimmed.startsWith("https://")
    ) {
      return trimmed;
    }

    return `https://${trimmed}`;
  };

  // =========================================================
  // SOCIAL URL
  // =========================================================

  const openSocial = (url) => {
    if (!url) return;

    const finalUrl = normalizeUrl(url);

    window.open(
      finalUrl,
      "_blank",
      "noopener,noreferrer"
    );
  };

  // =========================================================
  // SAVE PROFILE
  // =========================================================

  const saveProfile = async (event) => {
    event.preventDefault();

    try {
      setSaving(true);
      setError("");
      setMessage("");

      const cleanedData = {
        ...editData,

        website: normalizeUrl(editData.website),
        
      };

      // -----------------------------------------------------
      // BACKEND
      // -----------------------------------------------------

      try {
        await api.put(
          "/seller/profile",
          cleanedData
        );
      } catch (apiError) {
        console.warn(
          "Profile API update failed. Saving locally.",
          apiError
        );
      }

      // -----------------------------------------------------
      // LOCAL STORAGE
      // -----------------------------------------------------

      const currentUser = getStoredUser();

      if (currentUser) {
        const updatedUser = {
          ...currentUser,
          ...cleanedData,
        };

        localStorage.setItem(
          "user",
          JSON.stringify(updatedUser)
        );
      }

      setProfile(cleanedData);
      setEditData(cleanedData);

      setMessage("Profile updated successfully.");

      setTimeout(() => {
        setEditOpen(false);
        setMessage("");
      }, 900);
    } catch (err) {
      console.error("Profile update error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to update profile."
      );
    } finally {
      setSaving(false);
    }
  };

  // =========================================================
  // IMAGE URL
  // =========================================================

  const getImageUrl = (image) => {
    if (!image) return "";

    if (
      image.startsWith("http://") ||
      image.startsWith("https://") ||
      image.startsWith("data:")
    ) {
      return image;
    }

    return `http://localhost:5000${image}`;
  };

  // =========================================================
  // INITIALS
  // =========================================================

  const getInitials = () => {
    const name = profile.name || "Seller";

    return name
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((word) => word[0])
      .join("")
      .toUpperCase();
  };

  // =========================================================
  // LOADING
  // =========================================================

  if (loading) {
    return (
      <div className="seller-profile-layout">
        <Sidebar />

        <div className="seller-profile-main">
          <Navbar />

          <main className="seller-profile-content">
            <div className="profile-loading">
              <div className="profile-spinner" />
              <p>Loading seller profile...</p>
            </div>
          </main>
        </div>
      </div>
    );
  }

  return (
    <div className="seller-profile-layout">

      {/* =====================================================
          SIDEBAR
      ===================================================== */}

      <Sidebar />

      {/* =====================================================
          MAIN
      ===================================================== */}

      <div className="seller-profile-main">

        {/* Fixed Navbar */}
        <Navbar />

        <main className="seller-profile-content">

          {/* =================================================
              HEADER
          ================================================= */}

          <div className="profile-page-header">

            <div>
              <div className="profile-eyebrow">
                SELLER ACCOUNT
              </div>

              <h1>My Profile</h1>

              <p>
                Manage your seller identity, store information
                and online presence.
              </p>
            </div>

            <button
              className="profile-edit-main-btn"
              onClick={openEdit}
            >
              <Pencil size={17} />
              Edit Profile
            </button>

          </div>

          {/* =================================================
              SUCCESS / ERROR
          ================================================= */}

          {message && (
            <div className="profile-alert success">
              <CheckCircle2 size={18} />
              {message}
            </div>
          )}

          {error && (
            <div className="profile-alert error">
              <X size={18} />
              {error}
            </div>
          )}

          {/* =================================================
              PROFILE HERO
          ================================================= */}

          <section className="profile-hero">

            <div
              className="profile-cover"
              style={
                profile.coverImage
                  ? {
                      backgroundImage: `url(${getImageUrl(
                        profile.coverImage
                      )})`,
                    }
                  : {}
              }
            >
              {!profile.coverImage && (
                <div className="cover-overlay-pattern" />
              )}

              <div className="cover-label">
                <Store size={15} />
                KrishiMitra Seller
              </div>
            </div>

            <div className="profile-hero-body">

              <div className="profile-avatar-wrapper">

                {profile.profileImage ? (
                  <img
                    src={getImageUrl(
                      profile.profileImage
                    )}
                    alt={profile.name}
                    className="profile-avatar-image"
                  />
                ) : (
                  <div className="profile-avatar">
                    {getInitials()}
                  </div>
                )}

                <div className="avatar-verified">
                  <CheckCircle2 size={17} />
                </div>

              </div>

              <div className="profile-main-info">

                <div className="profile-name-row">

                  <h2>
                    {profile.name || "Seller Name"}
                  </h2>

                  {profile.verified && (
                    <span className="verified-badge">
                      <BadgeCheck size={16} />
                      Verified Seller
                    </span>
                  )}

                </div>

                <p className="profile-store">
                  <Store size={16} />
                  {profile.businessName ||
                    "Your Agriculture Store"}
                </p>

                <div className="profile-meta">

                  {profile.address && (
                    <span>
                      <MapPin size={15} />
                      {profile.address}
                    </span>
                  )}

                  {profile.email && (
                    <span>
                      <Mail size={15} />
                      {profile.email}
                    </span>
                  )}

                </div>

              </div>

              <button
                className="hero-edit-btn"
                onClick={openEdit}
              >
                <Pencil size={16} />
                Edit
              </button>

            </div>
          </section>

          {/* =================================================
              INFORMATION GRID
          ================================================= */}

          <section className="profile-grid">

            {/* BUSINESS */}
            <div className="profile-card">

              <div className="card-heading">
                <div className="card-heading-icon green">
                  <Building2 size={20} />
                </div>

                <div>
                  <h3>Business Information</h3>
                  <p>Your registered store details</p>
                </div>
              </div>

              <div className="info-list">

                <InfoRow
                  label="Store Name"
                  value={
                    profile.businessName ||
                    "Not added"
                  }
                  icon={<Store size={17} />}
                />

                <InfoRow
                  label="Business Type"
                  value={
                    profile.businessType ||
                    "Individual"
                  }
                  icon={
                    <BriefcaseBusiness size={17} />
                  }
                />

                <InfoRow
                  label="GST Number"
                  value={
                    profile.gst ||
                    "Not added"
                  }
                  icon={<FileText size={17} />}
                />

                <InfoRow
                  label="PAN Number"
                  value={
                    profile.pan ||
                    "Not added"
                  }
                  icon={<FileText size={17} />}
                />

              </div>

            </div>

            {/* CONTACT */}
            <div className="profile-card">

              <div className="card-heading">
                <div className="card-heading-icon blue">
                  <User size={20} />
                </div>

                <div>
                  <h3>Contact Information</h3>
                  <p>Seller communication details</p>
                </div>
              </div>

              <div className="info-list">

                <InfoRow
                  label="Email"
                  value={
                    profile.email ||
                    "Not added"
                  }
                  icon={<Mail size={17} />}
                />

                <InfoRow
                  label="Mobile"
                  value={
                    profile.mobile ||
                    "Not added"
                  }
                  icon={<Phone size={17} />}
                />

                <InfoRow
                  label="Address"
                  value={
                    profile.address ||
                    "Not added"
                  }
                  icon={<MapPin size={17} />}
                />

              </div>

            </div>

            {/* ABOUT */}
            <div className="profile-card about-card">

              <div className="card-heading">
                <div className="card-heading-icon purple">
                  <FileText size={20} />
                </div>

                <div>
                  <h3>About Store</h3>
                  <p>How customers see your business</p>
                </div>
              </div>

              <p className="about-text">
                {profile.about ||
                  "Add a description about your store."}
              </p>

            </div>

            {/* ONLINE PRESENCE */}
            <div className="profile-card social-card">

              <div className="card-heading">
                <div className="card-heading-icon orange">
                  <Globe size={20} />
                </div>

                <div>
                  <h3>Online Presence</h3>
                  <p>
                    Manage your business links
                  </p>
                </div>
              </div>

              <div className="social-links">

                <SocialButton
                  icon={<Globe size={18} />}
                  label="Website"
                  url={profile.website}
                  onClick={openSocial}
                  className="website"
                />


              </div>

              <button
                className="manage-social-btn"
                onClick={openEdit}
              >
                <Pencil size={15} />
                Manage Social Links
              </button>

            </div>

          </section>

          {/* =================================================
              PROFILE STATUS
          ================================================= */}

          <section className="profile-status-card">

            <div className="status-icon">
              <ShieldCheck size={24} />
            </div>

            <div>
              <h3>Seller Account</h3>
              <p>
                Keep your seller information accurate so
                farmers can trust your store and contact you.
              </p>
            </div>

            <div className="status-right">
              <span className="status-dot" />
              Active
            </div>

          </section>

        </main>
      </div>

      {/* =====================================================
          EDIT MODAL
      ===================================================== */}

      {editOpen && (
        <div
          className="profile-modal-backdrop"
          onMouseDown={(event) => {
            if (
              event.target === event.currentTarget
            ) {
              closeEdit();
            }
          }}
        >

          <div className="profile-modal">

            <div className="modal-header">

              <div>
                <span className="modal-eyebrow">
                  SELLER SETTINGS
                </span>

                <h2>Edit Profile</h2>

                <p>
                  Update your business and contact
                  information.
                </p>
              </div>

              <button
                className="modal-close"
                onClick={closeEdit}
                disabled={saving}
              >
                <X size={21} />
              </button>

            </div>

            <form onSubmit={saveProfile}>

              {/* PERSONAL */}
              <div className="form-section">

                <div className="form-section-title">
                  <User size={18} />
                  Personal Information
                </div>

                <div className="form-grid">

                  <FormField
                    label="Full Name"
                    name="name"
                    value={editData.name}
                    onChange={handleChange}
                    placeholder="Enter seller name"
                    required
                  />

                  <FormField
                    label="Email Address"
                    name="email"
                    type="email"
                    value={editData.email}
                    onChange={handleChange}
                    placeholder="seller@example.com"
                    required
                  />

                  <FormField
                    label="Mobile Number"
                    name="mobile"
                    value={editData.mobile}
                    onChange={handleChange}
                    placeholder="+91 XXXXX XXXXX"
                  />

                  <FormField
                    label="Business Type"
                    name="businessType"
                    value={editData.businessType}
                    onChange={handleChange}
                    placeholder="Individual"
                  />

                </div>

              </div>

              {/* BUSINESS */}
              <div className="form-section">

                <div className="form-section-title">
                  <Store size={18} />
                  Business Information
                </div>

                <div className="form-grid">

                  <FormField
                    label="Store / Business Name"
                    name="businessName"
                    value={editData.businessName}
                    onChange={handleChange}
                    placeholder="Your Store Name"
                  />

                  <FormField
                    label="GST Number"
                    name="gst"
                    value={editData.gst}
                    onChange={handleChange}
                    placeholder="GST Number"
                  />

                  <FormField
                    label="PAN Number"
                    name="pan"
                    value={editData.pan}
                    onChange={handleChange}
                    placeholder="PAN Number"
                  />

                  <FormField
                    label="Business Address"
                    name="address"
                    value={editData.address}
                    onChange={handleChange}
                    placeholder="City, State"
                  />

                </div>

                <div className="form-field full-field">

                  <label>About Store</label>

                  <textarea
                    name="about"
                    value={editData.about}
                    onChange={handleChange}
                    placeholder="Tell farmers about your business..."
                    rows={4}
                  />

                </div>

              </div>

              {/* SOCIAL */}
              <div className="form-section">

                <div className="form-section-title">
                  <Globe size={18} />
                  Social & Business Links
                </div>

                <p className="social-help">
                  Add the public URLs of your business
                  profiles. These links will appear on your
                  seller profile and open in a new tab.
                </p>

                <div className="social-form-grid">

                  <SocialField
                    icon={<Globe size={17} />}
                    label="Website"
                    name="website"
                    value={editData.website}
                    onChange={handleChange}
                    placeholder="https://yourwebsite.com"
                  />https://yo

                </div>

              </div>

              {/* MODAL FOOTER */}
              <div className="modal-footer">

                <button
                  type="button"
                  className="cancel-btn"
                  onClick={closeEdit}
                  disabled={saving}
                >
                  <X size={17} />
                  Cancel
                </button>

                <button
                  type="submit"
                  className="save-profile-btn"
                  disabled={saving}
                >
                  {saving ? (
                    <>
                      <span className="button-spinner" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save size={17} />
                      Save Changes
                    </>
                  )}
                </button>

              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
}

// =============================================================
// INFO ROW
// =============================================================

function InfoRow({
  label,
  value,
  icon,
}) {
  return (
    <div className="info-row">

      <div className="info-row-icon">
        {icon}
      </div>

      <div className="info-row-content">
        <span>{label}</span>
        <strong>{value}</strong>
      </div>

    </div>
  );
}

// =============================================================
// FORM FIELD
// =============================================================

function FormField({
  label,
  name,
  value,
  onChange,
  placeholder,
  type = "text",
  required = false,
}) {
  return (
    <div className="form-field">

      <label htmlFor={name}>
        {label}
        {required && (
          <span className="required">*</span>
        )}
      </label>

      <input
        id={name}
        name={name}
        type={type}
        value={value || ""}
        onChange={onChange}
        placeholder={placeholder}
        required={required}
      />

    </div>
  );
}

// =============================================================
// SOCIAL FIELD
// =============================================================

function SocialField({
  icon,
  label,
  name,
  value,
  onChange,
  placeholder,
}) {
  return (
    <div className="social-field">

      <label htmlFor={name}>
        {icon}
        {label}
      </label>

      <div className="social-input-wrapper">

        <input
          id={name}
          name={name}
          type="url"
          value={value || ""}
          onChange={onChange}
          placeholder={placeholder}
        />

        {value && (
          <ExternalLink size={15} />
        )}

      </div>

    </div>
  );
}

// =============================================================
// SOCIAL BUTTON
// =============================================================

function SocialButton({
  icon,
  label,
  url,
  onClick,
  className,
}) {
  const active = Boolean(url);

  return (
    <button
      type="button"
      className={`social-button ${className} ${
        active ? "active" : "disabled"
      }`}
      onClick={() => active && onClick(url)}
      disabled={!active}
    >
      <span className="social-button-icon">
        {icon}
      </span>

      <span>
        <strong>{label}</strong>
        <small>
          {active
            ? "Open profile"
            : "Not added"}
        </small>
      </span>

      {active && (
        <ExternalLink
          size={14}
          className="social-external"
        />
      )}
    </button>
  );
}

export default SellerProfile;