
/*
====================================================
ADMIN ANALYTICS ROUTES

Purpose:
Provide analytics data to the Admin Dashboard.

Security:
1. Verify JWT authentication.
2. Allow only administrators.
====================================================
*/

const express = require("express");
const router = express.Router();

// Authentication middleware.
const protect = require("../../middleware/authMiddleware");

// Admin authorization middleware.
const adminOnly = require("../../middleware/adminMiddleware");

// Import analytics controller.
const {
    getAnalytics
} = require("../../controllers/admin/adminAnalyticsController");

// GET analytics data (Admin only).
router.get(
    "/",
    protect,
    adminOnly,
    getAnalytics
);

module.exports = router;
