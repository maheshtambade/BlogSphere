
/*
================================================
blogRoutes.js

Purpose:
Define API routes for blog operations.

Routes:
1. POST   /create       - Create a blog.
2. GET    /             - Get all blogs.
3. GET    /:id           - Get one blog by ID.
4. PUT    /:id/like      - Like or unlike a blog.
5. DELETE /:id           - Delete a blog.
6. PUT    /:id           - Update a blog.
================================================
*/

// Import Express.
const express = require("express");
const router = express.Router();

// Import authentication middleware.
const protect = require("../middleware/authMiddleware");

const optionalAuth = require("../middleware/optionalAuthMiddleware");

// Import image upload middleware.
const upload = require("../middleware/uploadMiddleware");

// Import blog controllers.
const {
    createBlog,
    getAllBlogs,
    getMyBlogs,
    getMyDrafts,
    publishDraft,
    getBlogById,
    deleteBlog,
    updateBlog,
    toggleBlogLike,
    // Bookmark Controllers
    saveBlog,
    removeSavedBlog,
    getSavedBlogs

} = require("../controllers/blogController");


// ================================================
// CREATE BLOG
// ================================================

// Login required. Image upload is optional.
router.post(
    "/create",
    protect,
    upload.single("image"),
    createBlog
);


// ================================================
// GET MY BLOGS
// ================================================

// Get blogs created by the logged-in user.
router.get("/my-blogs", protect, getMyBlogs);

// Get draft blogs created by the logged-in user.
router.get("/my-drafts", protect, getMyDrafts);

// Publish a saved draft.
router.put("/:id/publish", protect, publishDraft);

/*
================================================
BOOKMARK ROUTES

Purpose:
Handle saving, removing and fetching saved blogs.

Security:
All bookmark routes require authentication.
================================================
*/

// SAVE BLOG
router.post("/save/:id", protect, saveBlog);


// REMOVE SAVED BLOG
router.delete("/save/:id", protect, removeSavedBlog);


// GET ALL SAVED BLOGS
router.get("/saved", protect, getSavedBlogs);


// ================================================
// GET ALL BLOGS
// ================================================

// Public route: Anyone can view blogs.
router.get("/", getAllBlogs);


// ================================================
// LIKE / UNLIKE BLOG
// ================================================

// Login required to like or unlike a blog.
router.put("/:id/like", protect, toggleBlogLike);


// ================================================
// GET SINGLE BLOG
// ================================================

router.get("/:id", optionalAuth, getBlogById);


/*
================================================
DELETE BLOG ROUTE

Purpose:
Delete a blog using its ID.

Security:
Only logged-in users can access this route.
================================================
*/

router.delete("/:id", protect, deleteBlog);


/*
================================================
UPDATE BLOG ROUTE

Purpose:
Update an existing blog.

Security:
Only logged-in users can access this route.

Image:
Allows an optional new image upload.
================================================
*/

router.put("/:id", protect, upload.single("image"), updateBlog);


// Export router.
module.exports = router;
