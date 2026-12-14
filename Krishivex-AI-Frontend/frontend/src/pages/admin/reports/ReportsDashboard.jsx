import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

import {
  Users,
  Tractor,
  Store,
  Package,
  ShoppingCart,
  IndianRupee,
  FileSpreadsheet,
  Download,
  Filter,
  Calendar,
  TrendingUp,
  BarChart3,
  PieChart,
  RefreshCw,
} from "lucide-react";

import "../../Styles/admin/Reports.css";
import PrintButton from "../../components/admin/reports/PrintButton";

function ReportsDashboard() {

  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);

  const [stats, setStats] = useState({
    totalUsers: 0,
    totalFarmers: 0,
    totalSellers: 0,
    totalProducts: 0,
    totalOrders: 0,
    totalRevenue: 0,
  });

  const [dateFilter, setDateFilter] = useState("thisMonth");

  const [categoryFilter, setCategoryFilter] = useState("all");

  const [reportHistory, setReportHistory] = useState([]);

  const token = localStorage.getItem("token");

  const api = axios.create({
    baseURL: "http://localhost:5000/api",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const loadDashboard = async () => {

    try {

      setLoading(true);

      const res = await api.get("/admin/reports/dashboard");

      if (res.data.success) {

        setStats(res.data.stats);

        setReportHistory(
          res.data.history || []
        );

      }

    } catch (err) {

      console.error(err);

    } finally {

      setLoading(false);

    }

  };

  useEffect(() => {

    loadDashboard();

  }, []);

  const cards = [

    {
      title: "Users",
      value: stats.totalUsers,
      icon: Users,
      color: "#2563eb",
      page: "/admin/users",
    },

    {
      title: "Farmers",
      value: stats.totalFarmers,
      icon: Tractor,
      color: "#16a34a",
      page: "/admin/farmers",
    },

    {
      title: "Sellers",
      value: stats.totalSellers,
      icon: Store,
      color: "#ea580c",
      page: "/admin/sellers",
    },

    {
      title: "Products",
      value: stats.totalProducts,
      icon: Package,
      color: "#7c3aed",
      page: "/admin/products",
    },

    {
      title: "Orders",
      value: stats.totalOrders,
      icon: ShoppingCart,
      color: "#0891b2",
      page: "/admin/orders",
    },

    {
      title: "Revenue",
      value: `₹${stats.totalRevenue.toLocaleString()}`,
      icon: IndianRupee,
      color: "#d97706",
      page: "/admin/orders",
    },

  ];

  return (

    <div className="reports-dashboard">

      <div className="reports-header">

        <div>

          <h1>Reports Center</h1>

          <p>

            Generate professional reports for
            farmers, sellers, products,
            orders and finance.

          </p>

        </div>

        <div className="report-actions">

          <button onClick={loadDashboard}>

            <RefreshCw size={18} />

            Refresh

          </button>

          <button>

            <Download size={18} />

            Export All

          </button>

        </div>

      </div>
      
      <div className="report-actions">

    <button onClick={loadDashboard}>
        Refresh
    </button>

    <button>
        Export
    </button>

    <PrintButton />

</div>

            {/* ===================== FILTERS ===================== */}

      <div className="report-filters">

        <div className="filter-box">

          <Calendar size={18} />

          <select
            value={dateFilter}
            onChange={(e) =>
              setDateFilter(e.target.value)
            }
          >
            <option value="today">Today</option>
            <option value="yesterday">Yesterday</option>
            <option value="thisWeek">This Week</option>
            <option value="thisMonth">This Month</option>
            <option value="thisYear">This Year</option>
            <option value="custom">Custom Range</option>
          </select>

        </div>

        <div className="filter-box">

          <Filter size={18} />

          <select
            value={categoryFilter}
            onChange={(e) =>
              setCategoryFilter(e.target.value)
            }
          >

            <option value="all">
              All Reports
            </option>

            <option value="farmers">
              Farmers
            </option>

            <option value="sellers">
              Sellers
            </option>

            <option value="products">
              Products
            </option>

            <option value="orders">
              Orders
            </option>

            <option value="finance">
              Finance
            </option>

          </select>

        </div>

      </div>

      {/* ===================== SUMMARY CARDS ===================== */}

      <div className="reports-card-grid">

        {cards.map((card) => {

          const Icon = card.icon;

          return (

            <div
              key={card.title}
              className="report-card"
              onClick={() =>
                navigate(card.page)
              }
            >

              <div
                className="report-card-icon"
                style={{
                  background: card.color,
                }}
              >

                <Icon
                  size={28}
                  color="#fff"
                />

              </div>

              <div>

                <h2>

                  {card.value}

                </h2>

                <p>

                  {card.title}

                </p>

              </div>

            </div>

          );

        })}

      </div>

      {/* ===================== REPORT MODULES ===================== */}

      <div className="report-modules">

        <button
          onClick={() =>
            navigate("/admin/reports/farmers")
          }
        >

          <Users size={22} />

          Farmer Reports

        </button>

        <button
          onClick={() =>
            navigate("/admin/reports/sellers")
          }
        >

          <Store size={22} />

          Seller Reports

        </button>

        <button
          onClick={() =>
            navigate("/admin/reports/products")
          }
        >

          <Package size={22} />

          Product Reports

        </button>

        <button
          onClick={() =>
            navigate("/admin/reports/orders")
          }
        >

          <ShoppingCart size={22} />

          Order Reports

        </button>

        <button
          onClick={() =>
            navigate("/admin/reports/finance")
          }
        >

          <IndianRupee size={22} />

          Financial Reports

        </button>

        <button
          onClick={() =>
            navigate("/admin/reports/export")
          }
        >

          <FileSpreadsheet size={22} />

          Export Center

        </button>

      </div>

      {/* ===================== CHARTS ===================== */}

      <div className="reports-chart-grid">

        <div className="chart-card">

          <div className="card-header">

            <BarChart3 size={22} />

            <h3>

              Monthly Revenue

            </h3>

          </div>

          <div className="chart-placeholder">

            Revenue Chart

          </div>

        </div>

        <div className="chart-card">

          <div className="card-header">

            <PieChart size={22} />

            <h3>

              Orders Distribution

            </h3>

          </div>

          <div className="chart-placeholder">

            Pie Chart

          </div>

        </div>

      </div>
            {/* ===================== RECENT REPORT HISTORY ===================== */}

      <div className="reports-history">

        <div className="section-header">

          <h2>Recent Report History</h2>

          <button>
            View All
          </button>

        </div>

        <table className="history-table">

          <thead>

            <tr>

              <th>Report Name</th>

              <th>Generated By</th>

              <th>Date</th>

              <th>Format</th>

              <th>Status</th>

            </tr>

          </thead>

          <tbody>

            {reportHistory.length > 0 ? (

              reportHistory.map((item, index) => (

                <tr key={index}>

                  <td>{item.name}</td>

                  <td>{item.generatedBy}</td>

                  <td>{item.date}</td>

                  <td>{item.format}</td>

                  <td>

                    <span className="success">

                      Completed

                    </span>

                  </td>

                </tr>

              ))

            ) : (

              <tr>

                <td
                  colSpan="5"
                  style={{
                    textAlign: "center",
                    padding: "30px",
                  }}
                >

                  No Reports Generated Yet

                </td>

              </tr>

            )}

          </tbody>

        </table>

      </div>

      {/* ===================== EXPORT CENTER ===================== */}

      <div className="export-center">

        <h2>

          Export Reports

        </h2>

        <p>

          Download reports in multiple professional formats.

        </p>

        <div className="export-grid">

          <button className="pdf">

            📄 PDF

          </button>

          <button className="excel">

            📊 Excel

          </button>

          <button className="csv">

            📑 CSV

          </button>


          <button className="word">

            📝 Word

          </button>

          <button className="print">

            🖨 Print

          </button>


        </div>

      </div>

      {/* ===================== QUICK ANALYTICS ===================== */}

      <div className="analytics-grid">

        <div className="analytics-card">

          <TrendingUp size={32} />

          <h3>

            Monthly Growth

          </h3>

          <h1>

            +18%

          </h1>

        </div>

        <div className="analytics-card">

          <Users size={32} />

          <h3>

            Active Farmers

          </h3>

          <h1>

            {stats.totalFarmers}

          </h1>

        </div>

        <div className="analytics-card">

          <Store size={32} />

          <h3>

            Active Sellers

          </h3>

          <h1>

            {stats.totalSellers}

          </h1>

        </div>

        <div className="analytics-card">

          <Package size={32} />

          <h3>

            Total Products

          </h3>

          <h1>

            {stats.totalProducts}

          </h1>

        </div>

      </div>

    </div>

  );

}

export default ReportsDashboard;