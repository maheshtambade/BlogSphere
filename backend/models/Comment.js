const mongoose = require("mongoose");

/*
============================================
COMMENT SCHEMA
============================================
*/

// Define the structure of a blog comment
const commentSchema = new mongoose.Schema(
    {
        // Blog to which this comment belongs
        blog: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Blog",
            required: true,
        },

        // User who posted the comment
        author: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },

        // Actual comment text
        text: {
            type: String,
            required: true,
            trim: true,
            maxlength: 1000,
        },
    },
    {
        timestamps: true,
    }
);

// Export Comment model
module.exports = mongoose.model("Comment", commentSchema);