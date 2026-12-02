const express = require("express");
const router = express.Router();

// Import authentication middleware
const protect = require("../middleware/authMiddleware");

// Import comment controller functions
const {
    addComment,
    getBlogComments,
    updateComment,
    deleteComment,
} = require("../controllers/commentController");

/*
============================================
COMMENT ROUTES
============================================
*/

// Get all comments for a particular blog
router.get("/:blogId", getBlogComments);

// Add a comment (login required)
router.post("/:blogId", protect, addComment);

// Update a comment (login required)
router.put("/:commentId", protect, updateComment);

// Delete a comment (login required)
router.delete("/:commentId", protect, deleteComment);

// Export router
module.exports = router;