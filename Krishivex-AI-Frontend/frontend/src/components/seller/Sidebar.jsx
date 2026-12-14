import { NavLink } from "react-router-dom";
import { useState } from "react";
import {
  LayoutDashboard,
  Package,
  PlusCircle,
  ShoppingCart,
  Users,
  BarChart3,
  Boxes,
  Wallet,
  User,
  Settings,
  LogOut,
  Leaf,
  Menu,
  X,
} from "lucide-react";

import "./Sidebar.css";

function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);

  const menus = [
    {
      name: "Dashboard",
      icon: <LayoutDashboard />,
      path: "/seller/dashboard",
    },
    {
      name: "Products",
      icon: <Package />,
      path: "/seller/products",
    },
    {
      name: "Add Product",
      icon: <PlusCircle />,
      path: "/seller/upload",
    },
    {
      name: "Orders",
      icon: <ShoppingCart />,
      path: "/seller/orders",
    },
    {
      name: "Customers",
      icon: <Users />,
      path: "/seller/customers",
    },
    {
      name: "Analytics",
      icon: <BarChart3 />,
      path: "/seller/analytics",
    },
    {
      name: "Inventory",
      icon: <Boxes />,
      path: "/seller/inventory",
    },
    {
      name: "Wallet",
      icon: <Wallet />,
      path: "/seller/wallet",
    },
    {
      name: "Profile",
      icon: <User />,
      path: "/seller/profile",
    },
    {
      name: "Settings",
      icon: <Settings />,
      path: "/seller/settings",
    },
  ];

  return (
    <aside className={`sidebar ${collapsed ? "collapsed" : ""}`}>

      <div className="sidebar-header">

        <div className="logo">

          <Leaf className="logo-icon" />

          {!collapsed && (
            <div className="logo-text">
              <h2>KrishiMitra</h2>
              <span>Seller Panel</span>
            </div>
          )}

        </div>

        <button
          className="toggle-btn"
          onClick={() => setCollapsed(!collapsed)}
          aria-label="Toggle sidebar"
        >
          {collapsed ? <Menu /> : <X />}
        </button>

      </div>

      <nav className="sidebar-menu">

        {menus.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end
            className={({ isActive }) =>
              isActive ? "menu-item active" : "menu-item"
            }
          >
            <span className="menu-icon">
              {item.icon}
            </span>

            {!collapsed && (
              <span>{item.name}</span>
            )}
          </NavLink>
        ))}

      </nav>

      <div className="sidebar-footer">

        <NavLink
          to="/login"
          className="logout-btn"
        >
          <LogOut />

          {!collapsed && (
            <span>Logout</span>
          )}
        </NavLink>

      </div>

    </aside>
  );
}

export default Sidebar;