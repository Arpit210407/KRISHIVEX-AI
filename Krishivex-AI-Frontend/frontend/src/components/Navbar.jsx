import {
  Link,
  useNavigate,
} from "react-router-dom";

import {
  useEffect,
  useState,
} from "react";

function Navbar() {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);

  // ==============================
  // LOAD LOGGED-IN USER
  // ==============================
  useEffect(() => {
    const savedUser = localStorage.getItem("user");
    const token = localStorage.getItem("token");

    if (savedUser && token) {
      try {
        const parsedUser = JSON.parse(savedUser);
        setUser(parsedUser);
      } catch (error) {
        console.error("Invalid user data:", error);

        localStorage.removeItem("user");
        localStorage.removeItem("token");

        setUser(null);
      }
    }
  }, []);

  // ==============================
  // LOGOUT
  // ==============================
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    setUser(null);

    navigate("/login");
  };

  // ==============================
  // GET USER INITIAL
  // ==============================
  const getUserInitial = () => {
    if (user?.name && user.name.trim().length > 0) {
      return user.name
        .trim()
        .charAt(0)
        .toUpperCase();
    }

    if (user?.email && user.email.trim().length > 0) {
      return user.email
        .trim()
        .charAt(0)
        .toUpperCase();
    }

    if (user?.mobile && user.mobile.length > 0) {
      return "U";
    }

    return "U";
  };

  return (
    <nav className="navbar">

      {/* ==============================
          KRISHIVEX AI BRAND
      ============================== */}
      <Link
        to="/"
        className="navbar-brand"
        aria-label="Krishivex AI Home"
      >
        <span className="navbar-brand-icon">
          🌾
        </span>

        <span className="navbar-brand-text">

          <span className="navbar-brand-name">
            Krishivex
          </span>

          <span className="navbar-brand-ai">
            AI
          </span>

        </span>
      </Link>

      {/* ==============================
          NAVIGATION LINKS
      ============================== */}
      <ul className="navbar-links">

        <li>
          <Link to="/">
            Home
          </Link>
        </li>

        <li>
          <Link to="/dashboard">
            Dashboard
          </Link>
        </li>

        <li>
          <Link to="/crop">
            Crop Recommendation
          </Link>
        </li>

        <li>
          <Link to="/disease">
            Disease Detection
          </Link>
        </li>

        <li>
          <Link to="/weather">
            Weather
          </Link>
        </li>

        <li>
          <Link to="/marketplace">
            Marketplace
          </Link>
        </li>

        <li>
          <Link to="/schemes">
            Schemes
          </Link>
        </li>

      </ul>

      {/* ==============================
          AUTHENTICATION
      ============================== */}
      <div className="nav-auth-actions">

        {user ? (

          /* ==========================
             LOGGED-IN USER
          ========================== */
          <div className="navbar-user">

            {/* Profile */}
            <div className="navbar-profile">

              {user.profilePicture ? (

                <img
                  src={user.profilePicture}
                  alt={`${user.name || "User"} profile`}
                  className="navbar-user-image"
                />

              ) : (

                <div className="navbar-user-avatar">
                  {getUserInitial()}
                </div>

              )}

              {/* Online Indicator */}
              <span
                className="navbar-online-dot"
                title="Online"
              />

            </div>

            {/* User Information */}
            <div className="navbar-user-info">

              <span
                className="navbar-user-name"
                title={user.name || "Krishivex User"}
              >
                {user.name || "Krishivex User"}
              </span>

              <span
                className="navbar-user-email"
                title={
                  user.email ||
                  user.mobile ||
                  ""
                }
              >
                {user.email ||
                  user.mobile ||
                  "Krishivex User"}
              </span>

            </div>

            {/* Logout */}
            <button
              type="button"
              className="navbar-logout-btn"
              onClick={handleLogout}
              title="Logout from your account"
              aria-label="Logout"
            >
              <span className="navbar-logout-icon">
                ↪
              </span>

              <span className="navbar-logout-text">
                Logout
              </span>
            </button>

          </div>

        ) : (

          /* ==========================
             NOT LOGGED IN
          ========================== */
          <>

            <Link
              to="/login"
              className="nav-login-btn"
            >
              Login
            </Link>

            <Link
              to="/signup"
              className="nav-signup-btn"
            >
              Sign Up
            </Link>

          </>

        )}

      </div>

    </nav>
  );
}

export default Navbar;