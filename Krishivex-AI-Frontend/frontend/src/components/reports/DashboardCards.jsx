import React from "react";
import {
  IndianRupee,
  ShoppingCart,
  Tractor,
  Store,
  Package,
  Clock3,
  TrendingUp,
  TrendingDown,
} from "lucide-react";

function DashboardCards({ stats }) {

  const cards = [

    {
      title: "Total Revenue",
      value: `₹${(stats.totalRevenue || 0).toLocaleString()}`,
      icon: <IndianRupee size={30} />,
      color: "green",
      growth: "+18.5%",
      positive: true,
    },

    {
      title: "Total Orders",
      value: stats.totalOrders || 0,
      icon: <ShoppingCart size={30} />,
      color: "blue",
      growth: "+12.3%",
      positive: true,
    },

    {
      title: "Total Farmers",
      value: stats.totalFarmers || 0,
      icon: <Tractor size={30} />,
      color: "yellow",
      growth: "+15.7%",
      positive: true,
    },

    {
      title: "Total Sellers",
      value: stats.totalSellers || 0,
      icon: <Store size={30} />,
      color: "purple",
      growth: "+10.2%",
      positive: true,
    },

    {
      title: "Total Products",
      value: stats.totalProducts || 0,
      icon: <Package size={30} />,
      color: "orange",
      growth: "+8.4%",
      positive: true,
    },

    {
      title: "Pending Orders",
      value: stats.pendingOrders || 0,
      icon: <Clock3 size={30} />,
      color: "cyan",
      growth: "-5.4%",
      positive: false,
    },

  ];

  return (

    <div className="dashboard-cards">

      {

        cards.map((card,index)=>(

          <div

            key={index}

            className={`dashboard-card ${card.color}`}

          >

            <div className="card-top">

              <div className="card-icon">

                {card.icon}

              </div>

              <div>

                <p>

                  {card.title}

                </p>

                <h2>

                  {card.value}

                </h2>

              </div>

            </div>

            <div className="card-bottom">

              {

                card.positive

                ?

                <TrendingUp
                  size={18}
                />

                :

                <TrendingDown
                  size={18}
                />

              }

              <span>

                {card.growth}

              </span>

              <small>

                vs last month

              </small>

            </div>

          </div>

        ))

      }

    </div>

  );

}

export default DashboardCards;