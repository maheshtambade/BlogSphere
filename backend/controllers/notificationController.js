
/*
====================================================
NOTIFICATION CONTROLLER

Purpose:
Handles notification-related operations.

Features:
1. Fetch notifications for the logged-in user.
2. Count unread notifications.
3. Mark one notification as read.
4. Mark all notifications as read.
====================================================
*/

const mongoose = require("mongoose");
const Notification = require("../models/Notification");

// ================================================
// GET ALL NOTIFICATIONS
// ================================================

const getNotifications = async (req, res) => {
    try {
        // Fetch notifications received by the logged-in user.
        const notifications = await Notification.find({
            recipient: req.user.id
        })
            .populate("sender", "name profileImage")
            .populate("blog", "title")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: notifications.length,
            notifications
        });

    } catch (error) {
        console.error("Get Notifications Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch notifications",
            error: error.message
        });
    }
};


// ================================================
// GET UNREAD NOTIFICATION COUNT
// ================================================

const getUnreadCount = async (req, res) => {
    try {
        // Count notifications that have not been read.
        const unreadCount = await Notification.countDocuments({
            recipient: req.user.id,
            isRead: false
        });

        return res.status(200).json({
            success: true,
            unreadCount
        });

    } catch (error) {
        console.error("Unread Count Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to get unread notification count",
            error: error.message
        });
    }
};


// ================================================
// MARK ONE NOTIFICATION AS READ
// ================================================

const markNotificationRead = async (req, res) => {
    try {
        const notificationId = req.params.id;

        // Validate notification ID.
        if (!mongoose.Types.ObjectId.isValid(notificationId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid notification ID"
            });
        }

        // Update only a notification belonging to this user.
        const notification = await Notification.findOneAndUpdate(
            {
                _id: notificationId,
                recipient: req.user.id
            },
            {
                isRead: true
            },
            {
                new: true
            }
        );

        if (!notification) {
            return res.status(404).json({
                success: false,
                message: "Notification not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Notification marked as read",
            notification
        });

    } catch (error) {
        console.error("Mark Notification Read Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to mark notification as read",
            error: error.message
        });
    }
};


// ================================================
// MARK ALL NOTIFICATIONS AS READ
// ================================================

const markAllNotificationsRead = async (req, res) => {
    try {
        // Mark all unread notifications of this user as read.
        await Notification.updateMany(
            {
                recipient: req.user.id,
                isRead: false
            },
            {
                isRead: true
            }
        );

        return res.status(200).json({
            success: true,
            message: "All notifications marked as read"
        });

    } catch (error) {
        console.error("Mark All Notifications Read Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to mark all notifications as read",
            error: error.message
        });
    }
};


// ================================================
// EXPORT CONTROLLER FUNCTIONS
// ================================================

module.exports = {
    getNotifications,
    getUnreadCount,
    markNotificationRead,
    markAllNotificationsRead
};
