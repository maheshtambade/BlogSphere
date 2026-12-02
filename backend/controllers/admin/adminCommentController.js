
// ================================================
// ADMIN COMMENT CONTROLLER
//
// Purpose:
// Manage all comments on the BlogSphere platform.
//
// Features:
// 1. Fetch all comments.
// 2. Display comment author information.
// 3. Display related blog information.
// 4. Support admin comment moderation.
// ================================================

const Comment = require("../../models/Comment");

// GET ALL COMMENTS
exports.getAllComments = async (req, res) => {

    try {

        // Fetch all comments with author and blog details.
        const comments = await Comment.find()
           .populate("author", "name email")
            .populate("blog", "title")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            totalComments: comments.length,
            comments
        });

    } catch (error) {

        console.error("Admin Get All Comments Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch comments"
        });

    }

};


// DELETE ANY COMMENT (ADMIN ONLY)
exports.deleteComment = async (req, res) => {

    try {

        // Find comment using its ID.
        const comment = await Comment.findById(req.params.id);

        // Check whether comment exists.
        if (!comment) {
            return res.status(404).json({
                success: false,
                message: "Comment not found"
            });
        }

        // Delete the comment.
        await Comment.findByIdAndDelete(req.params.id);

        return res.status(200).json({
            success: true,
            message: "Comment deleted successfully"
        });

    } catch (error) {

        console.error("Admin Delete Comment Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to delete comment"
        });

    }

};
