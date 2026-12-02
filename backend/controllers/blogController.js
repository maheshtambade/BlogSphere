
/*
================================================
blogController.js

Purpose:
Handle all blog-related operations.

Features:
1. Create a new blog.
2. Save Cloudinary image URL in MongoDB.
3. Get all blogs for the Home page.
4. Get a single blog by ID.
5. Include author information in blog responses.
================================================
*/

// Import Blog model.
const Blog = require("../models/Blog");

// Import User model for bookmark functionality.
const User = require("../models/User");

const Notification = require("../models/Notification");


// ================================================
// CREATE BLOG
// ================================================


const createBlog = async (req, res) => {
    try {
        // Get blog information from request body.
        const { title, category, content, status } = req.body;

        // Validate required fields.
        if (!title || !category || !content) {
            return res.status(400).json({
                success: false,
                message: "Title, category and content are required"
            });
        }

        // Validate blog status.
        const blogStatus = status || "published";

        if (!["draft", "published"].includes(blogStatus)) {
            return res.status(400).json({
                success: false,
                message: "Invalid blog status"
            });
        }

        // Get uploaded image URL from Cloudinary.
        const image = req.file ? req.file.path : "";

        // Create new blog document.
        const blog = new Blog({
            author: req.user.id,
            title,
            category,
            content,
            image,
            status: blogStatus
        });

        // Save blog in MongoDB.
        await blog.save();

        // Send success response.
        res.status(201).json({
            success: true,
            message: blogStatus === "draft"
                ? "Blog Saved as Draft Successfully"
                : "Blog Published Successfully",
            blog
        });

    } catch (error) {
        console.error("Create Blog Error:", error);

        res.status(500).json({
            success: false,
            message: "Server Error"
        });
    }
};



// ================================================
// GET ALL BLOGS
// ================================================


const getAllBlogs = async (req, res) => {
    try {

        // Fetch only published blogs, newest first.
        // Draft blogs must remain private.
        const blogs = await Blog.find({
            status: "published"
        })
            .populate("author", "name")
            .sort({ createdAt: -1 });

        // Send published blogs.
        res.status(200).json({
            success: true,
            count: blogs.length,
            blogs
        });

    } catch (error) {

        console.error("Get All Blogs Error:", error);

        res.status(500).json({
            success: false,
            message: "Server Error"
        });

    }
};


/*
================================================
GET MY BLOGS

Purpose:
Fetch only blogs created by the logged-in user.

Authentication:
Required. Uses the user ID from JWT middleware.
================================================
*/


const getMyBlogs = async (req, res) => {
    try {

        // Find only published blogs created by the logged-in user.
        const blogs = await Blog.find({
            author: req.user.id,
            status: "published"
        })
            .populate("author", "name")
            .sort({ createdAt: -1 });

        // Send user's published blogs.
        res.status(200).json({
            success: true,
            count: blogs.length,
            blogs
        });

    } catch (error) {

        console.error("Get My Blogs Error:", error);

        res.status(500).json({
            success: false,
            message: "Server Error"
        });

    }
};



/*
================================================
GET MY DRAFTS

Purpose:
Fetch draft blogs created by the logged-in user.

Features:
1. Fetch only the current user's drafts.
2. Keep drafts private.
3. Display newest drafts first.
================================================
*/

const getMyDrafts = async (req, res) => {
    try {

        // Find only draft blogs created by the logged-in user.
        const drafts = await Blog.find({
            author: req.user.id,
            status: "draft"
        })
            .populate("author", "name")
            .sort({ updatedAt: -1 });

        // Send user's draft blogs.
        res.status(200).json({
            success: true,
            count: drafts.length,
            drafts
        });

    } catch (error) {

        console.error("Get My Drafts Error:", error);

        res.status(500).json({
            success: false,
            message: "Server Error"
        });

    }
};



/*
================================================
PUBLISH DRAFT

Purpose:
Publish a previously saved draft blog.

Features:
1. Find draft using blog ID.
2. Verify blog ownership.
3. Change draft status to published.
4. Save changes in MongoDB.
================================================
*/

const publishDraft = async (req, res) => {
    try {

        // Find blog using its ID.
        const blog = await Blog.findById(req.params.id);

        // Check whether blog exists.
        if (!blog) {
            return res.status(404).json({
                success: false,
                message: "Blog not found"
            });
        }

        // Check whether logged-in user owns this blog.
        if (blog.author.toString() !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to publish this blog"
            });
        }

        // Check whether blog is already published.
        if (blog.status !== "draft") {
            return res.status(400).json({
                success: false,
                message: "This blog is already published"
            });
        }

        // Change draft status to published.
        blog.status = "published";

        // Save updated blog.
        await blog.save();

        // Send success response.
        res.status(200).json({
            success: true,
            message: "Blog Published Successfully",
            blog
        });

    } catch (error) {

        console.error("Publish Draft Error:", error);

        res.status(500).json({
            success: false,
            message: "Server Error"
        });

    }
};


