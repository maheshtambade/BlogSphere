/*
====================================================
USER ROUTES

Purpose:
Connect user-related URLs to their controller functions.
All routes require a valid login.
====================================================
*/

const express = require("express");
const router = express.Router();

const {
    followUser,
    unfollowUser,
    getFollowingFeed
} = require("../controllers/userController");

const protect = require("../middleware/authMiddleware");

// Keep the feed route before routes containing :id.
router.get("/following-feed", protect, getFollowingFeed);

router.put("/follow/:id", protect, followUser);
router.put("/unfollow/:id", protect, unfollowUser);

module.exports = router;