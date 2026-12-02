
/*
====================================================
NOTIFICATION MODEL

Purpose:
Defines the structure of notifications in MongoDB.

Features:
1. Store notification receiver.
2. Store the user who performed the action.
3. Identify notification type.
4. Connect notification to a blog when applicable.
5. Track whether notification has been read.
6. Automatically track creation time.
====================================================
*/

const mongoose = require("mongoose");

const notificationSchema = new mongoose.Schema(

    {
        // User who receives the notification.
        recipient: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        // User who performed the action.
        sender: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        // Type of notification.
        type: {
            type: String,
            enum: ["follow", "like", "comment"],
            required: true
        },

        // Related blog (not required for follow notifications).
        blog: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Blog",
            default: null
        },

        // Notification read status.
        isRead: {
            type: Boolean,
            default: false
        }
    },

    {
        timestamps: true
    }

);

module.exports = mongoose.model("Notification", notificationSchema);
