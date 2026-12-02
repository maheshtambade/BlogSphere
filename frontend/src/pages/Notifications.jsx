
/*
================================================
NOTIFICATIONS PAGE

Purpose:
Display notifications for the logged-in user.

Features:
1. Fetch notifications from the backend.
2. Display follow, like, and comment notifications.
3. Highlight unread notifications.
4. Mark individual notifications as read.
5. Mark all notifications as read.
6. Open the related blog when available.
================================================
*/

import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import api from "../services/api";
import useAuth from "../hooks/useAuth";

function Notifications() {
    const { token } = useAuth();

    // Store all notifications.
    const [notifications, setNotifications] = useState([]);

    // Track loading state.
    const [loading, setLoading] = useState(true);

    // Store API error messages.
    const [error, setError] = useState("");

    // Fetch notifications from backend.
    const fetchNotifications = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await api.get("/notifications", {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            setNotifications(response.data.notifications || []);

        } catch (error) {
            console.error("Notifications Error:", error);

            setError(
                error.response?.data?.message ||
                "Unable to load notifications."
            );

        } finally {
            setLoading(false);
        }
    };

    // Fetch notifications when the page loads.
    useEffect(() => {
        if (token) {
            fetchNotifications();
        } else {
            setLoading(false);
            setError("Please log in to view notifications.");
        }
    }, [token]);

    // Count unread notifications.
    const unreadCount = notifications.filter(
        (notification) => !notification.isRead
    ).length;

    // Mark one notification as read.
    const markAsRead = async (notificationId) => {
        try {
            await api.put(
                `/notifications/${notificationId}/read`,
                {},
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            // Update notification locally.
            setNotifications((previousNotifications) =>
                previousNotifications.map((notification) =>
                    notification._id === notificationId
                        ? { ...notification, isRead: true }
                        : notification
                )
            );

            // Notify Navbar to refresh unread count.
        window.dispatchEvent(
        new Event("notificationsUpdated")
        );

        } catch (error) {
            console.error("Mark Notification Read Error:", error);

            setError(
                error.response?.data?.message ||
                "Unable to mark notification as read."
            );
        }
    };

    // Mark all notifications as read.
    const markAllAsRead = async () => {
        try {
            await api.put(
                "/notifications/read-all",
                {},
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            // Update all notifications locally.
            setNotifications((previousNotifications) =>
                previousNotifications.map((notification) => ({
                    ...notification,
                    isRead: true
                }))
            );

            // Notify Navbar to refresh unread count.
      window.dispatchEvent(
      new Event("notificationsUpdated")
      );

        } catch (error) {
            console.error("Mark All Read Error:", error);

            setError(
                error.response?.data?.message ||
                "Unable to mark all notifications as read."
            );
        }
    };

    // Return notification message based on its type.
    const getNotificationMessage = (notification) => {
        const senderName = notification.sender?.name || "Someone";

        switch (notification.type) {
            case "follow":
                return `${senderName} started following you.`;

            case "like":
                return `${senderName} liked your blog "${notification.blog?.title || "your blog"}".`;

            case "comment":
                return `${senderName} commented on your blog "${notification.blog?.title || "your blog"}".`;

            default:
                return `${senderName} sent you a notification.`;
        }
    };

    // Return Bootstrap icon based on notification type.
    const getNotificationIcon = (type) => {
        switch (type) {
            case "follow":
                return "bi-person-plus-fill";

            case "like":
                return "bi-heart-fill";

            case "comment":
                return "bi-chat-left-text-fill";

            default:
                return "bi-bell-fill";
        }
    };

    // Loading state.
    if (loading) {
        return (
            <div className="container py-5 text-center">
                <div className="spinner-border text-primary" role="status">
                    <span className="visually-hidden">Loading...</span>
                </div>

                <p className="text-muted mt-3">
                    Loading notifications...
                </p>
            </div>
        );
    }

    // Error state.
    if (error && notifications.length === 0) {
        return (
            <div className="container py-5">
                <div className="alert alert-danger">
                    {error}
                </div>
            </div>
        );
    }

    return (
        <div className="container py-5">

            {/* Page heading */}
            <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">

                <div>
                    <h1 className="fw-bold mb-1">
                        Notifications
                    </h1>

                    <p className="text-muted mb-0">
                        Stay updated with your BlogSphere activity.
                    </p>
                </div>

                {unreadCount > 0 && (
                    <button
                        className="btn btn-outline-primary"
                        onClick={markAllAsRead}
                    >
                        <i className="bi bi-check2-all me-2"></i>
                        Mark All as Read
                    </button>
                )}
            </div>

            {/* Unread count */}
            <p className="text-muted mb-3">
                {unreadCount} unread notification(s)
            </p>

            {/* API error */}
            {error && (
                <div className="alert alert-danger">
                    {error}
                </div>
            )}

            {/* Empty state */}
            {notifications.length === 0 ? (
                <div className="text-center py-5">

                    <i
                        className="bi bi-bell display-1 text-muted"
                    ></i>

                    <h4 className="mt-3">
                        No Notifications Yet
                    </h4>

                    <p className="text-muted">
                        You will see updates about follows, likes,
                        and comments here.
                    </p>

                    <Link to="/" className="btn btn-primary">
                        Explore Blogs
                    </Link>

                </div>
            ) : (

                /* Notification list */
                <div className="list-group shadow-sm">

                    {notifications.map((notification) => (

                        <div
                            key={notification._id}
                            className={`list-group-item p-3 ${
                                notification.isRead
                                    ? "bg-white"
                                    : "bg-light border-start border-primary border-4"
                            }`}
                        >

                            <div className="d-flex align-items-start gap-3">

                                {/* Notification icon */}
                                <div
                                    className="rounded-circle bg-primary bg-opacity-10 text-primary d-flex align-items-center justify-content-center flex-shrink-0"
                                    style={{
                                        width: "45px",
                                        height: "45px"
                                    }}
                                >
                                    <i
                                        className={`bi ${getNotificationIcon(notification.type)} fs-5`}
                                    ></i>
                                </div>

                                {/* Notification details */}
                                <div className="flex-grow-1">

                                    <p className="mb-1">
                                        <strong>
                                            {getNotificationMessage(notification)}
                                        </strong>
                                    </p>

                                    <small className="text-muted">
                                        {new Date(
                                            notification.createdAt
                                        ).toLocaleString()}
                                    </small>

                                    <div className="mt-2 d-flex gap-3 flex-wrap">

                                        {/* Open related blog */}
                                        {notification.blog?._id && (
                                            <Link
                                                to={`/blog/${notification.blog._id}`}
                                                className="text-primary text-decoration-none small"
                                                onClick={() => {
                                                    if (!notification.isRead) {
                                                        markAsRead(notification._id);
                                                    }
                                                }}
                                            >
                                                View Blog
                                            </Link>
                                        )}

                                        {/* Mark individual notification as read */}
                                        {!notification.isRead && (
                                            <button
                                                className="btn btn-link p-0 text-success text-decoration-none small"
                                                onClick={() =>
                                                    markAsRead(notification._id)
                                                }
                                            >
                                                Mark as Read
                                            </button>
                                        )}

                                    </div>
                                </div>

                                {/* Unread indicator */}
                                {!notification.isRead && (
                                    <span
                                        className="badge bg-primary"
                                    >
                                        New
                                    </span>
                                )}

                            </div>
                        </div>

                    ))}

                </div>
            )}

        </div>
    );
}

export default Notifications;
