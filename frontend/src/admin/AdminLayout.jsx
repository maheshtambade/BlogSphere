
/*
====================================================
ADMIN LAYOUT

Purpose:
Provide a common layout for all admin pages.

Features:
1. Display Admin Sidebar.
2. Display Admin Navbar.
3. Render selected admin page.
4. Dynamically update page title.
====================================================
*/
import "./Admin.css";
import { Outlet, useLocation } from "react-router-dom";

import AdminSidebar from "./components/AdminSidebar";
import AdminNavbar from "./components/AdminNavbar";

const AdminLayout = () => {

    // Get the current URL.
    const location = useLocation();

    // Define page titles for admin routes.
    const pageTitles = {
        "/admin": "Dashboard",
        "/admin/users": "Manage Users",
        "/admin/blogs": "Manage Blogs",
        "/admin/comments": "Manage Comments",
        "/admin/analytics": "Analytics"
    };

    // Find the title for the current page.
    const currentTitle =
        pageTitles[location.pathname] || "Admin Dashboard";

    return (

        <div className="admin-layout">

            {/* Sidebar Navigation */}
            <AdminSidebar />

            {/* Main Admin Content */}
            <div className="admin-main">

                {/* Top Navigation */}
                <AdminNavbar title={currentTitle} />

                {/* Current Page Content */}
                <main className="admin-content">

                    <Outlet />

                </main>

            </div>

        </div>

    );

};

export default AdminLayout;
