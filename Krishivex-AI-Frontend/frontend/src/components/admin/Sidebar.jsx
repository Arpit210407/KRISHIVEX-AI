import { NavLink, useNavigate } from "react-router-dom";
import { useState } from "react";

import {
  LayoutDashboard,
  Users,
  UserCheck,
  Store,
  Package,
  ShoppingCart,

  FileText,
  Settings,
  ShieldCheck,
  Bell,
  UserCircle2,
  LogOut,
  Menu,
  X,
  Leaf,
} from "lucide-react";

import "../../Styles/admin/Sidebar.css";

function Sidebar() {
  const navigate = useNavigate();

  const [collapsed, setCollapsed] = useState(false);

  const user = JSON.parse(localStorage.getItem("user")) || {};

  const isSuperAdmin = user.adminLevel === "super";

  const menus = [
    {
      title: "Dashboard",
      icon: <LayoutDashboard size={20} />,
      path: "/admin/dashboard",
    },

    {
      title: "Users",
      icon: <Users size={20} />,
      path: "/admin/users",
    },

    {
      title: "Farmers",
      icon: <UserCheck size={20} />,
      path: "/admin/farmers",
    },

    {
      title: "Sellers",
      icon: <Store size={20} />,
      path: "/admin/sellers",
    },

    {
      title: "Products",
      icon: <Package size={20} />,
      path: "/admin/products",
    },

    {
      title: "Orders",
      icon: <ShoppingCart size={20} />,
      path: "/admin/orders",
    },

    

    {
      title: "Reports",
      icon: <FileText size={20} />,
      path: "/admin/reports",
    },

    {
      title: "Notifications",
      icon: <Bell size={20} />,
      path: "/admin/notifications",
    },

    {
      title: "Settings",
      icon: <Settings size={20} />,
      path: "/admin/settings",
    },
  ];

  if (isSuperAdmin) {
    menus.splice(9, 0, {
      title: "Admin Management",
      icon: <ShieldCheck size={20} />,
      path: "/admin/admin-management",
    });
  }

  const logout = () => {
    if (!window.confirm("Are you sure you want to logout?")) return;

    localStorage.removeItem("token");
    localStorage.removeItem("user");

    navigate("/admin/login");
  };

  return (
    <aside className={`admin-sidebar ${collapsed ? "collapsed" : ""}`}>

      {/* Logo */}

      <div className="sidebar-top">

        <div className="logo">

          <Leaf size={32} color="#22c55e" />

          {!collapsed && (
            <div>

              <h2>KrishiMitra</h2>

              <span>
                {isSuperAdmin
                  ? "Super Admin Panel"
                  : "Admin Panel"}
              </span>

            </div>
          )}

        </div>

        <button
          className="toggle-btn"
          onClick={() => setCollapsed(!collapsed)}
        >
          {collapsed ? <Menu size={20} /> : <X size={20} />}
        </button>

      </div>

      {/* Menus */}

      <div className="menu-list">

        {menus.map((menu) => (

          <NavLink
            key={menu.path}
            to={menu.path}
            className={({ isActive }) =>
              isActive ? "menu active" : "menu"
            }
          >

            {menu.icon}

            {!collapsed && (
              <span>{menu.title}</span>
            )}

          </NavLink>

        ))}

      </div>

      {/* Footer */}

      <div className="sidebar-bottom">

        <NavLink
          to="/admin/profile"
          className={({ isActive }) =>
            isActive ? "menu active" : "menu"
          }
        >

          <UserCircle2 size={20} />

          {!collapsed && (
            <span>

              {user.name || "Admin"}

            </span>
          )}

        </NavLink>

        {!collapsed && (

          <div className="role-badge">

            {isSuperAdmin
              ? "👑 Super Admin"
              : "🛡️ Administrator"}

          </div>

        )}

        <button
          className="logout-btn"
          onClick={logout}
        >

          <LogOut size={20} />

          {!collapsed && (
            <span>Logout</span>
          )}

        </button>

      </div>

    </aside>
  );
}

export default Sidebar;