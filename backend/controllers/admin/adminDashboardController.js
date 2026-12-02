
/*
====================================================
ADMIN DASHBOARD CONTROLLER

Purpose:
Provide statistical information for Admin Dashboard.

Features:
1. Count total registered users.
2. Count total blogs.
3. Count published blogs.
4. Count draft blogs.
5. Count total comments.
6. Get recently registered users.
====================================================
*/

const User = require("../../models/User");
const Blog = require("../../models/Blog");
const Comment = require("../../models/Comment");

// Get Admin Dashboard Statistics
exports.getDashboardStats = async (req, res) => {

    try {

        // Count all registered users.
        const totalUsers = await User.countDocuments();

        // Count all blogs.
        const totalBlogs = await Blog.countDocuments();

        // Count published blogs.
        const publishedBlogs = await Blog.countDocuments({
            status: "published"
        });

        // Count draft blogs.
        const draftBlogs = await Blog.countDocuments({
            status: "draft"
        });

        // Count all comments.
        const totalComments = await Comment.countDocuments();

        // Get the latest five registered users.
        const recentUsers = await User.find()
            .select("name email role createdAt")
            .sort({ createdAt: -1 })
            .limit(5);

        // Send dashboard statistics.
        res.status(200).json({

            success: true,

            dashboard: {
                totalUsers,
                totalBlogs,
                publishedBlogs,
                draftBlogs,
                totalComments,
                recentUsers
            }

        });

    } catch (error) {

        console.error("Admin Dashboard Error:", error);

        res.status(500).json({

            success: false,
            message: "Failed to load dashboard statistics"

        });

    }

};
