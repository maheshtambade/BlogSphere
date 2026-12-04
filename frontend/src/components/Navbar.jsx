
/*
================================================
Navbar.jsx

Purpose:
Modern and responsive BlogSphere navigation.

Features:
1. Glassmorphism navbar
2. Gradient logo
3. Home and Following navigation
4. Create Blog link
5. Profile dropdown menu
6. Login and logout functionality
7. Responsive mobile navigation
================================================
*/

import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

import "./Navbar.css";
import useAuth from "../hooks/useAuth";
import api from "../services/api";

function Navbar() {

    // Get authentication information.
    const { token, user, logout } = useAuth();
    // Store the number of unread notifications.
    const [unreadCount, setUnreadCount] = useState(0);

    const navigate = useNavigate();

    // Control profile dropdown visibility.
    const [showProfileMenu, setShowProfileMenu] = useState(false);

    // Generate user initials as a fallback.
    const initials = user?.name
        ? user.name
            .split(" ")
            .map((word) => word[0])
            .join("")
            .slice(0, 2)
            .toUpperCase()
        : "U";

    // Close profile dropdown.
    const closeProfileMenu = () => {
        setShowProfileMenu(false);
    };

    // Fetch unread notification count from backend.

// Fetch unread notification count from backend.
useEffect(() => {

    const fetchUnreadCount = async () => {
        try {
            const response = await api.get(
                "/notifications/unread-count",
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            setUnreadCount(response.data.unreadCount || 0);

        } catch (error) {
            console.error("Unread Notification Error:", error);
        }
    };

    // Handle notification count updates.
    const handleNotificationUpdate = () => {
        if (token) {
            fetchUnreadCount();
        }
    };

    if (token) {
        fetchUnreadCount();

        // Listen for notification updates.
        window.addEventListener(
            "notificationsUpdated",
            handleNotificationUpdate
        );

    } else {
        setUnreadCount(0);
    }

    // Remove event listener when component unmounts.
    return () => {
        window.removeEventListener(
            "notificationsUpdated",
            handleNotificationUpdate
        );
    };

}, [token]);


    // Handle logout.
    const handleLogout = () => {

        logout();

        closeProfileMenu();

        toast.success("Logged out successfully");

        navigate("/");
    };

    return (

        <nav className="navbar navbar-expand-lg custom-navbar">

            <div className="container">

                {/* Website Logo */}

                <Link
                    className="navbar-brand logo-text"
                    to="/"
                    onClick={closeProfileMenu}
                >
                    <i className="bi bi-feather-fill me-2"></i>
                    BlogSphere
                </Link>

                                {/* Mobile Notification Bell */}

                {token && (
                    <Link
                        to="/notifications"
                        className="mobile-notification-link d-lg-none"
                        onClick={closeProfileMenu}
                        title="Notifications"
                        aria-label={`Notifications, ${unreadCount} unread`}
                    >
                        <i className="bi bi-bell-fill"></i>

                        {unreadCount > 0 && (
                            <span className="notification-badge">
                                {unreadCount > 99 ? "99+" : unreadCount}
                            </span>
                        )}
                    </Link>
                )}

                {/* Mobile Navigation Button */}

                <button
                    className="navbar-toggler"
                    type="button"
                    data-bs-toggle="collapse"
                    data-bs-target="#navbarContent"
                    aria-controls="navbarContent"
                    aria-expanded="false"
                    aria-label="Toggle navigation"
                >
                    <span className="navbar-toggler-icon"></span>
                </button>

                {/* Navigation Content */}

                <div
                    className="collapse navbar-collapse"
                    id="navbarContent"
                >

                    <ul className="navbar-nav ms-auto align-items-center">

                        {/* Home */}

                        <li className="nav-item">

                            <Link
                                className="nav-link custom-link"
                                to="/"
                                onClick={closeProfileMenu}
                            >
                                <i className="bi bi-house-door me-1"></i>
                                Home
                            </Link>

                        </li>

                        {!token ? (

                            /* Guest Navigation */

                            <>

                                <li className="nav-item">

                                    <Link
                                        className="nav-link custom-link"
                                        to="/login"
                                    >
                                        Login
                                    </Link>

                                </li>

                                <li className="nav-item">

                                    <Link
                                        className="btn register-btn ms-2"
                                        to="/register"
                                    >
                                        Get Started
                                    </Link>

                                </li>

                            </>

                        ) : (

                            /* Logged-in User Navigation */

                            <>

                                {/* Following Feed */}

                                <li className="nav-item">

                                    <Link
                                        className="nav-link custom-link"
                                        to="/following"
                                        onClick={closeProfileMenu}
                                    >
                                        <i className="bi bi-people me-1"></i>
                                        Following
                                    </Link>

                                </li>

                                {/* Create Blog */}

                                <li className="nav-item">

                                    <Link
                                        className="nav-link custom-link"
                                        to="/create-blog"
                                        onClick={closeProfileMenu}
                                    >
                                        <i className="bi bi-pencil-square me-1"></i>
                                        Create Blog
                                    </Link>

                                </li>



{/* Notifications */}

<li className="nav-item d-none d-lg-block">

    <Link
        to="/notifications"
        className="nav-link custom-link notification-link"
        onClick={closeProfileMenu}
        title="Notifications"
    >
        <span className="position-relative">
            <i className="bi bi-bell-fill"></i>

            {/* Show unread count badge */}
            {unreadCount > 0 && (
                <span className="notification-badge">
                    {unreadCount > 99 ? "99+" : unreadCount}
                </span>
            )}
        </span>

        Notifications
    </Link>

</li>





                                {/* Profile Dropdown */}

                                <li className="nav-item dropdown profile-dropdown">

                                    <button
                                        type="button"
                                        className="nav-link navbar-profile-link dropdown-toggle"
                                        onClick={() => setShowProfileMenu(!showProfileMenu)}
                                        aria-expanded={showProfileMenu}
                                    >

                                        {user?.profileImage ? (

                                            <img
                                                src={user.profileImage}
                                                alt="Profile"
                                                className="navbar-profile-image"
                                            />

                                        ) : (

                                            <span className="navbar-profile-initials">
                                                {initials}
                                            </span>

                                        )}

                                        <span className="profile-name">
                                            {user?.name || "My Profile"}
                                        </span>

                                    </button>

                                    {/* Dropdown Menu */}

                                    {showProfileMenu && (

                                        <div className="profile-menu">

                                            {/* Profile Information */}

                                            <div className="profile-menu-header">

                                                <strong>
                                                    {user?.name || "User"}
                                                </strong>

                                                <small>
                                                    {user?.email || ""}
                                                </small>

                                            </div>

                                            <Link
                                                to="/profile"
                                                className="profile-menu-item"
                                                onClick={closeProfileMenu}
                                            >
                                                <i className="bi bi-person"></i>
                                                My Profile
                                            </Link>

                                            <Link
                                                to="/my-blogs"
                                                className="profile-menu-item"
                                                onClick={closeProfileMenu}
                                            >
                                                <i className="bi bi-journal-text"></i>
                                                My Blogs
                                            </Link>

                                            <Link
                                                to="/saved-blogs"
                                                className="profile-menu-item"
                                                onClick={closeProfileMenu}
                                            >
                                                <i className="bi bi-bookmark-heart"></i>
                                                Saved Blogs
                                            </Link>

                                            <Link
                                                to="/draft-blogs"
                                                className="profile-menu-item"
                                                onClick={closeProfileMenu}
                                            >
                                                <i className="bi bi-file-earmark-text"></i>
                                                Draft Blogs
                                            </Link>

                                            <Link
                                                to="/following"
                                                className="profile-menu-item"
                                                onClick={closeProfileMenu}
                                            >
                                                <i className="bi bi-people"></i>
                                                Following Feed
                                            </Link>

                                            <div className="profile-menu-divider"></div>

                                            <button
                                                type="button"
                                                className="profile-menu-item logout-menu-item"
                                                onClick={handleLogout}
                                            >
                                                <i className="bi bi-box-arrow-right"></i>
                                                Logout
                                            </button>

                                        </div>

                                    )}

                                </li>

                            </>

                        )}

                    </ul>

                </div>

            </div>

        </nav>

    );

}

export default Navbar;
