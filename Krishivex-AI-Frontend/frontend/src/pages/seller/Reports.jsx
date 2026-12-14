import { useMemo, useState } from "react";
import Sidebar from "../../components/seller/Sidebar";
import Navbar from "../../components/seller/Navbar";
import "../../Styles/seller/reports.css";

function Reports() {

  const [period, setPeriod] = useState("This Month");

  const [reportType, setReportType] = useState("Sales");

  const summary = useMemo(() => ({

    totalSales: 842350,

    totalOrders: 1486,

    averageOrder: 567,

    totalCustomers: 892,

    totalRefunds: 24,

    netProfit: 214680,

    gstCollected: 68420,

    expenses: 96250

  }), []);

  const monthlyReports = [

    {
      month:"January",
      sales:125000,
      orders:210,
      profit:32150
    },

    {
      month:"February",
      sales:138500,
      orders:232,
      profit:34820
    },

    {
      month:"March",
      sales:152300,
      orders:254,
      profit:39210
    },

    {
      month:"April",
      sales:148700,
      orders:241,
      profit:38120
    },

    {
      month:"May",
      sales:165800,
      orders:278,
      profit:42560
    },

    {
      month:"June",
      sales:176400,
      orders:296,
      profit:45820
    }

  ];

  return (

<div className="seller-layout">

<Sidebar/>

<div className="seller-main">

<Navbar/>

<div className="reports-page">

<div className="reports-header">

<div>

<h1>

Business Reports

</h1>

<p>

Sales, revenue, GST and business performance.

</p>

</div>

<div className="reports-filters">

<select

value={period}

onChange={(e)=>setPeriod(e.target.value)}

>

<option>This Week</option>

<option>This Month</option>

<option>Last 3 Months</option>

<option>This Year</option>

</select>

<select

value={reportType}

onChange={(e)=>setReportType(e.target.value)}

>

<option>Sales</option>

<option>Orders</option>

<option>GST</option>

<option>Profit</option>

<option>Inventory</option>

</select>

</div>

</div>

<div className="reports-summary">

<div className="report-card">

<span>Total Sales</span>

<h2>

₹{summary.totalSales.toLocaleString()}

</h2>

</div>

<div className="report-card">

<span>Total Orders</span>

<h2>

{summary.totalOrders}

</h2>

</div>

<div className="report-card">

<span>Average Order</span>

<h2>

₹{summary.averageOrder}

</h2>

</div>

<div className="report-card">

<span>Total Customers</span>

<h2>

{summary.totalCustomers}

</h2>

</div>

<div className="report-card">

<span>Net Profit</span>

<h2>

₹{summary.netProfit.toLocaleString()}

</h2>

</div>

<div className="report-card">

<span>GST Collected</span>

<h2>

₹{summary.gstCollected.toLocaleString()}

</h2>

</div>

<div className="report-card">

<span>Expenses</span>

<h2>

₹{summary.expenses.toLocaleString()}

</h2>

</div>

<div className="report-card">

<span>Total Refunds</span>

<h2>

{summary.totalRefunds}

</h2>

</div>
          </div>

          {/* Report Actions */}

          <div className="reports-actions">

            <input
              type="text"
              placeholder="Search reports..."
              className="report-search"
            />

            <input
              type="date"
              className="report-date"
            />

            <input
              type="date"
              className="report-date"
            />

            <button className="pdf-btn">

              Export PDF

            </button>

            <button className="excel-btn">

              Export Excel

            </button>

            <button className="print-btn">

              Print

            </button>

          </div>

          {/* Monthly Report */}

          <div className="reports-table-card">

            <div className="table-header">

              <h2>

                Monthly Business Report

              </h2>

            </div>

            <div className="reports-table-wrapper">

              <table className="reports-table">

                <thead>

                  <tr>

                    <th>Month</th>

                    <th>Total Sales</th>

                    <th>Orders</th>

                    <th>Net Profit</th>

                    <th>Growth</th>

                    <th>Action</th>

                  </tr>

                </thead>

                <tbody>

                  {monthlyReports.map((report,index)=>(

                    <tr key={index}>

                      <td>

                        {report.month}

                      </td>

                      <td>

                        ₹{report.sales.toLocaleString()}

                      </td>

                      <td>

                        {report.orders}

                      </td>

                      <td>

                        ₹{report.profit.toLocaleString()}

                      </td>

                      <td>

                        <span className="growth-badge">

                          +{(5+index*2).toFixed(1)}%

                        </span>

                      </td>

                      <td>

                        <button className="view-report-btn">

                          View

                        </button>

                      </td>

                    </tr>

                  ))}

                </tbody>

              </table>

            </div>

          </div>

          {/* Performance */}

          <div className="reports-grid">

            <div className="performance-card">

              <h2>

                Revenue Breakdown

              </h2>

              <div className="progress-item">

                <span>Sales Revenue</span>

                <div className="progress-bar">

                  <div
                    className="progress-fill"
                    style={{width:"92%"}}
                  />

                </div>

                <strong>92%</strong>

              </div>

              <div className="progress-item">

                <span>Profit Margin</span>

                <div className="progress-bar">

                  <div
                    className="progress-fill green"
                    style={{width:"68%"}}
                  />

                </div>

                <strong>68%</strong>

              </div>

              <div className="progress-item">

                <span>GST Paid</span>

                <div className="progress-bar">

                  <div
                    className="progress-fill orange"
                    style={{width:"35%"}}
                  />

                </div>

                <strong>35%</strong>

              </div>

            </div>

            <div className="performance-card">

              <h2>

                Top Selling Products

              </h2>

              <ul className="top-products">

                <li>

                  Wheat Seeds

                  <strong>₹126,000</strong>

                </li>

                <li>

                  Organic Fertilizer

                  <strong>₹108,500</strong>

                </li>

                <li>

                  Bio Pesticide

                  <strong>₹96,400</strong>

                </li>

                <li>

                  Rice Seeds

                  <strong>₹88,900</strong>

                </li>

                <li>

                  Drip Irrigation Kit

                  <strong>₹74,250</strong>

                </li>

              </ul>

            </div>

          </div>

          {/* Pagination */}

          <div className="reports-pagination">

            <button>

              ← Previous

            </button>

            <span>

              Page 1 of 1

            </span>

            <button>

              Next →

            </button>

          </div>

        </div>

      </div>

    </div>

  );

}

export default Reports;