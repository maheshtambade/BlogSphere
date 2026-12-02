
/*
====================================================
ADMIN DASHBOARD ROUTES

Purpose:
Define API routes for Admin Dashboard.

Security:
1. protect - Verify JWT authentication.
2. adminOnly - Allow only administrators.
====================================================
*/

const express = require("express");

const router = express.Router();

// Import authentication middleware.
const protect = require("../../middleware/authMiddleware");

// Import admin authorization middleware.
const adminOnly = require("../../middleware/adminMiddleware");

// Import dashboard controller.
const {
    getDashboardStats
} = require("../../controllers/admin/adminDashboardController");

// Admin Dashboard Statistics API
router.get(
    "/stats",
    protect,
    adminOnly,
    getDashboardStats
);

module.exports = router;