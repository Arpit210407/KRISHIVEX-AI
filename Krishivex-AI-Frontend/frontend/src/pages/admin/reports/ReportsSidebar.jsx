import React, { useState } from "react";
import { NavLink } from "react-router-dom";

import {
  LayoutDashboard,
  Users,
  Tractor,
  Store,
  Package,
  ShoppingCart,
  BarChart3,
  Wallet,
  Settings,
  Bell,
  FileText,
  ChevronLeft,
  ChevronRight,
  LogOut,
  Sprout,
} from "lucide-react";

import "../../Styles/admin/Sidebar.css";

function ReportsSidebar() {

  const [collapsed, setCollapsed] = useState(false);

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
      icon: <Tractor size={20} />,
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
      title: "Reports & Analytics",
      icon: <BarChart3 size={20} />,
      path: "/admin/reports",
    },

    {
      title: "Finance",
      icon: <Wallet size={20} />,
      path: "/admin/finance",
    },

    {
      title: "Notifications",
      icon: <Bell size={20} />,
      path: "/admin/notifications",
    },

    {
      title: "Documents",
      icon: <FileText size={20} />,
      path: "/admin/documents",
    },

    {
      title: "Settings",
      icon: <Settings size={20} />,
      path: "/admin/settings",
    },

  ];

  return (

    <aside

      className={

        collapsed

          ? "reports-sidebar collapsed"

          : "reports-sidebar"

      }

    >

      {/* LOGO */}

      <div className="sidebar-logo">

        <div className="logo-icon">

          <Sprout size={28} />

        </div>

        {

          !collapsed && (

            <div>

              <h2>

                Krishivex AI

              </h2>

              <span>

                Admin Panel

              </span>

            </div>

          )

        }

      </div>

      {/* MENU */}

      <div className="sidebar-menu">

        {

          menus.map((item) => (

            <NavLink

              key={item.title}

              to={item.path}

              className={({ isActive }) =>

                isActive

                  ? "menu-item active"

                  : "menu-item"

              }

            >

              <span>

                {item.icon}

              </span>

              {

                !collapsed &&

                <p>

                  {item.title}

                </p>

              }

            </NavLink>

          ))

        }

      </div>

      {/* FOOTER */}

      <div className="sidebar-footer">

        <button

          className="collapse-btn"

          onClick={()=>

            setCollapsed(

              !collapsed

            )

          }

        >

          {

            collapsed

            ?

            <ChevronRight />

            :

            <ChevronLeft />

          }

        </button>

        <button className="logout-btn">

          <LogOut size={20} />

          {

            !collapsed &&

            <span>

              Logout

            </span>

          }

        </button>

      </div>

    </aside>

  );

}

export default ReportsSidebar;