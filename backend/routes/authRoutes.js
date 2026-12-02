
/*
====================================================
AUTH ROUTES

Purpose:
Define API routes related to authentication
and user profile management.
====================================================
*/

const express = require("express");
const router = express.Router();

// Authentication controllers
const {
    registerUser,
    loginUser,
    updateProfile
} = require("../controllers/authController");

// Authentication middleware
const protect = require("../middleware/authMiddleware");

// Cloudinary image upload middleware
const upload = require("../middleware/uploadMiddleware");

// Register user
router.post("/register", registerUser);

// Login user
router.post("/login", loginUser);

// Update logged-in user's profile
router.put(
    "/profile",
    protect,
    upload.single("image"),
    updateProfile
);

module.exports = router;
