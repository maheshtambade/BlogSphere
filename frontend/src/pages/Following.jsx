/*
================================================
FOLLOWING FEED PAGE

Purpose:
Display published blogs from creators the user follows.

Features:
1. Fetch the following feed from the backend.
2. Show blog image, title, category, creator, and preview.
3. Open a blog's details page.
4. Show loading, error, and empty states.
================================================
*/

import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import api from "../services/api";
import useAuth from "../hooks/useAuth";

function Following() {
    const { token } = useAuth();

    // Store blogs from followed creators.
    const [blogs, setBlogs] = useState([]);

    // Track the loading state while fetching blogs.
    const [loading, setLoading] = useState(true);

    // Store any API error message.
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchFollowingFeed = async () => {
            try {
                setLoading(true);
                setError("");

                const response = await api.get("/users/following-feed", {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                });

                setBlogs(response.data.blogs || []);
            } catch (error) {
                console.error("Following Feed Error:", error);

                setError(
                    error.response?.data?.message ||
                    "Unable to load your following feed."
                );
            } finally {
                setLoading(false);
            }
        };

        if (token) {
            fetchFollowingFeed();
        } else {
            setLoading(false);
            setError("Please log in to view your following feed.");
        }
    }, [token]);

    // Show a loading message while blogs are being fetched.
    if (loading) {
        return (
            <div className="container py-5 text-center">
                <div className="spinner-border text-primary" role="status">
                    <span className="visually-hidden">Loading...</span>
                </div>
                <p className="text-muted mt-3">Loading your following feed...</p>
            </div>
        );
    }

    // Show an error message if the API request fails.
    if (error) {
        return (
            <div className="container py-5">
                <div className="alert alert-danger">{error}</div>
            </div>
        );
    }

    return (
        <div className="container py-5">
            <div className="mb-4">
                <h1 className="fw-bold">Following Feed</h1>
                <p className="text-muted mb-0">
                    Latest published blogs from creators you follow.
                </p>
            </div>

            {/* Show a message when no followed creators have published blogs. */}
            {blogs.length === 0 ? (
                <div className="text-center py-5">
                    <h4>No blogs in your feed yet</h4>
                    <p className="text-muted">
                        Follow creators to see their published blogs here.
                    </p>
                    <Link to="/" className="btn btn-primary">
                        Explore Blogs
                    </Link>
                </div>
            ) : (
                <div className="row g-4">
                    {blogs.map((blog) => (
                        <div className="col-sm-6 col-lg-4" key={blog._id}>
                            <div className="card h-100 shadow-sm border-0">
                                {blog.image ? (
                                    <img
                                        src={blog.image}
                                        className="card-img-top"
                                        alt={blog.title}
                                        style={{
                                            height: "220px",
                                            objectFit: "cover"
                                        }}
                                    />
                                ) : (
                                    <div
                                        className="bg-light d-flex align-items-center justify-content-center"
                                        style={{ height: "220px" }}
                                    >
                                        <span className="text-muted">
                                            No image available
                                        </span>
                                    </div>
                                )}

                                <div className="card-body d-flex flex-column">
                                    <span className="badge bg-primary align-self-start mb-2">
                                        {blog.category}
                                    </span>

                                    <h5 className="card-title">
                                        {blog.title}
                                    </h5>

                                    <p className="text-muted small mb-2">
                                        By {blog.author?.name || "Unknown Creator"}
                                    </p>

                                    <p className="card-text text-muted">
                                        {(blog.content || "").slice(0, 140)}
                                        {(blog.content || "").length > 140
                                            ? "..."
                                            : ""}
                                    </p>

                                    <Link
                                        to={`/blog/${blog._id}`}
                                        className="btn btn-outline-primary mt-auto align-self-start"
                                    >
                                        Read More
                                    </Link>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

export default Following;