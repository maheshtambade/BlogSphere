
/*
====================================================
USER MODEL

Purpose:
Defines the structure of User collection in MongoDB.

Features:
1. Store user name, email and password.
2. Store author biography.
3. Store user location.
4. Store profile picture URL.
5. Automatically track created and updated dates.
====================================================
*/

const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(

    {

        // User Full Name
        name: {
            type: String,
            required: [true, "Name is required"],
            trim: true
        },

        // User Email
        email: {
            type: String,
            required: [true, "Email is required"],
            unique: true,
            lowercase: true,
            trim: true
        },

        // User Password
        password: {
            type: String,
            required: [true, "Password is required"]
        },

        // Author Biography
        bio: {
            type: String,
            default: "",
            trim: true,
            maxlength: 300
        },

        // User Location
        location: {
            type: String,
            default: "",
            trim: true
        },

        // User Profile Image
        profileImage: {
            type: String,
            default: ""
        },

        // User Role
       // New registrations will automatically receive the "user" role.
       // Only trusted administrators will be assigned the "admin" role.
       role: {
         type: String,
        enum: ["user", "admin"],
        default: "user"
            },

        // Store blogs saved by this user.
        savedBlogs: [
         {
             type: mongoose.Schema.Types.ObjectId,
                ref: "Blog"
        }
                    ],

                            // Store creators followed by this user.
        following: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: "User"
            }
        ],

        // Store users who follow this creator.
        followers: [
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

module.exports = mongoose.model("User", userSchema);
