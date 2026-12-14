import React, { useEffect, useState } from "react";
import api from "../../services/api";

import {
    ResponsiveContainer,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip
} from "recharts";

function SalesChart() {

    const [sales, setSales] = useState([]);

    useEffect(() => {

        loadSales();

    }, []);

    const loadSales = async () => {

        try {

            const res = await api.get(
                "/admin/reports/daily-sales"
            );

            setSales(
                res.data.chart || []
            );

        }

        catch (error) {

            console.log(error);

        }

    };

    return (

        <div className="chart-card sales-chart">

            <div className="chart-header">

                <div>

                    <h3>

                        Monthly Sales

                    </h3>

                    <p>

                        Sales Performance

                    </p>

                </div>

            </div>

            <ResponsiveContainer
                width="100%"
                height={330}
            >

                <BarChart
                    data={sales}
                >

                    <CartesianGrid
                        strokeDasharray="3 3"
                    />

                    <XAxis
                        dataKey="month"
                    />

                    <YAxis/>

                    <Tooltip/>

                    <Bar

                        dataKey="sales"

                        radius={[8,8,0,0]}

                        fill="#22c55e"

                    />

                </BarChart>

            </ResponsiveContainer>

        </div>

    );

}

export default SalesChart;