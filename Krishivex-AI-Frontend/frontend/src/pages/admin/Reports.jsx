import React, { useEffect, useState } from "react";

import Sidebar from "../../components/admin/Sidebar";

import ReportsHeader from "../../components/reports/ReportsHeader";
import DashboardCards from "../../components/reports/DashboardCards";
import RevenueChart from "../../components/reports/RevenueChart";
import SalesChart from "../../components/reports/SalesChart";
import OrderStatusChart from "../../components/reports/OrderStatusChart";
import CategoryChart from "../../components/reports/CategoryChart";
import FarmerGrowthChart from "../../components/reports/FarmerGrowthChart";
import RecentReports from "../../components/reports/RecentReports";
import ExportCenter from "../../components/reports/ExportCenter";
import ScheduledReports from "../../components/reports/ScheduledReports";

import api from "../../services/api";

import "../../Styles/admin/Reports.css";

function Reports() {

    const [dashboard, setDashboard] = useState({});
    const [loading, setLoading] = useState(true);

    useEffect(() => {

        loadDashboard();

    }, []);

    const loadDashboard = async () => {

        try {

            const { data } = await api.get(
                "/admin/reports/dashboard"
            );

            setDashboard(data);

        }

        catch (error) {

            console.error(error);

        }

        finally {

            setLoading(false);

        }

    };

    if (loading) {

        return (

            <div className="reports-loading">

                Loading Reports...

            </div>

        );

    }

    return (

        <div className="admin-layout">

            {/* Common Sidebar */}

            <Sidebar />

            {/* Main Content */}

            <div className="admin-main">

                <ReportsHeader />

                <div className="reports-container">

                    {/* KPI Cards */}

                    <DashboardCards
                        stats={dashboard}
                    />

                    {/* First Row */}

                    <div className="chart-grid">

                        <RevenueChart />

                        <OrderStatusChart />

                    </div>

                    {/* Second Row */}

                    <div className="chart-grid">

                        <SalesChart />

                        <CategoryChart />

                    </div>

                    {/* Third Row */}

                    <div className="chart-grid">

                        <FarmerGrowthChart />

                        <RecentReports />

                    </div>

                    {/* Export */}

                    <ExportCenter />

                    {/* Scheduled */}

                    <ScheduledReports />

                </div>

            </div>

        </div>

    );

}

export default Reports;