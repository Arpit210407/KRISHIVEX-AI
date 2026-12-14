import React, { useEffect, useState } from "react";
import api from "../../services/api";

import {
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell,
    Tooltip,
    Legend
} from "recharts";

const COLORS = [
    "#16a34a",
    "#2563eb",
    "#f59e0b",
    "#dc2626",
    "#7c3aed",
    "#06b6d4"
];

function CategoryChart() {

    const [categories, setCategories] = useState([]);

    useEffect(() => {

        loadCategories();

    }, []);

    const loadCategories = async () => {

        try {

            const res = await api.get(
                "/admin/reports/category-analysis"
            );

            setCategories(
                res.data.chart || []
            );

        }

        catch (error) {

            console.log(error);

        }

    };

    return (

        <div className="chart-card category-chart">

            <div className="chart-header">

                <div>

                    <h3>

                        Product Categories

                    </h3>

                    <p>

                        Category Performance

                    </p>

                </div>

            </div>

            <ResponsiveContainer
                width="100%"
                height={330}
            >

                <PieChart>

                    <Pie

                        data={categories}

                        dataKey="value"

                        nameKey="name"

                        innerRadius={65}

                        outerRadius={110}

                        paddingAngle={3}

                        label

                    >

                        {

                            categories.map(

                                (item,index)=>(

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

                    <Tooltip/>

                    <Legend/>

                </PieChart>

            </ResponsiveContainer>

        </div>

    );

}

export default CategoryChart;