
/*
================================================
MY BLOGS PAGE

Purpose:
Display blogs created by the logged-in user.

Features:
1. Fetch user's blogs from backend.
2. Display blog information.
3. Navigate to Edit Blog page.
4. Delete blogs.
================================================
*/

import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";

import api from "../services/api";
import { useAuth } from "../context/AuthContext";

function MyBlogs() {

    // Get logged-in user's token
    const { token } = useAuth();

    // Store user's blogs
    const [blogs, setBlogs] = useState([]);

    // Track loading state
    const [loading, setLoading] = useState(true);

    // Fetch user's blogs from backend
    const fetchMyBlogs = async () => {
        try {
            const response = await api.get("/blogs/my-blogs", {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            setBlogs(response.data.blogs);

        } catch (error) {
            toast.error(
                error.response?.data?.message || "Failed to fetch blogs"
            );
        } finally {
            setLoading(false);
        }
    };

    // Run fetchMyBlogs when component loads
    useEffect(() => {
        fetchMyBlogs();
    }, [token]);

    // Delete selected blog
    const handleDelete = async (id) => {

        // Ask user for confirmation
        const confirmDelete = window.confirm(
            "Are you sure you want to delete this blog?"
        );

        if (!confirmDelete) return;

        try {
            await api.delete(`/blogs/${id}`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            // Remove deleted blog from UI
            setBlogs((previousBlogs) =>
                previousBlogs.filter((blog) => blog._id !== id)
            );

            toast.success("Blog deleted successfully");

        } catch (error) {
            toast.error(
                error.response?.data?.message || "Failed to delete blog"
            );
        }
    };

    // Show loading message
    if (loading) {
        return <h3 className="text-center mt-5">Loading blogs...</h3>;
    }

    return (
        <div className="container py-5">

           <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
                 <h2 className="mb-0">My Blogs</h2>

             <div className="d-flex flex-wrap gap-2">
                 <Link to="/draft-blogs" className="btn btn-outline-primary">
                    My Drafts
                 </Link>

                  <Link to="/create-blog" className="btn btn-primary">
                     Create New Blog
                     </Link>
              </div>
            </div>

            {/* Show message when user has no blogs */}
            {blogs.length === 0 ? (

                <div className="text-center mt-5">
                    <h4>You haven't created any blogs yet.</h4>
                    <Link to="/create-blog" className="btn btn-primary mt-3">
                        Create Your First Blog
                    </Link>
                </div>

            ) : (

                <div className="table-responsive">
                    <table className="table table-bordered table-hover align-middle">

                        <thead className="table-dark">
                            <tr>
                                <th>Image</th>
                                <th>Title</th>
                                <th>Category</th>
                                <th>Actions</th>
                            </tr>
                        </thead>

                        <tbody>
                            {blogs.map((blog) => (

                                <tr key={blog._id}>

                                    <td>
                                        {blog.image ? (
                                            <img
                                                src={blog.image}
                                                alt={blog.title}
                                                style={{
                                                    width: "80px",
                                                    height: "60px",
                                                    objectFit: "cover"
                                                }}
                                            />
                                        ) : (
                                            "No Image"
                                        )}
                                    </td>

                                    <td>{blog.title}</td>

                                    <td>{blog.category}</td>

                                    <td>
                                        <Link
                                            to={`/edit-blog/${blog._id}`}
                                            className="btn btn-warning btn-sm me-2"
                                        >
                                            Edit
                                        </Link>

                                        <button
                                            className="btn btn-danger btn-sm"
                                            onClick={() => handleDelete(blog._id)}
                                        >
                                            Delete
                                        </button>
                                    </td>

                                </tr>

                            ))}
                        </tbody>

                    </table>
                </div>

            )}

        </div>
    );
}

export default MyBlogs;
