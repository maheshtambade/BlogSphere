
/*
====================================================
ADMIN NAVBAR

Purpose:
Display the top navigation bar of Admin Dashboard.

Features:
1. Display current page title.
2. Show logged-in administrator name.
3. Display administrator role.
====================================================
*/

import useAuth from "../../hooks/useAuth";

const AdminNavbar = ({ title = "Dashboard" }) => {

    // Get logged-in user information from AuthContext.
    const { user } = useAuth();

    return (

        <header className="admin-navbar">

            {/* Current Page Information */}
            <div className="admin-navbar-title">

                <h5>{title}</h5>

                <p>Manage your BlogSphere platform</p>

            </div>

            {/* Admin Information */}
            <div className="admin-navbar-profile">

                <div className="admin-navbar-avatar">
                    <i className="bi bi-person-fill"></i>
                </div>

                <div className="admin-navbar-user">

                    <strong>{user?.name || "Administrator"}</strong>

                    <span>Admin Account</span>

                </div>

                <span className="admin-role-badge">
                    ADMIN
                </span>

            </div>

        </header>

    );

};

export default AdminNavbar;
