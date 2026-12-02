const User = require("../models/User");
const bcrypt = require("bcryptjs");
const generateToken =
    require("../utils/generateToken");


/*
====================================================
REGISTER USER
====================================================
*/

exports.registerUser = async (req, res) => {

    try {

        const { name, email, password } = req.body;

        // Check whether user already exists

        const existingUser =
            await User.findOne({ email });

        if (existingUser) {

            return res.status(400).json({

                success: false,
                message: "Email already registered"

            });

        }

        // Hash Password

        const salt =
            await bcrypt.genSalt(10);

        const hashedPassword =
            await bcrypt.hash(password, salt);

        // Create New User

        const user = await User.create({

            name,
            email,
            password: hashedPassword

        });

        res.status(201).json({

            success: true,

            message:
                "Registration Successful"

        });

    }

    catch (error) {

        res.status(500).json({

            success: false,
            message: error.message

        });

    }

};


/*
====================================================
LOGIN USER
====================================================
*/

exports.loginUser = async (req, res) => {

    try {

        const { email, password } = req.body;

        // Find user

        const user =
            await User.findOne({ email });

        if (!user) {

            return res.status(400).json({

                success: false,
                message: "Invalid Email"

            });

        }

        // Compare password

        const isMatch =
            await bcrypt.compare(

                password,
                user.password

            );

        if (!isMatch) {

            return res.status(400).json({

                success: false,
                message: "Invalid Password"

            });

        }

        // Generate Token

        const token =
    generateToken(user._id, user.role);

        res.status(200).json({

            success: true,

            message: "Login Successful",

            token,

            user: {
            id: user._id,
            name: user.name,
            email: user.email,
            bio: user.bio,
            location: user.location,
             profileImage: user.profileImage,
             role: user.role
             }

        });

    }

    catch (error) {

        res.status(500).json({

            success: false,
            message: error.message

        });

    }

};


/*
====================================================
UPDATE USER PROFILE

Purpose:
Allow logged-in users to update their profile.

Features:
1. Update name.
2. Update biography.
3. Update location.
4. Update profile picture.

Security:
Users can update only their own profile.
====================================================
*/

exports.updateProfile = async (req, res) => {

    try {

        // Find logged-in user using JWT middleware
        const user = await User.findById(req.user.id);

        // Check whether user exists
        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        // Get profile information from request
        const { name, bio, location } = req.body;

        // Validate name
        if (!name || !name.trim()) {
            return res.status(400).json({
                success: false,
                message: "Name is required"
            });
        }

        // Update user information
        user.name = name.trim();

        user.bio = bio || "";

        user.location = location || "";

        // Update profile picture only when a new image is uploaded
        if (req.file) {
            user.profileImage = req.file.path;
        }

        // Save updated user information
        await user.save();

        // Send updated user details
        res.status(200).json({

            success: true,

            message: "Profile Updated Successfully",

            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                bio: user.bio,
                location: user.location,
                profileImage: user.profileImage
            }

        });

    } catch (error) {

        console.error("Update Profile Error:", error);

        res.status(500).json({
            success: false,
            message: "Server Error"
        });

    }

};
