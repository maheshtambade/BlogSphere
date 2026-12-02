
/*
====================================================
ADMIN USER ROUTES

Purpose:
Define API routes for managing users.

Security:
1. protect verifies the JWT token.
2. adminOnly checks administrator privileges.
====================================================
*/

const express = require("express");
const router = express.Router();

// Authentication middleware
const protect = require("../../middleware/authMiddleware");

// Admin authorization middleware
const adminOnly = require("../../middleware/adminMiddleware");

// Import admin user controller
const {
    getAllUsers,
    deleteUser
} = require("../../controllers/admin/adminUserController");

// GET all registered users
router.get(
    "/",
    protect,
    adminOnly,
    getAllUsers
);

// Delete a user by ID (Admin only).
router.delete("/:id", protect, adminOnly, deleteUser);

module.exports = router;
