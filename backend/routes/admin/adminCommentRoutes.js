
/*
====================================================
ADMIN COMMENT ROUTES

Purpose:
Define API routes for admin comment management.

Security:
1. Verify user authentication.
2. Verify admin privileges.
====================================================
*/

const express = require("express");
const router = express.Router();

// Authentication middleware.
const protect = require("../../middleware/authMiddleware");

// Admin authorization middleware.
const adminOnly = require("../../middleware/adminMiddleware");

// Import controller.
const {
    getAllComments,
    deleteComment
} = require("../../controllers/admin/adminCommentController");

// GET all comments (Admin only).
router.get(
    "/",
    protect,
    adminOnly,
    getAllComments
);

// DELETE any comment (Admin only).
router.delete(
    "/:id",
    protect,
    adminOnly,
    deleteComment
);

module.exports = router;
