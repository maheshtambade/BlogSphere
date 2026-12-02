
/*
====================================================
ADMIN SIDEBAR

Purpose:
Provide navigation for Admin Dashboard.

Features:
1. Dashboard overview.
2. Manage users.
3. Manage blogs.
4. Manage comments.
5. Analytics.
6. Return to BlogSphere.
7. Admin logout.
====================================================
*/

import { NavLink, Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

const AdminSidebar = () => {

    // Access authentication functions.
    const { logout } = useAuth();

    // Navigation hook.
    const navigate = useNavigate();

    // Sidebar navigation links.
    const menuItems = [
        {
            name: "Dashboard",
            path: "/admin",
            icon: "bi-speedometer2"
        },
        {
            name: "Manage Users",
            path: "/admin/users",
            icon: "bi-people"
        },
        {
            name: "Manage Blogs",
            path: "/admin/blogs",
            icon: "bi-file-earmark-text"
        },
        {
            name: "Manage Comments",
            path: "/admin/comments",
            icon: "bi-chat-left-text"
        },
        {
            name: "Analytics",
            path: "/admin/analytics",
            icon: "bi-bar-chart"
        }
    ];

    // ================================================
    // ADMIN LOGOUT
    // ================================================

    const handleLogout = () => {

        // Clear token and user information.
        logout();

        // Redirect admin to homepage.
        navigate("/", { replace: true });

    };

    return (

        <aside className="admin-sidebar">

            {/* Admin Brand */}
            <div className="admin-sidebar-brand">
                <h4>BlogSphere</h4>
                <span>ADMIN PANEL</span>
            </div>

            {/* Navigation Menu */}
            <nav className="admin-sidebar-menu">

                {menuItems.map((item) => (

                    <NavLink
                        key={item.path}
                        to={item.path}
                        end={item.path === "/admin"}
                        className={({ isActive }) =>
                            `admin-sidebar-link ${
                                isActive ? "active" : ""
                            }`
                        }
                    >

                        <i className={`bi ${item.icon}`}></i>

                        <span>{item.name}</span>

                    </NavLink>

                ))}

            </nav>

            {/* Sidebar Bottom Actions */}
            <div className="admin-sidebar-bottom">

                {/* Back to Website */}
                <Link to="/" className="admin-sidebar-link">

                    <i className="bi bi-arrow-left-circle"></i>

                    <span>Back to Website</span>

                </Link>

                {/* Admin Logout */}
                <button
                    type="button"
                    className="admin-sidebar-link admin-logout-btn"
                    onClick={handleLogout}
                >

                    <i className="bi bi-box-arrow-right"></i>

                    <span>Logout</span>

                </button>

            </div>

        </aside>

    );

};

export default AdminSidebar;
