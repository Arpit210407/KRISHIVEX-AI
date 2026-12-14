import React, { useEffect, useState } from "react";
import api from "../../services/api";

import {
    ResponsiveContainer,
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend
} from "recharts";

function FarmerGrowthChart() {

    const [growth, setGrowth] = useState([]);

    useEffect(() => {

        loadGrowth();

    }, []);

    const loadGrowth = async () => {

        try {

            const res = await api.get(
                "/admin/reports/farmer-growth"
            );

            setGrowth(
                res.data.chart || []
            );

        } catch (error) {

            console.log(error);

        }

    };

    return (

        <div className="chart-card growth-chart">

            <div className="chart-header">

                <div>

                    <h3>

                        Farmer & Seller Growth

                    </h3>

                    <p>

                        Monthly Registration Analytics

                    </p>

                </div>

            </div>

            <ResponsiveContainer
                width="100%"
                height={340}
            >

                <LineChart
                    data={growth}
                >

                    <CartesianGrid
                        strokeDasharray="3 3"
                    />

                    <XAxis
                        dataKey="month"
                    />

                    <YAxis/>

                    <Tooltip/>

                    <Legend/>

                    <Line

                        type="monotone"

                        dataKey="farmers"

                        stroke="#22c55e"

                        strokeWidth={3}

                        dot={{ r:5 }}

                        activeDot={{ r:8 }}

                    />

                    <Line

                        type="monotone"

                        dataKey="sellers"

                        stroke="#2563eb"

                        strokeWidth={3}

                        dot={{ r:5 }}

                        activeDot={{ r:8 }}

                    />

                </LineChart>

            </ResponsiveContainer>

        </div>

    );

}

export default FarmerGrowthChart;