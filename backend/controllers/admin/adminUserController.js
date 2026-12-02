
/*
====================================================
ADMIN USER CONTROLLER

Purpose:
Manage registered users from Admin Dashboard.

Features:
1. Get all registered users.
2. Search users by name or email.
3. View user information.
4. Update user roles.
5. Delete users.

Note:
Every route using this controller will be protected
by authentication and admin authorization middleware.
====================================================
*/

const User = require("../../models/User");
const Blog = require("../../models/Blog");
const Comment = require("../../models/Comment");
const Notification = require("../../models/Notification");

// ================================================
// GET ALL USERS
// ================================================

exports.getAllUsers = async (req, res) => {

    try {

        // Fetch all users except their passwords.
        const users = await User.find()
            .select("-password")
            .sort({ createdAt: -1 });

        res.status(200).json({

            success: true,
            totalUsers: users.length,
            users

        });

    } catch (error) {

        console.error("Get All Users Error:", error);

        res.status(500).json({

            success: false,
            message: "Failed to fetch users"

        });

    }

};

// ================================================
// DELETE USER
// ================================================


// ================================================
// DELETE USER
// ================================================

exports.deleteUser = async (req, res) => {

    try {

        // Get the selected user's ID.
        const userId = req.params.id;

        // Prevent admin from deleting their own account.
        if (req.user.id === userId) {
            return res.status(400).json({
                success: false,
                message: "You cannot delete your own admin account."
            });
        }

        // Find the selected user.
        const user = await User.findById(userId);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found."
            });
        }

        // Prevent deleting another admin.
        if (user.role === "admin") {
            return res.status(403).json({
                success: false,
                message: "You cannot delete another admin account."
            });
        }

        // Find all blogs created by this user.
        const userBlogs = await Blog.find({
            author: userId
        }).select("_id");

        // Extract blog IDs.
        const blogIds = userBlogs.map(blog => blog._id);

        // Delete related data and references.
        await Promise.all([

            // Delete comments written by this user
            // and comments on their blogs.
            Comment.deleteMany({
                $or: [
                    { author: userId },
                    { blog: { $in: blogIds } }
                ]
            }),

            // Delete notifications involving this user
            // or their blogs.
            Notification.deleteMany({
                $or: [
                    { recipient: userId },
                    { sender: userId },
                    { blog: { $in: blogIds } }
                ]
            }),

            // Delete blogs created by this user.
            Blog.deleteMany({
                author: userId
            }),

            // Remove this user's likes from other blogs.
            Blog.updateMany(
                { likes: userId },
                { $pull: { likes: userId } }
            ),

            // Remove this user from other users'
            // following and followers lists.
            // Also remove their deleted blogs from savedBlogs.
            User.updateMany(
                { _id: { $ne: userId } },
                {
                    $pull: {
                        following: userId,
                        followers: userId,
                        savedBlogs: { $in: blogIds }
                    }
                }
            )

        ]);

        // Finally, delete the user account.
        await User.findByIdAndDelete(userId);

        return res.status(200).json({
            success: true,
            message: "User and related data deleted successfully."
        });

    } catch (error) {

        console.error("Delete User Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to delete user."
        });

    }

};
