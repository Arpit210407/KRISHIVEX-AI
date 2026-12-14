import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import {
  Search,
  Bell,
  Settings,
  Moon,
  Sun,
  RefreshCw,
  ChevronDown,
  User,
  LogOut,
  Lock,
  History,
  HelpCircle,
} from "lucide-react";

import "../../Styles/admin/Navbar.css";

function Navbar({ onRefresh }) {

  const navigate = useNavigate();
  const location = useLocation();
  const dropdownRef = useRef(null);

  const [search, setSearch] = useState("");

  const [theme, setTheme] = useState(
    localStorage.getItem("theme") || "light"
  );

  const [profileOpen, setProfileOpen] = useState(false);

  const [notificationOpen, setNotificationOpen] = useState(false);

  const user =
    JSON.parse(localStorage.getItem("user")) || {};

  const profileImage = user.profileImage
    ? `http://localhost:5000/${user.profileImage}`
    : `https://ui-avatars.com/api/?name=${encodeURIComponent(
        user.name || "Admin"
      )}&background=22c55e&color=ffffff`;

  const getPageTitle = () => {

    const path = location.pathname;

    if (path.startsWith("/admin/dashboard"))
      return "Dashboard";

    if (path.startsWith("/admin/users"))
      return "Users";

    if (path.startsWith("/admin/farmers"))
      return "Farmers";

    if (path.startsWith("/admin/sellers"))
      return "Sellers";

    if (path.startsWith("/admin/products"))
      return "Products";

    if (path.startsWith("/admin/orders"))
      return "Orders";

    if (path.startsWith("/admin/reports"))
      return "Reports";

    if (path.startsWith("/admin/profile"))
      return "My Profile";

    if (path.startsWith("/admin/settings"))
      return "Settings";

    if (path.startsWith("/admin/admin-management"))
      return "Admin Management";

    if (path.startsWith("/admin/notifications"))
      return "Notifications";

    return "Dashboard";
  };

  const pageTitle = getPageTitle();

  useEffect(() => {

    document.body.setAttribute(
      "data-theme",
      theme
    );

    localStorage.setItem(
      "theme",
      theme
    );

  }, [theme]);

  useEffect(() => {

    function handleOutsideClick(e) {

      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target)
      ) {

        setProfileOpen(false);
        setNotificationOpen(false);

      }

    }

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

  const toggleTheme = () => {

    setTheme((prev) =>
      prev === "light"
        ? "dark"
        : "light"
    );

  };

  const logout = () => {

    if (
      !window.confirm(
        "Are you sure you want to logout?"
      )
    )
      return;

    localStorage.removeItem("token");
    localStorage.removeItem("user");

    navigate("/admin/login");

  };

  const handleRefresh = () => {

    if (onRefresh) {

      onRefresh();

    } else {

      window.location.reload();

    }

  };
    return (

    <header className="admin-navbar">

      {/* ================= LEFT ================= */}

      <div className="navbar-left">

        <div className="page-details">

          <h2>{pageTitle}</h2>

          <div className="breadcrumb">

            <span>Admin</span>

            <span>/</span>

            <span>{pageTitle}</span>

          </div>

        </div>

      </div>

      {/* ================= SEARCH ================= */}

      <div className="navbar-search">

        <Search size={18} />

        <input
          type="text"
          placeholder="Search users, products, sellers..."
          value={search}
          onChange={(e) =>
            setSearch(e.target.value)
          }
        />

      </div>

      {/* ================= RIGHT ================= */}

     <div
    className="navbar-right"
    ref={dropdownRef}
></div>

        {/* Refresh */}

        <button
          className="nav-btn"
          onClick={handleRefresh}
          title="Refresh Dashboard"
        >

          <RefreshCw size={20} />

        </button>

        {/* Theme */}

        <button
          className="nav-btn"
          onClick={toggleTheme}
          title="Theme"
        >

          {theme === "light" ? (

            <Moon size={20} />

          ) : (

            <Sun size={20} />

          )}

        </button>

        {/* Notifications */}

        <div className="notification-area">

          <button
            className="nav-btn"
            onClick={() =>
              setNotificationOpen(
                !notificationOpen
              )
            }
          >

            <Bell size={20} />

            <span className="notification-count">

              3

            </span>

          </button>

          {notificationOpen && (

            <div className="notification-menu">

              <div className="notification-title">

                Notifications

              </div>

              <div className="notification-item">

                🛒 New order received

              </div>

              <div className="notification-item">

                👨‍🌾 New farmer registered

              </div>

              <div className="notification-item">

                🏪 Seller approval pending

              </div>

              <div className="notification-item">

                📦 Product stock is low

              </div>

            </div>

          )}

        </div>

        {/* Settings */}

        <button
          className="nav-btn"
          onClick={() =>
            navigate("/admin/settings")
          }
        >

          <Settings size={20} />

        </button>

        {/* Profile */}

        <div className="profile-wrapper">

          <div
            className="profile-card"
            onClick={() =>
              setProfileOpen(!profileOpen)
            }
          >

            <img
              src={profileImage}
              alt="Admin"
            />

            <div className="profile-info">

              <h4>

                {user.name || "Administrator"}

              </h4>

              <p>

                {user.adminLevel === "super"
                  ? "Super Admin"
                  : "Administrator"}

              </p>

            </div>

            <ChevronDown size={18} />

          </div>
                  {/* ================= PROFILE DROPDOWN ================= */}

        {profileOpen && (

          <div className="profile-dropdown">

            <div className="profile-header">

              <img
                src={profileImage}
                alt="Admin"
              />

              <div>

                <h3>

                  {user.name || "Administrator"}

                </h3>

                <p>

                  {user.email || "admin@krishimitra.com"}

                </p>

                <span className="admin-role">

                  {user.adminLevel === "super"
                    ? "👑 Super Admin"
                    : "🛡 Administrator"}

                </span>

              </div>

            </div>

            <div className="dropdown-divider"></div>

            <button
              className="dropdown-item"
              onClick={() => {

                setProfileOpen(false);

                navigate("/admin/profile");

              }}
            >

              <User size={18} />

              <span>My Profile</span>

            </button>

            <button
              className="dropdown-item"
              onClick={() => {

                setProfileOpen(false);

                navigate("/admin/settings");

              }}
            >

              <Settings size={18} />

              <span>Account Settings</span>

            </button>

            <button
              className="dropdown-item"
            >

              <Lock size={18} />

              <span>Security</span>

            </button>

            <button
              className="dropdown-item"
            >

              <History size={18} />

              <span>Activity Log</span>

            </button>

            <button
              className="dropdown-item"
            >

              <HelpCircle size={18} />

              <span>Help Center</span>

            </button>

            <div className="dropdown-divider"></div>

            <button
              className="dropdown-item logout-item"
              onClick={logout}
            >

              <LogOut size={18} />

              <span>Logout</span>

            </button>

          </div>

        )}

      </div>

    </header>

  );

}

export default Navbar;