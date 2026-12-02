
/*
====================================================
NOTIFICATION ROUTES

Purpose:
Defines API routes for notification operations.

Features:
1. Get all notifications.
2. Get unread notification count.
3. Mark one notification as read.
4. Mark all notifications as read.

All routes require authentication.
====================================================
*/

const express = require("express");
const router = express.Router();

// Authentication middleware
const  protect  = require("../middleware/authMiddleware");

// Notification controller functions
const {
    getNotifications,
    getUnreadCount,
    markNotificationRead,
    markAllNotificationsRead
} = require("../controllers/notificationController");

// ================================================
// NOTIFICATION API ROUTES
// ================================================

// Get all notifications
router.get("/", protect, getNotifications);

// Get unread notification count
router.get("/unread-count", protect, getUnreadCount);

// Mark all notifications as read
router.put("/read-all", protect, markAllNotificationsRead);

// Mark one notification as read
router.put("/:id/read", protect, markNotificationRead);

module.exports = router;
