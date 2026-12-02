
/*
====================================================
ADMIN DASHBOARD PAGE

Purpose:
Display BlogSphere platform statistics.

Features:
1. Total users.
2. Total blogs.
3. Published blogs.
4. Draft blogs.
5. Total comments.
6. Recent registered users.
====================================================
*/

import { useEffect, useState } from "react";

import api from "../../services/api";

const AdminDashboard = () => {

    // Store dashboard information.
    const [dashboard, setDashboard] = useState(null);

    // Loading state.
    const [loading, setLoading] = useState(true);

    // Error state.
    const [error, setError] = useState("");

    // Fetch dashboard statistics.
    useEffect(() => {

        const fetchDashboardStats = async () => {

            try {

                const response = await api.get(
                    "/admin/dashboard/stats"
                );

                setDashboard(response.data.dashboard);

            } catch (error) {

                console.error("Dashboard Error:", error);

                setError(
                    error.response?.data?.message ||
                    "Failed to load dashboard statistics"
                );

            } finally {

                setLoading(false);

            }

        };

        fetchDashboardStats();

    }, []);

    // Display loading message.
    if (loading) {

        return (
            <div className="text-center py-5">
                <div className="spinner-border text-primary"></div>
                <p className="mt-3">Loading dashboard...</p>
            </div>
        );

    }

    // Display error message.
    if (error) {

        return (
            <div className="alert alert-danger">
                {error}
            </div>
        );

    }

    // Dashboard statistic cards.
    const stats = [

        {
            title: "Total Users",
            value: dashboard.totalUsers,
            icon: "bi-people-fill",
            color: "primary"
        },

        {
            title: "Total Blogs",
            value: dashboard.totalBlogs,
            icon: "bi-file-earmark-text-fill",
            color: "success"
        },

        {
            title: "Published Blogs",
            value: dashboard.publishedBlogs,
            icon: "bi-check-circle-fill",
            color: "info"
        },

        {
            title: "Draft Blogs",
            value: dashboard.draftBlogs,
            icon: "bi-pencil-square",
            color: "warning"
        },

        {
            title: "Total Comments",
            value: dashboard.totalComments,
            icon: "bi-chat-left-text-fill",
            color: "danger"
        }

    ];

    return (

        <div className="admin-dashboard">

            {/* Welcome Section */}
            <div className="mb-4">

                <h4>Dashboard Overview</h4>

                <p className="text-muted">
                    Welcome to your BlogSphere administration panel.
                </p>

            </div>

            {/* Statistics Cards */}
            <div className="row g-4 mb-4">

                {stats.map((item) => (

                    <div
                        className="col-12 col-sm-6 col-xl-4"
                        key={item.title}
                    >

                        <div className="card border-0 shadow-sm h-100">

                            <div className="card-body d-flex align-items-center">

                                <div className={`bg-${item.color}-subtle text-${item.color} rounded-3 p-3 me-3`}>

                                    <i className={`bi ${item.icon} fs-3`}></i>

                                </div>

                                <div>

                                    <p className="text-muted mb-1">
                                        {item.title}
                                    </p>

                                    <h3 className="fw-bold mb-0">
                                        {item.value}
                                    </h3>

                                </div>

                            </div>

                        </div>

                    </div>

                ))}

            </div>

            {/* Recent Users */}
            <div className="card border-0 shadow-sm">

                <div className="card-header bg-white py-3">

                    <h5 className="mb-0">
                        Recent Registered Users
                    </h5>

                </div>

                <div className="card-body">

                    {dashboard.recentUsers.length === 0 ? (

                        <p className="text-muted mb-0">
                            No users found.
                        </p>

                    ) : (

                        <div className="table-responsive">

                            <table className="table align-middle">

                                <thead>

                                    <tr>
                                        <th>Name</th>
                                        <th>Email</th>
                                        <th>Role</th>
                                        <th>Joined</th>
                                    </tr>

                                </thead>

                                <tbody>

                                    {dashboard.recentUsers.map((user) => (

                                        <tr key={user._id}>

                                            <td>{user.name}</td>

                                            <td>{user.email}</td>

                                            <td>
                                                <span className={`badge ${
                                                    user.role === "admin"
                                                        ? "bg-danger"
                                                        : "bg-primary"
                                                }`}>
                                                    {user.role}
                                                </span>
                                            </td>

                                            <td>
                                                {new Date(
                                                    user.createdAt
                                                ).toLocaleDateString()}
                                            </td>

                                        </tr>

                                    ))}

                                </tbody>

                            </table>

                        </div>

                    )}

                </div>

            </div>

        </div>

    );

};

export default AdminDashboard;