/*
================================================
DELETE BLOG

Purpose:
Delete a blog created by the logged-in user.

Security:
A user can delete only their own blogs.
================================================
*/

const deleteBlog = async (req, res) => {
    try {

        // Find the blog using its MongoDB ID.
        const blog = await Blog.findById(req.params.id);

        // Check whether the blog exists.
        if (!blog) {
            return res.status(404).json({
                success: false,
                message: "Blog Not Found"
            });
        }

        // Check whether the logged-in user owns this blog.
        if (blog.author.toString() !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to delete this blog"
            });
        }

        // Delete the blog from MongoDB.
        await Blog.findByIdAndDelete(req.params.id);

        res.status(200).json({
            success: true,
            message: "Blog Deleted Successfully"
        });

    } catch (error) {

        console.error("Delete Blog Error:", error);

        if (error.name === "CastError") {
            return res.status(400).json({
                success: false,
                message: "Invalid Blog ID"
            });
        }

        res.status(500).json({
            success: false,
            message: "Server Error"
        });

    }
};



// ================================================
// GET SINGLE BLOG BY ID
// ================================================


const getBlogById = async (req, res) => {
    try {

        // Find blog using the ID from URL.
       const blog = await Blog.findById(req.params.id)
    .populate("author", "name profileImage followers");
    
        // Check whether blog exists.
        if (!blog) {
            return res.status(404).json({
                success: false,
                message: "Blog Not Found"
            });
        }

        // Check whether blog is a private draft.
        if (blog.status === "draft") {

            // Allow access only to the blog owner.
            if (
                !req.user ||
                blog.author._id.toString() !== req.user.id
            ) {
                return res.status(403).json({
                    success: false,
                    message: "You are not authorized to view this draft"
                });
            }

        }

        // Send blog details.
        res.status(200).json({
            success: true,
            blog
        });

    } catch (error) {

        console.error("Get Blog By ID Error:", error);

        // Handle invalid MongoDB ID.
        if (error.name === "CastError") {
            return res.status(400).json({
                success: false,
                message: "Invalid Blog ID"
            });
        }

        res.status(500).json({
            success: false,
            message: "Server Error"
        });

    }
};



/*
================================================
UPDATE BLOG

Purpose:
Update an existing blog.

Security:
Only the blog owner can update their blog.
================================================
*/
const updateBlog = async (req, res) => {
    try {
        // Find blog using its ID
        const blog = await Blog.findById(req.params.id);

        // Check whether blog exists
        if (!blog) {
            return res.status(404).json({
                success: false,
                message: "Blog Not Found"
            });
        }

        // Check blog ownership
        if (blog.author.toString() !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to update this blog"
            });
        }

        // Validate required fields
        const { title, category, content } = req.body;

        if (!title || !category || !content) {
            return res.status(400).json({
                success: false,
                message: "Please provide title, category and content"
            });
        }

        // Update blog details
        blog.title = title;
        blog.category = category;
        blog.content = content;

        // Update status only when explicitly provided
            if (req.body.status) {

                if (!["draft", "published"].includes(req.body.status)) {
                    return res.status(400).json({
                    success: false,
                       message: "Invalid blog status"
              });
           }

                 blog.status = req.body.status;
        }

        // Update image only if a new image is uploaded
        if (req.file) {
            blog.image = req.file.path;
        }

        // Save updated blog
        await blog.save();

        res.status(200).json({
            success: true,
            message: "Blog Updated Successfully",
            blog
        });

    } catch (error) {
        console.error("Update Blog Error:", error);

        if (error.name === "CastError") {
            return res.status(400).json({
                success: false,
                message: "Invalid Blog ID"
            });
        }

        res.status(500).json({
            success: false,
            message: "Server Error"
        });
    }
};

/*
================================================
LIKE / UNLIKE BLOG

Purpose:
Allow logged-in users to like or unlike a blog.

Rules:
1. A user can like a blog only once.
2. Clicking again removes their like.
3. Only authenticated users can use this feature.
================================================
*/


