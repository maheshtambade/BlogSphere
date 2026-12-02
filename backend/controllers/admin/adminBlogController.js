
/*
====================================================
ADMIN BLOG CONTROLLER

Purpose:
Manage all blogs from the Admin Dashboard.

Features:
1. Get all blogs from every user.
2. Search and filter will be handled on frontend.
3. View published blogs and drafts.
4. Support future blog management operations.
====================================================
*/

const Blog = require("../../models/Blog");

// GET ALL BLOGS
exports.getAllBlogs = async (req, res) => {
    try {

        // Fetch all blogs and include author information.
        const blogs = await Blog.find()
            .populate("author", "name email")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            totalBlogs: blogs.length,
            blogs
        });

    } catch (error) {

        console.error("Admin Get All Blogs Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch blogs"
        });

    }
};


// DELETE ANY BLOG (ADMIN ONLY)
exports.deleteBlog = async (req, res) => {

    try {

        // Find blog using the ID from request parameters.
        const blog = await Blog.findById(req.params.id);

        // Check whether blog exists.
        if (!blog) {
            return res.status(404).json({
                success: false,
                message: "Blog not found"
            });
        }

        // Delete the blog.
        await Blog.findByIdAndDelete(req.params.id);

        return res.status(200).json({
            success: true,
            message: "Blog deleted successfully"
        });

    } catch (error) {

        console.error("Admin Delete Blog Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to delete blog"
        });

    }

};
