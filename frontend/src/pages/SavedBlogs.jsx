
/*
================================================
SAVED BLOGS PAGE

Purpose:
Display all blogs bookmarked by the logged-in user.

Features:
1. Fetch saved blogs from backend.
2. Display saved blog information.
3. Remove blogs from saved list.
4. Navigate to blog details.
5. Handle loading and empty states.
================================================
*/

import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";

import api from "../services/api";
import { useAuth } from "../context/AuthContext";

function SavedBlogs() {

    // Get logged-in user's authentication token.
    const { token } = useAuth();

    // Store saved blogs.
    const [savedBlogs, setSavedBlogs] = useState([]);

    // Track loading state.
    const [loading, setLoading] = useState(true);

    // Fetch saved blogs from backend.
    const fetchSavedBlogs = async () => {

        try {

            const response = await api.get("/blogs/saved", {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            // Store fetched saved blogs.
            setSavedBlogs(response.data.savedBlogs);

        } catch (error) {

            toast.error(
                error.response?.data?.message ||
                "Failed to fetch saved blogs"
            );

        } finally {

            setLoading(false);

        }
    };

    // Fetch blogs when component loads.
    useEffect(() => {

        fetchSavedBlogs();

    }, [token]);

    // Remove selected blog from saved list.
    const handleRemoveSavedBlog = async (id) => {

        // Ask user for confirmation.
        const confirmRemove = window.confirm(
            "Are you sure you want to remove this saved blog?"
        );

        if (!confirmRemove) return;

        try {

            // Call backend remove bookmark API.
            await api.delete(`/blogs/save/${id}`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            // Remove blog from frontend state.
            setSavedBlogs((previousBlogs) =>
                previousBlogs.filter(
                    (blog) => blog._id !== id
                )
            );

            toast.success("Blog removed from saved blogs");

        } catch (error) {

            toast.error(
                error.response?.data?.message ||
                "Failed to remove saved blog"
            );

        }
    };

    // Display loading message.
    if (loading) {

        return (
            <h3 className="text-center mt-5">
                Loading saved blogs...
            </h3>
        );

    }

    return (

        <div className="container py-5">

            {/* Page heading */}
            <div className="mb-4">

                <h2 className="fw-bold">
                    My Saved Blogs
                </h2>

                <p className="text-muted">
                    All your bookmarked blogs in one place.
                </p>

            </div>

            {/* Empty saved blogs message */}
            {savedBlogs.length === 0 ? (

                <div className="text-center mt-5">

                    <h4>
                        You haven't saved any blogs yet.
                    </h4>

                    <p className="text-muted">
                        Explore blogs and save your favourites.
                    </p>

                    <Link
                        to="/"
                        className="btn btn-primary mt-2"
                    >
                        Explore Blogs
                    </Link>

                </div>

            ) : (

                /* Display saved blog cards */
                <div className="row g-4">

                    {savedBlogs.map((blog) => (

                        <div
                            className="col-sm-6 col-lg-4"
                            key={blog._id}
                        >

                            <div className="card h-100 shadow-sm">

                                {/* Blog image */}
                                {blog.image ? (

                                    <img
                                        src={blog.image}
                                        className="card-img-top"
                                        alt={blog.title}
                                        style={{
                                            height: "200px",
                                            objectFit: "cover"
                                        }}
                                    />

                                ) : (

                                    <div
                                        className="bg-light d-flex align-items-center justify-content-center"
                                        style={{ height: "200px" }}
                                    >
                                        <span className="text-muted">
                                            No Image Available
                                        </span>
                                    </div>

                                )}

                                {/* Blog information */}
                                <div className="card-body d-flex flex-column">

                                    <span className="badge bg-primary align-self-start mb-2">
                                        {blog.category}
                                    </span>

                                    <h5 className="card-title">
                                        {blog.title}
                                    </h5>

                                    <p className="text-muted small">
                                        By {blog.author?.name || "Unknown Author"}
                                    </p>

                                    <p className="card-text">
                                        {blog.content?.length > 120
                                            ? blog.content.substring(0, 120) + "..."
                                            : blog.content}
                                    </p>

                                    {/* Card actions */}
                                    <div className="mt-auto d-flex gap-2">

                                        <Link
                                            to={`/blog/${blog._id}`}
                                            className="btn btn-primary btn-sm"
                                        >
                                            Read More
                                        </Link>

                                        <button
                                            className="btn btn-outline-danger btn-sm"
                                            onClick={() =>
                                                handleRemoveSavedBlog(blog._id)
                                            }
                                        >
                                            Remove
                                        </button>

                                    </div>

                                </div>

                            </div>

                        </div>

                    ))}

                </div>

            )}

        </div>

    );

}

export default SavedBlogs;