const toggleBlogLike = async (req, res) => {
    try {

        // Get blog ID from URL.
        const { id } = req.params;

        // Get logged-in user's ID.
        const userId = req.user.id;

        // Find the blog.
        const blog = await Blog.findById(id);

        // Check whether blog exists.
        if (!blog) {
            return res.status(404).json({
                success: false,
                message: "Blog Not Found"
            });
        }

        // Check whether user has already liked this blog.
        const alreadyLiked = blog.likes.some(
            likedUserId => likedUserId.toString() === userId
        );

        if (alreadyLiked) {

            // Remove user's like.
            blog.likes.pull(userId);

        } else {

            // Add user's like.
            blog.likes.push(userId);

        }

        // Save updated blog.
        await blog.save();

        // Create notification only when a new like is added.
        // Do not notify the user when they like their own blog.
        if (
            !alreadyLiked &&
            blog.author.toString() !== userId
        ) {
            await Notification.create({
                recipient: blog.author,
                sender: userId,
                type: "like",
                blog: blog._id
            });
        }

        // Return updated like information.
        res.status(200).json({
            success: true,
            message: alreadyLiked
                ? "Blog Unliked Successfully"
                : "Blog Liked Successfully",
            likesCount: blog.likes.length,
            isLiked: !alreadyLiked
        });

    } catch (error) {

        console.error("Toggle Blog Like Error:", error);

        if (error.name === "CastError") {
            return res.status(400).json({
                success: false,
                message: "Invalid Blog ID"
            });
        }

        res.status(500).json({
            success: false,
            message: "Server Error"
        });

    }
};


/*
================================================
SAVE BLOG

Purpose:
Allow logged-in users to bookmark a blog.

Rules:
1. User must be authenticated.
2. Blog must exist.
3. A blog can be bookmarked only once.
================================================
*/

const saveBlog = async (req, res) => {
    try {

        // Get blog ID from URL.
        const { id } = req.params;

        // Get logged-in user's ID.
        const userId = req.user.id;

        // Check whether blog exists.
        const blog = await Blog.findById(id);

        if (!blog) {
            return res.status(404).json({
                success: false,
                message: "Blog Not Found"
            });
        }

        // Find logged-in user.
        const user = await User.findById(userId);

        // Check whether blog is already bookmarked.
        const alreadySaved = user.savedBlogs.some(
            blogId => blogId.toString() === id
        );

        if (alreadySaved) {
            return res.status(400).json({
                success: false,
                message: "Blog Already Saved"
            });
        }

        // Add blog ID to user's savedBlogs array.
        user.savedBlogs.push(id);

        // Save updated user document.
        await user.save();

        res.status(200).json({
            success: true,
            message: "Blog Saved Successfully"
        });

    } catch (error) {

        console.error("Save Blog Error:", error);

        if (error.name === "CastError") {
            return res.status(400).json({
                success: false,
                message: "Invalid Blog ID"
            });
        }

        res.status(500).json({
            success: false,
            message: "Server Error"
        });

    }
};

/*
================================================
REMOVE SAVED BLOG

Purpose:
Allow logged-in users to remove a bookmarked blog.

Rules:
1. User must be authenticated.
2. Blog must be saved by the user.
3. Remove only the selected blog ID.
================================================
*/

const removeSavedBlog = async (req, res) => {
    try {

        // Get blog ID from URL.
        const { id } = req.params;

        // Get logged-in user's ID.
        const userId = req.user.id;

        // Find logged-in user.
        const user = await User.findById(userId);

        // Check whether user exists.
        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User Not Found"
            });
        }

        // Check whether blog is saved.
        const alreadySaved = user.savedBlogs.some(
            blogId => blogId.toString() === id
        );

        if (!alreadySaved) {
            return res.status(404).json({
                success: false,
                message: "Saved Blog Not Found"
            });
        }

        // Remove blog ID from savedBlogs array.
        user.savedBlogs.pull(id);

        // Save updated user document.
        await user.save();

        res.status(200).json({
            success: true,
            message: "Blog Removed From Saved Blogs Successfully"
        });

    } catch (error) {

        console.error("Remove Saved Blog Error:", error);

        if (error.name === "CastError") {
            return res.status(400).json({
                success: false,
                message: "Invalid Blog ID"
            });
        }

        res.status(500).json({
            success: false,
            message: "Server Error"
        });

    }
};

/*
================================================
GET SAVED BLOGS

Purpose:
Fetch all blogs bookmarked by the logged-in user.

Features:
1. Fetch user's saved blog IDs.
2. Populate complete blog information.
3. Include author name and profile image.
4. Display newest saved blogs first.
================================================
*/

const getSavedBlogs = async (req, res) => {
    try {

        // Find logged-in user.
        const user = await User.findById(req.user.id)
            .populate({
                path: "savedBlogs",
                populate: {
                    path: "author",
                    select: "name profileImage"
                }
            });

        // Check whether user exists.
        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User Not Found"
            });
        }

        // Get all saved blogs.
        const savedBlogs = user.savedBlogs.filter(
            blog => blog !== null
        );

        // Sort saved blogs by newest first.
        savedBlogs.sort(
            (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
        );

        // Send saved blogs.
        res.status(200).json({
            success: true,
            count: savedBlogs.length,
            savedBlogs
        });

    } catch (error) {

        console.error("Get Saved Blogs Error:", error);

        res.status(500).json({
            success: false,
            message: "Server Error"
        });

    }
};
// ================================================
// EXPORT ALL CONTROLLERS
// ================================================

// ================================================
// EXPORT ALL CONTROLLERS
// ================================================

module.exports = {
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
};
