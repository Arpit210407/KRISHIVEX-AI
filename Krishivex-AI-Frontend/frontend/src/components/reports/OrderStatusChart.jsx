import React, { useEffect, useState } from "react";
import api from "../../services/api";

import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
} from "recharts";

const COLORS = [
  "#22C55E",
  "#3B82F6",
  "#F59E0B",
  "#EF4444",
  "#8B5CF6",
];

function OrderStatusChart() {

  const [data, setData] = useState([]);

  useEffect(() => {

    loadChart();

  }, []);

  const loadChart = async () => {

    try {

      const res = await api.get(
        "/admin/reports/order-status"
      );

      setData(
        res.data.chart || []
      );

    }

    catch (err) {

      console.log(err);

    }

  };

  return (

    <div className="chart-card order-chart">

      <div className="chart-header">

        <div>

          <h3>

            Order Status

          </h3>

          <p>

            Distribution of Orders

          </p>

        </div>

      </div>

      <ResponsiveContainer
        width="100%"
        height={340}
      >

        <PieChart>

          <Pie

            data={data}

            dataKey="value"

            nameKey="name"

            innerRadius={70}

            outerRadius={120}

            paddingAngle={4}

            label

          >

            {

              data.map((entry,index)=>(

                <Cell

                  key={index}

                  fill={

                    COLORS[
                      index %
                      COLORS.length
                    ]

                  }

                />

              ))

            }

          </Pie>

          <Tooltip/>

          <Legend/>

        </PieChart>

      </ResponsiveContainer>

    </div>

  );

}

export default OrderStatusChart;