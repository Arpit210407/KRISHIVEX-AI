import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  Search,
  Moon,
  Sun,
  Bell,
  Mail,
  ChevronDown,
  User,
  Settings,
  LogOut,
  Store,
  CheckCircle,
  X,
} from "lucide-react";

import "./Navbar.css";

function Navbar() {
  const navigate = useNavigate();

  const profileRef = useRef(null);

  const [showProfile, setShowProfile] = useState(false);
  const [darkMode, setDarkMode] = useState(false);

  const [search, setSearch] = useState("");

  // =====================================================
  // USER STATE
  // =====================================================

  const [user, setUser] = useState(null);

  // =====================================================
  // LOAD REAL LOGGED-IN USER
  // =====================================================

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = () => {
    try {
      const possibleUsers = [
        localStorage.getItem("user"),
        localStorage.getItem("authUser"),
        localStorage.getItem("currentUser"),
        localStorage.getItem("seller"),
      ];

      let foundUser = null;

      for (const item of possibleUsers) {
        if (!item) continue;

        try {
          const parsed = JSON.parse(item);

          if (parsed && typeof parsed === "object") {
            foundUser = parsed;
            break;
          }
        } catch {
          // Ignore invalid JSON
        }
      }

      setUser(foundUser);
    } catch (error) {
      console.error(
        "Unable to load user:",
        error
      );
    }
  };

  // =====================================================
  // CLOSE DROPDOWN OUTSIDE CLICK
  // =====================================================

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (
        profileRef.current &&
        !profileRef.current.contains(event.target)
      ) {
        setShowProfile(false);
      }
    };

    document.addEventListener(
      "mousedown",
      handleOutsideClick
    );

    return () => {
      document.removeEventListener(
        "mousedown",
        handleOutsideClick
      );
    };
  }, []);

  // =====================================================
  // USER DETAILS
  // =====================================================

  const getUserName = () => {
    return (
      user?.name ||
      user?.fullName ||
      user?.username ||
      user?.businessName ||
      "Seller"
    );
  };

  const getBusinessName = () => {
    return (
      user?.businessName ||
      user?.companyName ||
      user?.shopName ||
      "Seller Account"
    );
  };

  const getEmail = () => {
    return (
      user?.email ||
      user?.emailAddress ||
      "No email available"
    );
  };

  const getMobile = () => {
    return (
      user?.mobile ||
      user?.phone ||
      user?.phoneNumber ||
      "Not available"
    );
  };

  const getRole = () => {
    if (user?.role === "seller") {
      return "Seller";
    }

    return (
      user?.role ||
      "Seller"
    );
  };

  const getInitials = () => {
    const name = getUserName()
      .trim()
      .split(" ")
      .filter(Boolean);

    if (name.length >= 2) {
      return (
        name[0][0] +
        name[1][0]
      ).toUpperCase();
    }

    return name[0]?.[0]?.toUpperCase() || "SE";
  };

  const getProfileImage = () => {
    return (
      user?.profileImage ||
      user?.profilePhoto ||
      user?.avatar ||
      user?.photo ||
      user?.image ||
      null
    );
  };

  // =====================================================
  // LOGOUT
  // =====================================================

  const handleLogout = () => {
    const confirmed = window.confirm(
      "Are you sure you want to logout?"
    );

    if (!confirmed) return;

    // Remove authentication data
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("authUser");
    localStorage.removeItem("currentUser");
    localStorage.removeItem("seller");

    // Remove optional seller-specific data
    localStorage.removeItem("sellerToken");
    localStorage.removeItem("sellerUser");

    // Close dropdown
    setShowProfile(false);

    // Redirect to login
    navigate("/login", {
      replace: true,
    });
  };

  // =====================================================
  // PROFILE
  // =====================================================

  const handleProfile = () => {
    setShowProfile(false);

    navigate("/seller/profile");
  };

  // =====================================================
  // SETTINGS
  // =====================================================

  const handleSettings = () => {
    setShowProfile(false);

    navigate("/seller/settings");
  };

  // =====================================================
  // SEARCH
  // =====================================================

  const handleSearch = (event) => {
    event.preventDefault();

    const value = search.trim();

    if (!value) return;

    // Products page
    navigate(
      `/seller/products?search=${encodeURIComponent(
        value
      )}`
    );
  };

  // =====================================================
  // DARK MODE
  // =====================================================

  const toggleDarkMode = () => {
    const nextMode = !darkMode;

    setDarkMode(nextMode);

    document.body.classList.toggle(
      "seller-dark-mode",
      nextMode
    );

    localStorage.setItem(
      "sellerDarkMode",
      String(nextMode)
    );
  };

  useEffect(() => {
    const savedMode =
      localStorage.getItem(
        "sellerDarkMode"
      );

    if (savedMode === "true") {
      setDarkMode(true);

      document.body.classList.add(
        "seller-dark-mode"
      );
    }
  }, []);

  // =====================================================
  // RETURN
  // =====================================================

  return (
    <header className="seller-navbar">

      {/* =================================================
          SEARCH
          ================================================= */}

      <form
        className="seller-navbar-search"
        onSubmit={handleSearch}
      >
        <Search size={19} />

        <input
          type="text"
          placeholder="Search products, orders, customers..."
          value={search}
          onChange={(e) =>
            setSearch(e.target.value)
          }
        />

        {search && (
          <button
            type="button"
            className="seller-search-clear"
            onClick={() =>
              setSearch("")
            }
          >
            <X size={15} />
          </button>
        )}
      </form>


      {/* =================================================
          RIGHT SIDE
          ================================================= */}

      <div className="seller-navbar-right">

        {/* DARK MODE */}

        <button
          type="button"
          className="seller-navbar-icon-btn"
          onClick={toggleDarkMode}
          title={
            darkMode
              ? "Light Mode"
              : "Dark Mode"
          }
        >
          {darkMode ? (
            <Sun size={19} />
          ) : (
            <Moon size={19} />
          )}
        </button>


        {/* NOTIFICATIONS */}

        <button
          type="button"
          className="seller-navbar-icon-btn notification-btn"
          onClick={() =>
            navigate(
              "/seller/notifications"
            )
          }
          title="Notifications"
        >
          <Bell size={19} />

          <span className="navbar-notification-badge">
            5
          </span>
        </button>


        {/* MESSAGES */}

        <button
          type="button"
          className="seller-navbar-icon-btn"
          onClick={() =>
            navigate(
              "/seller/messages"
            )
          }
          title="Messages"
        >
          <Mail size={19} />

          <span className="navbar-message-badge">
            2
          </span>
        </button>


        {/* =================================================
            USER PROFILE
            ================================================= */}

        <div
          className="seller-profile-wrapper"
          ref={profileRef}
        >

          <button
            type="button"
            className="seller-profile-trigger"
            onClick={() =>
              setShowProfile(
                (previous) =>
                  !previous
              )
            }
          >

            {/* AVATAR */}

            {getProfileImage() ? (

              <img
                src={getProfileImage()}
                alt={getUserName()}
                className="seller-navbar-avatar-image"
                onError={(event) => {
                  event.currentTarget.style.display =
                    "none";

                  event.currentTarget.nextSibling.style.display =
                    "flex";
                }}
              />

            ) : null}

            <div
              className="seller-navbar-avatar"
              style={{
                display:
                  getProfileImage()
                    ? "none"
                    : "flex",
              }}
            >
              {getInitials()}
            </div>


            {/* USER NAME */}

            <div className="seller-navbar-user-info">

              <strong>
                {getUserName()}
              </strong>

              <span>
                {getRole()}
              </span>

            </div>


            <ChevronDown
              size={17}
              className={
                showProfile
                  ? "profile-chevron rotate"
                  : "profile-chevron"
              }
            />

          </button>


          {/* =================================================
              PROFILE DROPDOWN
              ================================================= */}

          {showProfile && (

            <div className="seller-profile-dropdown">

              {/* PROFILE HEADER */}

              <div className="profile-dropdown-header">

                {getProfileImage() ? (

                  <img
                    src={getProfileImage()}
                    alt={getUserName()}
                    className="profile-dropdown-avatar-image"
                  />

                ) : (

                  <div className="profile-dropdown-avatar">
                    {getInitials()}
                  </div>

                )}

                <div className="profile-dropdown-user">

                  <strong>
                    {getUserName()}
                  </strong>

                  <span>
                    {getEmail()}
                  </span>

                  <small>
                    {getRole()}
                  </small>

                </div>

              </div>


              {/* BUSINESS */}

              <div className="profile-business-box">

                <div className="business-icon">
                  <Store size={17} />
                </div>

                <div>

                  <span>
                    Business
                  </span>

                  <strong>
                    {getBusinessName()}
                  </strong>

                </div>

              </div>


              {/* ACCOUNT DETAILS */}

              <div className="profile-account-details">

                <div>
                  <span>Email</span>

                  <strong>
                    {getEmail()}
                  </strong>
                </div>

                <div>
                  <span>Mobile</span>

                  <strong>
                    {getMobile()}
                  </strong>
                </div>

              </div>


              {/* MENU */}

              <div className="profile-dropdown-menu">

                <button
                  type="button"
                  onClick={
                    handleProfile
                  }
                >
                  <User size={17} />

                  <span>
                    My Profile
                  </span>
                </button>


                <button
                  type="button"
                  onClick={
                    handleSettings
                  }
                >
                  <Settings size={17} />

                  <span>
                    Account Settings
                  </span>
                </button>

              </div>


              {/* VERIFIED */}

              <div className="profile-verified">

                <CheckCircle size={15} />

                <span>
                  Seller account
                  authenticated
                </span>

              </div>


              {/* LOGOUT */}

              <button
                type="button"
                className="profile-logout-btn"
                onClick={
                  handleLogout
                }
              >
                <LogOut size={17} />

                <span>
                  Logout
                </span>
              </button>

            </div>

          )}

        </div>

      </div>

    </header>
  );
}

export default Navbar;