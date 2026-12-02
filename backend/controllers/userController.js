/*
====================================================
USER CONTROLLER

Purpose:
Handles creator follow/unfollow and the following feed.

Follow:
- Add the creator to the logged-in user's following list.
- Add the logged-in user to the creator's followers list.

Following feed:
- Return published blogs written by followed creators.
====================================================
*/

const mongoose = require("mongoose");
const User = require("../models/User");
const Blog = require("../models/Blog");
const Notification = require("../models/Notification");

// Follow a creator

const followUser = async (req, res) => {
    try {
        const currentUserId = req.user.id;
        const creatorId = req.params.id;

        // Check whether the creator ID is valid.
        if (!mongoose.Types.ObjectId.isValid(creatorId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid creator ID"
            });
        }

        // Users cannot follow themselves.
        if (currentUserId === creatorId) {
            return res.status(400).json({
                success: false,
                message: "You cannot follow yourself"
            });
        }

        // Check whether the creator exists.
        const creator = await User.findById(creatorId);

        if (!creator) {
            return res.status(404).json({
                success: false,
                message: "Creator not found"
            });
        }

        // Find the current user.
        const currentUser = await User.findById(currentUserId);

        // Check whether the user already follows this creator.
        const alreadyFollowing = currentUser.following.some(
            id => String(id) === String(creatorId)
        );

        // Add users to each other's lists without duplicates.
        await Promise.all([
            User.findByIdAndUpdate(currentUserId, {
                $addToSet: { following: creatorId }
            }),

            User.findByIdAndUpdate(creatorId, {
                $addToSet: { followers: currentUserId }
            })
        ]);

        // Create notification only for a new follow.
        if (!alreadyFollowing) {

            await Notification.create({
                recipient: creatorId,
                sender: currentUserId,
                type: "follow"
            });

        }

        return res.status(200).json({
            success: true,
            message: "Creator followed successfully"
        });

    } catch (error) {

        console.error("Follow User Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to follow creator",
            error: error.message
        });
    }
};


// Unfollow a creator
const unfollowUser = async (req, res) => {
    try {
        const currentUserId = req.user.id;
        const creatorId = req.params.id;

        // Check whether the creator ID is valid.
        if (!mongoose.Types.ObjectId.isValid(creatorId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid creator ID"
            });
        }

        // Users cannot unfollow themselves.
        if (currentUserId === creatorId) {
            return res.status(400).json({
                success: false,
                message: "You cannot unfollow yourself"
            });
        }

        // Remove each user from the other's list.
        await Promise.all([
            User.findByIdAndUpdate(currentUserId, {
                $pull: { following: creatorId }
            }),
            User.findByIdAndUpdate(creatorId, {
                $pull: { followers: currentUserId }
            })
        ]);

        return res.status(200).json({
            success: true,
            message: "Creator unfollowed successfully"
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to unfollow creator",
            error: error.message
        });
    }
};

// Get published blogs from creators the logged-in user follows
const getFollowingFeed = async (req, res) => {
    try {
        // Get the logged-in user's following list.
        const user = await User.findById(req.user.id).select("following");

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        // Find published blogs written by followed creators.
        const blogs = await Blog.find({
            author: { $in: user.following },
            status: "published"
        })
            .populate("author", "name profileImage")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: blogs.length,
            blogs
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to load following feed",
            error: error.message
        });
    }
};

module.exports = {
    followUser,
    unfollowUser,
    getFollowingFeed
};