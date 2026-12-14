import React, { useEffect, useState } from "react";
import api from "../../services/api";

import {
    ResponsiveContainer,
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip
} from "recharts";

function RevenueChart() {

    const [data, setData] = useState([]);

    useEffect(() => {

        loadRevenue();

    }, []);

    const loadRevenue = async () => {

        try {

            const res = await api.get(
                "/admin/reports/monthly-revenue"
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

        <div className="chart-card revenue-chart">

            <div className="chart-header">

                <div>

                    <h3>

                        Revenue Analytics

                    </h3>

                    <p>

                        Monthly Revenue Growth

                    </p>

                </div>

                <select>

                    <option>

                        This Year

                    </option>

                    <option>

                        Last Year

                    </option>

                </select>

            </div>

            <ResponsiveContainer
                width="100%"
                height={340}
            >

                <AreaChart
                    data={data}
                >

                    <defs>

                        <linearGradient
                            id="colorRevenue"
                            x1="0"
                            y1="0"
                            x2="0"
                            y2="1"
                        >

                            <stop
                                offset="5%"
                                stopColor="#2563eb"
                                stopOpacity={0.5}
                            />

                            <stop
                                offset="95%"
                                stopColor="#2563eb"
                                stopOpacity={0}
                            />

                        </linearGradient>

                    </defs>

                    <CartesianGrid
                        strokeDasharray="4 4"
                    />

                    <XAxis
                        dataKey="month"
                    />

                    <YAxis/>

                    <Tooltip/>

                    <Area

                        type="monotone"

                        dataKey="revenue"

                        stroke="#2563eb"

                        strokeWidth={4}

                        fillOpacity={1}

                        fill="url(#colorRevenue)"

                    />

                </AreaChart>

            </ResponsiveContainer>

        </div>

    );

}

export default RevenueChart;