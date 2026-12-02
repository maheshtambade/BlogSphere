
/*
====================================================
ADMIN ANALYTICS CONTROLLER

Purpose:
Generate analytics data for the Admin Dashboard.

Features:
1. Total users, blogs and comments.
2. Published and draft blog statistics.
3. Monthly user registration growth.
4. Most active authors.
5. Most popular blogs based on likes.
====================================================
*/

const User = require("../../models/User");
const Blog = require("../../models/Blog");
const Comment = require("../../models/Comment");

// GET ADMIN ANALYTICS
exports.getAnalytics = async (req, res) => {

    try {

        // =========================================
        // 1. GENERAL PLATFORM STATISTICS
        // =========================================

        const [
            totalUsers,
            totalBlogs,
            publishedBlogs,
            draftBlogs,
            totalComments
        ] = await Promise.all([

            User.countDocuments(),

            Blog.countDocuments(),

            Blog.countDocuments({
                status: "published"
            }),

            Blog.countDocuments({
                status: "draft"
            }),

            Comment.countDocuments()

        ]);


        // =========================================
        // 2. MONTHLY USER REGISTRATION GROWTH
        // =========================================

        // Calculate the starting date (five months ago).
        const startDate = new Date();

        startDate.setDate(1);
        startDate.setHours(0, 0, 0, 0);
        startDate.setMonth(startDate.getMonth() - 5);

        const monthlyRegistrations = await User.aggregate([

            {
                $match: {
                    createdAt: {
                        $gte: startDate
                    }
                }
            },

            {
                $group: {
                    _id: {
                        year: {
                            $year: "$createdAt"
                        },
                        month: {
                            $month: "$createdAt"
                        }
                    },
                    total: {
                        $sum: 1
                    }
                }
            },

            {
                $sort: {
                    "_id.year": 1,
                    "_id.month": 1
                }
            }

        ]);


        // =========================================
        // 3. MOST ACTIVE AUTHORS
        // =========================================

        const topAuthors = await Blog.aggregate([

            // Consider published blogs only.
            {
                $match: {
                    status: "published"
                }
            },

            // Group blogs by author.
            {
                $group: {
                    _id: "$author",
                    totalBlogs: {
                        $sum: 1
                    }
                }
            },

            // Sort authors by number of blogs.
            {
                $sort: {
                    totalBlogs: -1
                }
            },

            // Return top 5 authors.
            {
                $limit: 5
            },

            // Get author information.
            {
                $lookup: {
                    from: User.collection.name,
                    localField: "_id",
                    foreignField: "_id",
                    as: "author"
                }
            },

            {
                $unwind: "$author"
            },

            {
                $project: {
                    _id: 0,
                    name: "$author.name",
                    email: "$author.email",
                    totalBlogs: 1
                }
            }

        ]);


        // =========================================
        // 4. MOST POPULAR BLOGS
        // =========================================

        const popularBlogs = await Blog.aggregate([

            // Consider published blogs only.
            {
                $match: {
                    status: "published"
                }
            },

            // Count likes for each blog.
            {
                $addFields: {
                    totalLikes: {
                        $size: {
                            $ifNull: ["$likes", []]
                        }
                    }
                }
            },

            // Sort by highest likes.
            {
                $sort: {
                    totalLikes: -1
                }
            },

            // Return top 5 blogs.
            {
                $limit: 5
            },

            // Get author information.
            {
                $lookup: {
                    from: User.collection.name,
                    localField: "author",
                    foreignField: "_id",
                    as: "author"
                }
            },

            {
                $unwind: {
                    path: "$author",
                    preserveNullAndEmptyArrays: true
                }
            },

            // Select required information.
            {
                $project: {
                    title: 1,
                    totalLikes: 1,
                    authorName: "$author.name"
                }
            }

        ]);


        // =========================================
        // 5. SEND ANALYTICS RESPONSE
        // =========================================

        return res.status(200).json({

            success: true,

            analytics: {

                totalUsers,
                totalBlogs,
                publishedBlogs,
                draftBlogs,
                totalComments,

                monthlyRegistrations,

                topAuthors,

                popularBlogs

            }

        });

    } catch (error) {

        console.error("Admin Analytics Error:", error);

        return res.status(500).json({

            success: false,

            message: "Failed to fetch analytics data"

        });

    }

};
