import React from "react";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

const COLORS = [
  "#4CAF50",
  "#2196F3",
  "#FFC107",
  "#FF5722",
  "#9C27B0",
  "#009688",
];

function Charts({

  monthlyRevenue = [],

  dailySales = [],

  orderStatus = [],

  topProducts = [],

  topSellers = []

}) {

  return (

    <div className="charts-wrapper">

      {/* ==========================
          MONTHLY REVENUE
      ========================== */}

      <div className="chart-card">

        <h3>

          Monthly Revenue

        </h3>

        <ResponsiveContainer
          width="100%"
          height={320}
        >

          <BarChart
            data={monthlyRevenue}
          >

            <CartesianGrid
              strokeDasharray="3 3"
            />

            <XAxis
              dataKey="month"
            />

            <YAxis />

            <Tooltip />

            <Bar

              dataKey="revenue"

              radius={[6,6,0,0]}

            />

          </BarChart>

        </ResponsiveContainer>

      </div>

      {/* ==========================
          DAILY SALES
      ========================== */}

      <div className="chart-card">

        <h3>

          Daily Sales

        </h3>

        <ResponsiveContainer
          width="100%"
          height={320}
        >

          <LineChart
            data={dailySales}
          >

            <CartesianGrid
              strokeDasharray="3 3"
            />

            <XAxis
              dataKey="date"
            />

            <YAxis />

            <Tooltip />

            <Line

              type="monotone"

              dataKey="sales"

              strokeWidth={3}

            />

          </LineChart>

        </ResponsiveContainer>

      </div>
            {/* ==========================
          ORDER STATUS
      ========================== */}

      <div className="chart-card">

        <h3>

          Order Status

        </h3>

        <ResponsiveContainer
          width="100%"
          height={320}
        >

          <PieChart>

            <Pie

              data={orderStatus}

              dataKey="count"

              nameKey="status"

              outerRadius={110}

              label

            >

              {

                orderStatus.map(

                  (entry, index) => (

                    <Cell

                      key={index}

                      fill={
                        COLORS[
                          index %
                          COLORS.length
                        ]
                      }

                    />

                  )

                )

              }

            </Pie>

            <Tooltip />

            <Legend />

          </PieChart>

        </ResponsiveContainer>

      </div>

      {/* ==========================
          TOP PRODUCTS
      ========================== */}

      <div className="chart-card">

        <h3>

          Top Products

        </h3>

        <ResponsiveContainer
          width="100%"
          height={320}
        >

          <BarChart
            data={topProducts}
            layout="vertical"
          >

            <CartesianGrid
              strokeDasharray="3 3"
            />

            <XAxis
              type="number"
            />

            <YAxis

              type="category"

              dataKey="name"

              width={120}

            />

            <Tooltip />

            <Bar

              dataKey="sales"

              radius={[0,6,6,0]}

            />

          </BarChart>

        </ResponsiveContainer>

      </div>

      {/* ==========================
          TOP SELLERS
      ========================== */}

      <div className="chart-card">

        <h3>

          Top Sellers

        </h3>

        <ResponsiveContainer
          width="100%"
          height={320}
        >

          <BarChart
            data={topSellers}
            layout="vertical"
          >

            <CartesianGrid
              strokeDasharray="3 3"
            />

            <XAxis
              type="number"
            />

            <YAxis

              type="category"

              dataKey="name"

              width={120}

            />

            <Tooltip />

            <Bar

              dataKey="orders"

              radius={[0,6,6,0]}

            />

          </BarChart>

        </ResponsiveContainer>

      </div>

    </div>

  );

}

export default Charts;