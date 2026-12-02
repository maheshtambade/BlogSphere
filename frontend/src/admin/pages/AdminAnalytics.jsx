
/*
====================================================
ADMIN ANALYTICS PAGE

Purpose:
Display website statistics using charts.

Features:
1. Blog publication statistics.
2. Monthly user registration growth.
3. Top authors.
4. Most popular blogs.
====================================================
*/

import { useEffect, useState } from "react";

import api from "../../services/api";

import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    ArcElement,
    PointElement,
    LineElement,
    Tooltip,
    Legend,
    Title
} from "chart.js";

import { Bar, Doughnut, Line } from "react-chartjs-2";

// Register Chart.js components.
ChartJS.register(
    CategoryScale,
    LinearScale,
    BarElement,
    ArcElement,
    PointElement,
    LineElement,
    Tooltip,
    Legend,
    Title
);

function AdminAnalytics() {

    // Store analytics data from backend.
    const [analytics, setAnalytics] = useState(null);

    // Track loading state.
    const [loading, setLoading] = useState(true);

    // Track API errors.
    const [error, setError] = useState("");

    // Fetch analytics when the page loads.
    useEffect(() => {

        const fetchAnalytics = async () => {

            try {

                const response = await api.get("/admin/analytics");

                setAnalytics(response.data.analytics);

            } catch (error) {

                setError(
                    error.response?.data?.message ||
                    "Failed to load analytics."
                );

            } finally {

                setLoading(false);

            }

        };

        fetchAnalytics();

    }, []);

    // Show loading message.
    if (loading) {
        return <div className="admin-loading">Loading analytics...</div>;
    }

    // Show error message.
    if (error) {
        return <div className="alert alert-danger">{error}</div>;
    }

    if (!analytics) {
        return <div className="alert alert-warning">No analytics data available.</div>;
    }

    /*
    ====================================================
    BLOG PUBLICATION DOUGHNUT CHART
    ====================================================
    */

    const blogStatusData = {
        labels: ["Published Blogs", "Draft Blogs"],

        datasets: [
            {
                data: [
                    analytics.publishedBlogs,
                    analytics.draftBlogs
                ],
                backgroundColor: [
                    "#198754",
                    "#ffc107"
                ],
                borderWidth: 0
            }
        ]
    };

    /*
    ====================================================
    MONTHLY USER REGISTRATION LINE CHART
    ====================================================
    */

    // Generate the last six calendar months,
    // including months with zero registrations.
    const monthlyLabels = [];
    const monthlyValues = [];

    const currentDate = new Date();

    for (let i = 5; i >= 0; i--) {

        const monthDate = new Date(
            currentDate.getFullYear(),
            currentDate.getMonth() - i,
            1
        );

        const year = monthDate.getFullYear();
        const month = monthDate.getMonth() + 1;

        const registration = analytics.monthlyRegistrations.find(
            (item) =>
                item._id.year === year &&
                item._id.month === month
        );

        monthlyLabels.push(
            monthDate.toLocaleString("en-IN", {
                month: "short",
                year: "numeric"
            })
        );

        monthlyValues.push(registration?.total || 0);

    }

    const registrationData = {
        labels: monthlyLabels,

        datasets: [
            {
                label: "New Users",
                data: monthlyValues,
                borderColor: "#0d6efd",
                backgroundColor: "rgba(13, 110, 253, 0.15)",
                fill: true,
                tension: 0.4
            }
        ]
    };

    /*
    ====================================================
    TOP AUTHORS BAR CHART
    ====================================================
    */

    const topAuthorsData = {
        labels: analytics.topAuthors.map(
            (author) => author.name
        ),

        datasets: [
            {
                label: "Published Blogs",
                data: analytics.topAuthors.map(
                    (author) => author.totalBlogs
                ),
                backgroundColor: "#6f42c1",
                borderRadius: 6
            }
        ]
    };

    /*
    ====================================================
    POPULAR BLOGS BAR CHART
    ====================================================
    */

    const popularBlogsData = {
        labels: analytics.popularBlogs.map(
            (blog) => blog.title
        ),

        datasets: [
            {
                label: "Total Likes",
                data: analytics.popularBlogs.map(
                    (blog) => blog.totalLikes
                ),
                backgroundColor: "#fd7e14",
                borderRadius: 6
            }
        ]
    };

    // Common chart options.
    const chartOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                position: "bottom"
            }
        }
    };

    return (

        <div className="admin-analytics">

            <h4 className="fw-bold mb-4">
                Website Analytics
            </h4>

            {/* Statistics Cards */}

            <div className="row g-3 mb-4">

                <div className="col-6 col-xl-3">
                    <div className="admin-stat-card">
                        <h6>Total Users</h6>
                        <h3>{analytics.totalUsers}</h3>
                    </div>
                </div>

                <div className="col-6 col-xl-3">
                    <div className="admin-stat-card">
                        <h6>Total Blogs</h6>
                        <h3>{analytics.totalBlogs}</h3>
                    </div>
                </div>

                <div className="col-6 col-xl-3">
                    <div className="admin-stat-card">
                        <h6>Total Comments</h6>
                        <h3>{analytics.totalComments}</h3>
                    </div>
                </div>

                <div className="col-6 col-xl-3">
                    <div className="admin-stat-card">
                        <h6>Published Blogs</h6>
                        <h3>{analytics.publishedBlogs}</h3>
                    </div>
                </div>

            </div>

            {/* Charts */}

            <div className="row g-4">

                {/* Blog Status */}

                <div className="col-12 col-lg-5">

                    <div className="admin-chart-card">

                        <h5>Blog Publication Status</h5>

                        <div className="admin-chart-container">
                            <Doughnut
                                data={blogStatusData}
                                options={chartOptions}
                            />
                        </div>

                    </div>

                </div>

                {/* Monthly Registrations */}

                <div className="col-12 col-lg-7">

                    <div className="admin-chart-card">

                        <h5>Monthly User Registrations</h5>

                        <div className="admin-chart-container">
                            <Line
                                data={registrationData}
                                options={chartOptions}
                            />
                        </div>

                    </div>

                </div>

                {/* Top Authors */}

                <div className="col-12 col-lg-6">

                    <div className="admin-chart-card">

                        <h5>Top Authors</h5>

                        <div className="admin-chart-container">
                            <Bar
                                data={topAuthorsData}
                                options={chartOptions}
                            />
                        </div>

                    </div>

                </div>

                {/* Popular Blogs */}

                <div className="col-12 col-lg-6">

                    <div className="admin-chart-card">

                        <h5>Most Popular Blogs</h5>

                        <div className="admin-chart-container">
                            <Bar
                                data={popularBlogsData}
                                options={chartOptions}
                            />
                        </div>

                    </div>

                </div>

            </div>

        </div>

    );

}

export default AdminAnalytics;
