import React from "react";
import {
  Users,
  Tractor,
  Store,
  Package,
  ShoppingCart,
  IndianRupee,
  FileText,
  Download,
} from "lucide-react";

function SummaryCards({ dashboard = {}, summary = {} }) {

  const cards = [

    {
      title: "Total Users",
      value: dashboard.totalUsers || 0,
      icon: <Users size={28} />,
      color: "blue",
    },

    {
      title: "Farmers",
      value: dashboard.totalFarmers || 0,
      icon: <Tractor size={28} />,
      color: "green",
    },

    {
      title: "Sellers",
      value: dashboard.totalSellers || 0,
      icon: <Store size={28} />,
      color: "orange",
    },

    {
      title: "Products",
      value: dashboard.totalProducts || 0,
      icon: <Package size={28} />,
      color: "purple",
    },

    {
      title: "Orders",
      value: dashboard.totalOrders || 0,
      icon: <ShoppingCart size={28} />,
      color: "red",
    },

    {
      title: "Revenue",
      value: `₹${dashboard.totalRevenue || 0}`,
      icon: <IndianRupee size={28} />,
      color: "success",
    },

    {
      title: "Reports",
      value: summary.totalReports || 0,
      icon: <FileText size={28} />,
      color: "cyan",
    },

    {
      title: "Downloads",
      value:
        (summary.pdfReports || 0) +
        (summary.excelReports || 0) +
        (summary.csvReports || 0) +
        (summary.wordReports || 0),
      icon: <Download size={28} />,
      color: "dark",
    },

  ];

  return (

    <div className="summary-grid">

      {

        cards.map((card, index) => (

          <div

            key={index}

            className={`summary-card ${card.color}`}

          >

            <div className="summary-icon">

              {card.icon}

            </div>

            <div className="summary-content">

              <h2>

                {card.value}

              </h2>

              <p>

                {card.title}

              </p>

            </div>

          </div>

        ))

      }

    </div>

  );

}

export default SummaryCards;