import { NavLink } from "react-router-dom";

function Sidebar() {
  return (
    <aside className="sidebar">

      {/* ==============================
          KRISHIVEX AI BRAND
      ============================== */}
      <div className="sidebar-brand">

        <div className="sidebar-brand-icon">
          🌾
        </div>

        <div className="sidebar-brand-text">

          <span className="sidebar-brand-name">
            Krishivex
          </span>

          <span className="sidebar-brand-ai">
            AI
          </span>

        </div>

      </div>


      {/* ==============================
          SIDEBAR NAVIGATION
      ============================== */}
      <nav className="sidebar-nav">

        {/* HOME */}
        <NavLink to="/" end>
          <span className="sidebar-menu-icon">
            🏡
          </span>

          <span>
            Home
          </span>
        </NavLink>


        {/* DASHBOARD */}
        <NavLink to="/dashboard">
          <span className="sidebar-menu-icon">
            📊
          </span>

          <span>
            Dashboard
          </span>
        </NavLink>


        {/* CROP RECOMMENDATION */}
        <NavLink to="/crop">
          <span className="sidebar-menu-icon">
            🌾
          </span>

          <span>
            Crop Recommendation
          </span>
        </NavLink>


        {/* YIELD PREDICTION */}
        <NavLink to="/yield">
          <span className="sidebar-menu-icon">
            📈
          </span>

          <span>
            Yield Prediction
          </span>
        </NavLink>


        {/* DISEASE DETECTION */}
        <NavLink to="/disease">
          <span className="sidebar-menu-icon">
            🦠
          </span>

          <span>
            Disease Detection
          </span>
        </NavLink>


        {/* WEATHER */}
        <NavLink to="/weather">
          <span className="sidebar-menu-icon">
            🌦
          </span>

          <span>
            Weather
          </span>
        </NavLink>


        {/* MARKETPLACE */}
        <NavLink to="/marketplace">
          <span className="sidebar-menu-icon">
            🛒
          </span>

          <span>
            Marketplace
          </span>
        </NavLink>


        {/* GOVERNMENT SCHEMES */}
        <NavLink to="/schemes">
          <span className="sidebar-menu-icon">
            🏛
          </span>

          <span>
            Government Schemes
          </span>
        </NavLink>


        {/* RECOMMENDATION HISTORY */}
        <NavLink to="/history">
          <span className="sidebar-menu-icon">
            📋
          </span>

          <span>
            Recommendation History
          </span>
        </NavLink>


        {/* LIVE MANDI PRICES */}
        <NavLink to="/mandi">
          <span className="sidebar-menu-icon">
            💰
          </span>

          <span>
            Live Mandi Prices
          </span>
        </NavLink>

      </nav>

    </aside>
  );
}

export default Sidebar;