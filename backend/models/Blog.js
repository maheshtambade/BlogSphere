
/*
=====================================================

File:
Blog.js

Purpose:
Defines Blog Collection Schema.

Need:
Every blog stored in MongoDB must follow
this structure.

Collection:
blogs

Features:
1. Store blog author.
2. Store title, category and content.
3. Store blog image.
4. Store blog likes.
5. Support Draft and Published status.

=====================================================
*/

const mongoose = require("mongoose");

const blogSchema = new mongoose.Schema(
    {
        // User who created the blog.
        author: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        // Blog Title.
        title: {
            type: String,
            required: true,
            trim: true
        },

        // Blog Category.
        category: {
            type: String,
            required: true,
            trim: true
        },

        // Blog Content.
        content: {
            type: String,
            required: true
        },

        // Blog Image URL.
        image: {
            type: String,
            default: ""
        },

        /*
        ============================================
        BLOG STATUS
        ============================================

        draft     = Private blog, visible only to author.
        published = Public blog, visible to everyone.

        Default is published to preserve the behaviour
        of existing blog creation.
        */

        status: {
            type: String,
            enum: ["draft", "published"],
            default: "published"
        },

        /*
        ============================================
        BLOG LIKES
        ============================================

        Stores IDs of users who liked this blog.
        */

        likes: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: "User"
            }
        ]
    },

    {
        timestamps: true
    }
);

module.exports = mongoose.model("Blog", blogSchema);
