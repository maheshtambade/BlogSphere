const Comment = require("../models/Comment");
const Blog = require("../models/Blog");
const Notification = require("../models/Notification");

/*
============================================
ADD COMMENT
============================================
*/

// Add a comment to a particular blog

const addComment = async (req, res) => {
    try {
        const { text } = req.body;
        const { blogId } = req.params;

        // Check whether comment text is provided.
        if (!text || !text.trim()) {
            return res.status(400).json({
                message: "Comment cannot be empty",
            });
        }

        // Check whether the blog exists.
        const blog = await Blog.findById(blogId);

        if (!blog) {
            return res.status(404).json({
                message: "Blog not found",
            });
        }

        // Create a new comment.
        const comment = await Comment.create({
            blog: blogId,
            author: req.user.id,
            text: text.trim(),
        });

        // Create notification for the blog author.
        // Do not notify users when they comment on their own blog.
        if (blog.author.toString() !== req.user.id) {
            await Notification.create({
                recipient: blog.author,
                sender: req.user.id,
                type: "comment",
                blog: blog._id
            });
        }

        // Return comment with author details.
        const populatedComment = await Comment.findById(comment._id)
            .populate("author", "name profileImage");

        res.status(201).json({
            message: "Comment added successfully",
            comment: populatedComment,
        });

    } catch (error) {
        console.error("Add Comment Error:", error);

        res.status(500).json({
            message: "Failed to add comment",
            error: error.message,
        });
    }
};


/*
============================================
GET BLOG COMMENTS
============================================
*/

// Fetch all comments for a particular blog
const getBlogComments = async (req, res) => {
    try {
        const { blogId } = req.params;

        // Check whether the blog exists
        const blog = await Blog.findById(blogId);

        if (!blog) {
            return res.status(404).json({
                message: "Blog not found",
            });
        }

        // Fetch comments with author information
        const comments = await Comment.find({ blog: blogId })
            .populate("author", "name profileImage")
            .sort({ createdAt: -1 });

        res.status(200).json({
            comments,
        });
    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch comments",
            error: error.message,
        });
    }
};

/*
============================================
UPDATE COMMENT
============================================
*/

// Allow users to edit only their own comments
const updateComment = async (req, res) => {
    try {
        const { text } = req.body;

        if (!text || !text.trim()) {
            return res.status(400).json({
                message: "Comment cannot be empty",
            });
        }

        const comment = await Comment.findById(req.params.commentId);

        if (!comment) {
            return res.status(404).json({
                message: "Comment not found",
            });
        }

        // Check comment ownership
        if (comment.author.toString() !== req.user.id) {
            return res.status(403).json({
                message: "You are not allowed to edit this comment",
            });
        }

        comment.text = text.trim();
        await comment.save();

        const updatedComment = await Comment.findById(comment._id)
            .populate("author", "name profileImage");

        res.status(200).json({
            message: "Comment updated successfully",
            comment: updatedComment,
        });
    } catch (error) {
        res.status(500).json({
            message: "Failed to update comment",
            error: error.message,
        });
    }
};

/*
============================================
DELETE COMMENT
============================================
*/

// Allow users to delete only their own comments
const deleteComment = async (req, res) => {
    try {
        const comment = await Comment.findById(req.params.commentId);

        if (!comment) {
            return res.status(404).json({
                message: "Comment not found",
            });
        }

        // Check comment ownership
        if (comment.author.toString() !== req.user.id) {
            return res.status(403).json({
                message: "You are not allowed to delete this comment",
            });
        }

        await Comment.findByIdAndDelete(req.params.commentId);

        res.status(200).json({
            message: "Comment deleted successfully",
        });
    } catch (error) {
        res.status(500).json({
            message: "Failed to delete comment",
            error: error.message,
        });
    }
};

// Export all comment controller functions
module.exports = {
    addComment,
    getBlogComments,
    updateComment,
    deleteComment,
};