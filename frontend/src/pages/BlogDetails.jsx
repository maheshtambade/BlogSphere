
/*
================================================
BlogDetails.jsx

Purpose:
Display the complete details of a selected blog.

Features:
1. Fetch blog using its MongoDB ID.
2. Display Cloudinary cover image.
3. Display blog title and category.
4. Display author's name.
5. Display complete blog content.
6. Display publishing date.
7. Handle loading and error states.
================================================
*/

// Import authentication context
import  useAuth  from "../hooks/useAuth";

// Import React hooks.
import { useEffect, useState } from "react";

// Import navigation hooks and components.
import { Link, useParams } from "react-router-dom";

// Import Axios API service.
import api from "../services/api";

// Import Blog Details page styling.
import "./BlogDetails.css";


function BlogDetails() {

    // Get blog ID from the URL.
    const { id } = useParams();

    // ================================================
// AUTHENTICATION
// ================================================

// Get logged-in user and authentication token.
const { user, token } = useAuth();

    // Store selected blog information.
    const [blog, setBlog] = useState(null);

    // Store blogs related to the current blog.
   const [relatedBlogs, setRelatedBlogs] = useState([]);

    // Track loading status.
    const [loading, setLoading] = useState(true);

    // Store error message.
    const [error, setError] = useState("");

    // Track whether the blog link has been copied.
    const [linkCopied, setLinkCopied] = useState(false);

    // ================================================
// FOLLOW CREATOR STATES
// ================================================

// Check whether the logged-in user follows this creator.
const [isFollowing, setIsFollowing] = useState(false);

// Track follow/unfollow API request.
const [followLoading, setFollowLoading] = useState(false);

// Store creator follower count.
const [followersCount, setFollowersCount] = useState(0);

    // ================================================
// BLOG LIKE STATES
// ================================================

// Store the total number of likes.
const [likesCount, setLikesCount] = useState(0);

// Track whether the logged-in user liked this blog.
const [isLiked, setIsLiked] = useState(false);

// Prevent multiple clicks while the API request is running.
const [likeLoading, setLikeLoading] = useState(false);

     // ================================================
// COMMENT STATES
// ================================================

// Store all comments for the current blog.
const [comments, setComments] = useState([]);

// Store new comment text.
const [commentText, setCommentText] = useState("");

// Track comment loading status.
const [commentsLoading, setCommentsLoading] = useState(true);

// Store comment-related errors.
const [commentError, setCommentError] = useState("");

// Store the ID of the comment currently being edited.
const [editingCommentId, setEditingCommentId] = useState(null);

// Store edited comment text.
const [editCommentText, setEditCommentText] = useState("");


    // ================================================
// CALCULATE BLOG READING TIME
// ================================================

// Count the total words in the blog content.
const wordCount = blog?.content
    ? blog.content.trim().split(/\s+/).length
    : 0;

// Estimate reading time using 200 words per minute.
const readingTime = Math.max(1, Math.ceil(wordCount / 200));

// ================================================
// COPY BLOG LINK
// ================================================

const handleCopyLink = async () => {

    try {

        // Get the current blog URL.
        const blogUrl = window.location.href;

        // Copy the URL to the clipboard.
        await navigator.clipboard.writeText(blogUrl);

        // Update button status.
        setLinkCopied(true);

        // Reset button status after 2 seconds.
        setTimeout(() => {
            setLinkCopied(false);
        }, 2000);

    } catch (error) {

        console.error("Copy Link Error:", error);
        alert("Unable to copy the blog link.");

    }

};


// ================================================
// SHARE BLOG ON WHATSAPP
// ================================================

const handleWhatsAppShare = () => {

    // Prepare blog title and URL.
    const message = `${blog.title} - ${window.location.href}`;

    // Encode the message for a URL.
    const whatsappUrl =
        `https://wa.me/?text=${encodeURIComponent(message)}`;

    // Open WhatsApp sharing.
    window.open(whatsappUrl, "_blank", "noopener,noreferrer");

};

// ================================================
// SHARE BLOG ON FACEBOOK
// ================================================

const handleFacebookShare = () => {

    // Get the current blog URL.
    const blogUrl = window.location.href;

    // Create Facebook sharing URL.
    const facebookUrl =
        `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(blogUrl)}`;

    // Open Facebook sharing window.
    window.open(
        facebookUrl,
        "_blank",
        "width=600,height=500,noopener,noreferrer"
    );

};

    // ================================================
    // FETCH SINGLE BLOG
    // ================================================

    useEffect(() => {

        const fetchBlog = async () => {

            try {

                // Call backend API using blog ID.
                const response = await api.get(`/blogs/${id}`);

                // Store blog information.
setBlog(response.data.blog);
// Get creator information.
const creator = response.data.blog.author;

// Update follower count.
setFollowersCount(creator?.followers?.length || 0);

// Check whether the logged-in user follows this creator.
const userIsFollowing = creator?.followers?.some(
    followerId => String(followerId) === String(user?.id)
);

setIsFollowing(userIsFollowing || false);

// Get the existing likes from the blog.
const blogLikes = response.data.blog.likes || [];

// Update the total likes count.
setLikesCount(blogLikes.length);

// Check whether the logged-in user has liked this blog.
const userHasLiked = blogLikes.some(
    likedUserId => String(likedUserId) === String(user?.id)
);

// Update the Like button status.
setIsLiked(userHasLiked);

            } catch (error) {

                console.error("Fetch Blog Error:", error);

                setError(
                    error.response?.data?.message ||
                    "Unable to load blog details."
                );

            } finally {

                setLoading(false);

            }

        };

        fetchBlog();

    }, [id, user?.id]);

    // ================================================
// FETCH RELATED BLOGS
// ================================================

useEffect(() => {

    const fetchRelatedBlogs = async () => {

        // Wait until the current blog is available.
        if (!blog) return;

        try {

            // Fetch all blogs from the backend.
            const response = await api.get("/blogs");

            // Find blogs from the same category.
            const related = response.data.blogs
                .filter(item =>
                    item._id !== blog._id &&
                    item.category === blog.category
                )
                .slice(0, 3);

            // Store related blogs.
            setRelatedBlogs(related);

        } catch (error) {

            console.error("Fetch Related Blogs Error:", error);

        }

    };

    fetchRelatedBlogs();

}, [blog]);

// ================================================
// FETCH BLOG COMMENTS
// ================================================

useEffect(() => {

    const fetchComments = async () => {

        try {

            setCommentsLoading(true);
            setCommentError("");

            // Fetch comments for the current blog.
            const response = await api.get(`/comments/${id}`);

            // Store fetched comments.
            setComments(response.data.comments || []);

        } catch (error) {

            console.error("Fetch Comments Error:", error);

            setCommentError("Unable to load comments.");

        } finally {

            setCommentsLoading(false);

        }

    };

    fetchComments();

}, [id]);

// ================================================
// ADD NEW COMMENT
// ================================================

const handleAddComment = async (e) => {

    // Prevent page refresh when submitting the form.
    e.preventDefault();

    // Check whether the user is logged in.
    if (!token) {
        setCommentError("Please login to add a comment.");
        return;
    }

    // Prevent empty comments.
    if (!commentText.trim()) {
        setCommentError("Please write something before submitting.");
        return;
    }

    try {

        setCommentError("");

        // Send new comment to backend.
        const response = await api.post(
            `/comments/${id}`,
            {
                text: commentText,
            },
            {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            }
        );

        // Add the new comment to the existing comments.
        setComments(prevComments => [
            response.data.comment,
            ...prevComments,
        ]);

        // Clear the input field.
        setCommentText("");

    } catch (error) {

        console.error("Add Comment Error:", error);

        setCommentError(
            error.response?.data?.message ||
            "Unable to add comment."
        );

    }

};

// ================================================
// UPDATE COMMENT
// ================================================

const handleUpdateComment = async (commentId) => {

    if (!editCommentText.trim()) {
        setCommentError("Comment cannot be empty.");
        return;
    }

    try {

        setCommentError("");

        const response = await api.put(
            `/comments/${commentId}`,
            {
                text: editCommentText,
            },
            {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            }
        );

        // Update the comment in the existing list.
        setComments(prevComments =>
            prevComments.map(comment =>
                comment._id === commentId
                    ? response.data.comment
                    : comment
            )
        );

        // Exit edit mode.
        setEditingCommentId(null);
        setEditCommentText("");

    } catch (error) {

        console.error("Update Comment Error:", error);

        setCommentError(
            error.response?.data?.message ||
            "Unable to update comment."
        );

    }

};

// ================================================
// DELETE COMMENT
// ================================================

const handleDeleteComment = async (commentId) => {

    // Ask user for confirmation.
    const confirmDelete = window.confirm(
        "Are you sure you want to delete this comment?"
    );

    if (!confirmDelete) return;

    try {

        setCommentError("");

        await api.delete(
            `/comments/${commentId}`,
            {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            }
        );

        // Remove deleted comment from the screen.
        setComments(prevComments =>
            prevComments.filter(
                comment => comment._id !== commentId
            )
        );

    } catch (error) {

        console.error("Delete Comment Error:", error);

        setCommentError(
            error.response?.data?.message ||
            "Unable to delete comment."
        );

    }

};


/*
================================================
LIKE / UNLIKE BLOG

Purpose:
Allow logged-in users to like or unlike a blog.

API:
PUT /api/blogs/:id/like
================================================
*/

const handleToggleLike = async () => {

    // Check whether the user is logged in.
    if (!token) {
        alert("Please login to like this blog.");
        return;
    }

    // Prevent multiple requests at the same time.
    if (likeLoading) return;

    try {

        // Start loading.
        setLikeLoading(true);

        // Send Like/Unlike request to backend.
        const response = await api.put(
            `/blogs/${id}/like`,
            {},
            {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        );

        // Update like count from backend response.
        setLikesCount(response.data.likesCount);

        // Update whether the current user liked the blog.
        setIsLiked(response.data.isLiked);

    } catch (error) {

        console.error("Toggle Like Error:", error);

        alert(
            error.response?.data?.message ||
            "Unable to update like. Please try again."
        );

    } finally {

        // Stop loading.
        setLikeLoading(false);

    }

};



    // ================================================
    // LOADING STATE
    // ================================================

    if (loading) {

        return (
            <div className="container text-center py-5">

                <div
                    className="spinner-border text-primary"
                    role="status"
                >
                    <span className="visually-hidden">
                        Loading...
                    </span>
                </div>

                <p className="mt-2">
                    Loading blog details...
                </p>

            </div>
        );

    }


    // ================================================
    // ERROR STATE
    // ================================================

    if (error || !blog) {

        return (
            <div className="container py-5">

                <div className="alert alert-danger">
                    {error || "Blog not found"}
                </div>

                <Link
                    to="/"
                    className="btn btn-primary"
                >
                    Back to Home
                </Link>

            </div>
        );

    }
      
    // Follow or unfollow the blog creator.
const handleToggleFollow = async () => {
    if (!token) {
        alert("Please login to follow creators.");
        return;
    }

    const creatorId = blog?.author?._id;

    // Do not follow yourself or send duplicate requests.
    if (!creatorId || String(creatorId) === String(user?.id) || followLoading) {
        return;
    }

    const nextFollowing = !isFollowing;

    try {
        setFollowLoading(true);

        const endpoint = nextFollowing
            ? `/users/follow/${creatorId}`
            : `/users/unfollow/${creatorId}`;

        await api.put(
            endpoint,
            {},
            {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        );

        // Update the button and follower count after a successful request.
        setIsFollowing(nextFollowing);
        setFollowersCount(currentCount =>
            Math.max(0, currentCount + (nextFollowing ? 1 : -1))
        );
    } catch (error) {
        console.error("Follow Creator Error:", error);
        alert(error.response?.data?.message || "Unable to update follow status.");
    } finally {
        setFollowLoading(false);
    }
};

    // ================================================
    // BLOG DETAILS UI
    // ================================================

    return (

        <div className="container py-5">

            <div className="row justify-content-center">

                <div className="col-lg-9">

                    <div className="card shadow border-0">

                        {/* Blog Cover Image */}
                        {blog.image && (

                            <img
                                src={blog.image}
                                className="card-img-top"
                                alt={blog.title}
                                style={{
                                    maxHeight: "450px",
                                    objectFit: "cover"
                                }}
                            />

                        )}


                        <div className="card-body p-4 p-md-5">

                            {/* Blog Category */}
                            <span className="badge bg-primary mb-3">
                                {blog.category}
                            </span>


                            {/* Blog Title */}
                            <h1 className="mb-3">
                                {blog.title}
                            </h1>


                            {/* Author and Publishing Date */}
                           {/* Author Information */}
                        <div className="d-flex align-items-center gap-3 mb-4">

                          {/* Author Profile Picture */}
                         {blog.author?.profileImage ? (

                     <img
                      src={blog.author.profileImage}
                      alt={blog.author.name}
                      style={{
                         width: "55px",
                            height: "55px",
                           borderRadius: "50%",
                        objectFit: "cover"
                       }}
                />

                  ) : (

        // Display initials if profile picture is unavailable.
        <div
            className="d-flex align-items-center justify-content-center bg-primary text-white rounded-circle"
            style={{
                width: "55px",
                height: "55px",
                fontSize: "20px",
                fontWeight: "bold"
            }}
        >
            {(blog.author?.name || "U").charAt(0).toUpperCase()}
        </div>

    )}

    {/* Author Name and Blog Information */}
    <div className="text-muted">

        <p className="mb-1">
            <strong>By {blog.author?.name || "Unknown Author"}</strong>
        </p>

        <p className="mb-0">
            {blog.createdAt
                ? new Date(blog.createdAt).toLocaleDateString()
                : "Date unavailable"}
            {" • "}
            {readingTime} min read
        </p>

    </div>

        {/* Follow Creator Button and Follower Count */}
    <div className="ms-auto text-end">
        {token && String(blog.author?._id) !== String(user?.id) && (
            <button
                type="button"
                className={`btn btn-sm ${
                    isFollowing ? "btn-outline-secondary" : "btn-primary"
                }`}
                onClick={handleToggleFollow}
                disabled={followLoading}
            >
                {followLoading
                    ? "Please wait..."
                    : isFollowing
                    ? "Following"
                    : "Follow Creator"}
            </button>
        )}

        <p className="text-muted small mb-0 mt-1">
            {followersCount} {followersCount === 1 ? "Follower" : "Followers"}
        </p>
    </div>

</div>


                            <hr />


                            {/* Complete Blog Content */}
                            <div
                                className="blog-details-content mt-4"
                            >
                                {blog.content}
                            </div>

                            
{/* ================================================
    BLOG LIKE BUTTON
================================================ */}

<div className="d-flex align-items-center gap-3 mt-4 mb-4">

    <button
        className={`btn ${
            isLiked
                ? "btn-danger"
                : "btn-outline-danger"
        }`}
        onClick={handleToggleLike}
        disabled={likeLoading}
    >
        {likeLoading ? (
            "Please wait..."
        ) : isLiked ? (
            <>❤️ Liked</>
        ) : (
            <>🤍 Like</>
        )}
    </button>

    <span className="text-muted fw-semibold">
        {likesCount} {likesCount === 1 ? "Like" : "Likes"}
    </span>

</div>


                            {/* ================================================
    BLOG COMMENTS SECTION
================================================ */}

<section className="mt-5">

    <hr />

    <h3 className="fw-bold mb-4">
        Comments ({comments.length})
    </h3>

    {/* Add Comment Form */}
    {token ? (

        <form onSubmit={handleAddComment} className="mb-4">

            <div className="mb-3">

                <textarea
                    className="form-control"
                    rows="3"
                    placeholder="Write your comment..."
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    maxLength={1000}
                />

                <small className="text-muted">
                    {commentText.length}/1000 characters
                </small>

            </div>

            <button
                type="submit"
                className="btn btn-primary"
                disabled={!commentText.trim()}
            >
                Post Comment
            </button>

        </form>

    ) : (

        <div className="alert alert-info">
            Please <Link to="/login">login</Link> to write a comment.
        </div>

    )}

    {/* Comment Error */}
    {commentError && (
        <div className="alert alert-danger">
            {commentError}
        </div>
    )}

    {/* Loading Comments */}
    {commentsLoading ? (

        <p className="text-muted">
            Loading comments...
        </p>

    ) : comments.length === 0 ? (

        <p className="text-muted">
            No comments yet. Be the first to comment!
        </p>

    ) : (

        <div className="d-flex flex-column gap-3">

            {comments.map(comment => (

                <div
                    className="card border-0 shadow-sm"
                    key={comment._id}
                >

                    <div className="card-body">

                        <div className="d-flex align-items-center gap-2 mb-2">

                            {comment.author?.profileImage ? (

                                <img
                                    src={comment.author.profileImage}
                                    alt={comment.author.name}
                                    style={{
                                        width: "38px",
                                        height: "38px",
                                        borderRadius: "50%",
                                        objectFit: "cover"
                                    }}
                                />

                            ) : (

                                <div
                                    className="bg-primary text-white rounded-circle d-flex align-items-center justify-content-center"
                                    style={{
                                        width: "38px",
                                        height: "38px",
                                        fontWeight: "bold"
                                    }}
                                >
                                    {(comment.author?.name || "U")
                                        .charAt(0)
                                        .toUpperCase()}
                                </div>

                            )}

                            <div>

                                <strong>
                                    {comment.author?.name || "Unknown User"}
                                </strong>

                                <div className="text-muted small">
                                    {new Date(comment.createdAt).toLocaleDateString()}
                                </div>

                            </div>

                        </div>

                        {/* Comment Text and Edit Form */}

{editingCommentId === comment._id ? (

    // Show textarea when editing a comment.
    <div>

        <textarea
            className="form-control mb-2"
            rows="3"
            value={editCommentText}
            onChange={(e) => setEditCommentText(e.target.value)}
            maxLength={1000}
        />

        <button
            className="btn btn-primary btn-sm me-2"
            onClick={() => handleUpdateComment(comment._id)}
            disabled={!editCommentText.trim()}
        >
            Save Changes
        </button>

        <button
            className="btn btn-secondary btn-sm"
            onClick={() => {
                setEditingCommentId(null);
                setEditCommentText("");
                setCommentError("");
            }}
        >
            Cancel
        </button>

    </div>

) : (

    // Display normal comment text.
    <p className="mb-0">
        {comment.text}
    </p>

)}

{/* Edit and Delete Buttons */}

{user && comment.author?._id === user.id && (

    <div className="d-flex gap-2 mt-3">

        <button
            className="btn btn-outline-primary btn-sm"
            onClick={() => {
                setEditingCommentId(comment._id);
                setEditCommentText(comment.text);
                setCommentError("");
            }}
        >
            <i className="bi bi-pencil me-1"></i>
            Edit
        </button>

        <button
            className="btn btn-outline-danger btn-sm"
            onClick={() => handleDeleteComment(comment._id)}
        >
            <i className="bi bi-trash me-1"></i>
            Delete
        </button>

    </div>

)}

                    </div>

                </div>

            ))}

        </div>

    )}

</section>


                            {/* Back Button */}
                            <hr className="my-4" />

                            <Link
                                to="/"
                                className="btn btn-outline-primary"
                            >
                                Back to Home
                            </Link>

                            {/* SHARE BLOG BUTTONS */}
                         <div className="d-flex flex-wrap gap-2 mt-3">

                             {/* Copy Blog Link */}
                             <button
                               className="btn btn-primary"
                               onClick={handleCopyLink}
                             >
                            {linkCopied ? "✓ Link Copied!" : "🔗 Copy Blog Link"}
                             </button>

                             {/* Share on WhatsApp */}
                                 <button
                              className="btn btn-success"
                                 onClick={handleWhatsAppShare}
                                 >
                            <i className="bi bi-whatsapp me-2"></i>
                           Share on WhatsApp
                            </button>

                            {/* Share on Facebook */}
                            <button
                                 className="btn btn-primary"
                                 onClick={handleFacebookShare}
                            >
                              <i className="bi bi-facebook me-2"></i>
                                 Share on Facebook
                                </button>

                        </div>


                            {/* RELATED BLOGS SECTION */}
{relatedBlogs.length > 0 && (

    <section className="mt-5">

        <hr className="mb-4" />

        <h3 className="fw-bold mb-4">
            You May Also Like
        </h3>

        <div className="row g-4">

            {relatedBlogs.map(relatedBlog => (

                <div
                    className="col-md-6 col-lg-4"
                    key={relatedBlog._id}
                >

                    <div className="card h-100 border-0 shadow-sm">

                        {/* Related Blog Image */}
                        {relatedBlog.image ? (

                            <img
                                src={relatedBlog.image}
                                alt={relatedBlog.title}
                                className="card-img-top"
                                style={{
                                    height: "160px",
                                    objectFit: "cover"
                                }}
                            />

                        ) : (

                            <div className="related-blog-placeholder">
                                <span>📝</span>
                            </div>

                        )}

                        <div className="card-body">

                            <span className="badge bg-primary mb-2">
                                {relatedBlog.category}
                            </span>

                            <h5 className="card-title">
                                {relatedBlog.title}
                            </h5>

                            <p className="text-muted small">
                                {relatedBlog.content?.slice(0, 90)}...
                            </p>

                            <Link
                                to={`/blog/${relatedBlog._id}`}
                                className="btn btn-outline-primary btn-sm"
                            >
                                Read More
                            </Link>

                        </div>

                    </div>

                </div>

            ))}

        </div>

    </section>

)}

                        </div>

                    </div>

                </div>

            </div>

        </div>

    );

}


// Export BlogDetails component.
export default BlogDetails;
