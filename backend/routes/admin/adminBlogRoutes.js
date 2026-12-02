
/*
====================================================
ADMIN BLOG ROUTES

Purpose:
Define API routes for managing all blogs.

Security:
1. User must be logged in.
2. User must have admin privileges.
====================================================
*/

const express = require("express");
const router = express.Router();

// Import authentication middleware.
const protect = require("../../middleware/authMiddleware");

// Import admin authorization middleware.
const adminOnly = require("../../middleware/adminMiddleware");

// Import controller.
const {
    getAllBlogs,
    deleteBlog
} = require("../../controllers/admin/adminBlogController");

// GET all blogs (Admin only).
router.get(
    "/",
    protect,
    adminOnly,
    getAllBlogs
);

// DELETE any blog (Admin only).
router.delete(
    "/:id",
    protect,
    adminOnly,
    deleteBlog
);

module.exports = router;
