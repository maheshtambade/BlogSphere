
/*
====================================================
ADMIN BLOGS PAGE

Purpose:
Display and manage all blogs on BlogSphere.

Features:
1. Fetch all blogs from backend.
2. Display blog title, author, category and status.
3. Show loading and error messages.
4. Search and filter will be added next.
====================================================
*/
import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import api from "../../services/api";

const AdminBlogs = () => {

    // Store all blogs.
    const [blogs, setBlogs] = useState([]);

    // Loading state.
    const [loading, setLoading] = useState(true);

    // Error state.
    const [error, setError] = useState("");
    // Search input state.
    const [search, setSearch] = useState("");
    // Store selected blog status.
    const [statusFilter, setStatusFilter] = useState("all");

    // Fetch all blogs from backend.
    useEffect(() => {

        const fetchBlogs = async () => {

            try {

                const response = await api.get("/admin/blogs");

                setBlogs(response.data.blogs);

            } catch (error) {

                console.error("Admin Blogs Error:", error);

                setError(
                    error.response?.data?.message ||
                    "Failed to load blogs."
                );

            } finally {

                setLoading(false);

            }

        };

        fetchBlogs();

    }, []);

    // Filter blogs by search text and publication status.
    const filteredBlogs = blogs.filter((blog) => {

    const searchValue = search.trim().toLowerCase();

    // Search by title, author name, email or category.
    const matchesSearch =
        blog.title?.toLowerCase().includes(searchValue) ||
        blog.author?.name?.toLowerCase().includes(searchValue) ||
        blog.author?.email?.toLowerCase().includes(searchValue) ||
        blog.category?.toLowerCase().includes(searchValue);

    // Filter by publication status.
    const matchesStatus =
        statusFilter === "all" ||
        blog.status === statusFilter;

    return matchesSearch && matchesStatus;

    });


// Delete a blog from the platform.
const handleDeleteBlog = async (blogId) => {

    // Ask for confirmation before deleting.
    const confirmDelete = window.confirm(
        "Are you sure you want to delete this blog?"
    );

    if (!confirmDelete) {
        return;
    }

    try {

        // Send DELETE request to backend.
        const response = await api.delete(
            `/admin/blogs/${blogId}`
        );

        // Remove deleted blog from frontend state.
        setBlogs((previousBlogs) =>
            previousBlogs.filter((blog) => blog._id !== blogId)
        );

        alert(response.data.message);

    } catch (error) {

        console.error("Delete Blog Error:", error);

        alert(
            error.response?.data?.message ||
            "Failed to delete blog."
        );

    }

};


    // Show loading message.
    if (loading) {
        return <p className="text-center mt-4">Loading blogs...</p>;
    }

    // Show error message.
    if (error) {
        return <div className="alert alert-danger">{error}</div>;
    }

    return (

        <div className="admin-dashboard">

            {/* Page Heading */}
            <div className="d-flex justify-content-between align-items-center mb-4">

                <div>
                    <h4 className="fw-bold">Manage Blogs</h4>
                    <p className="text-muted mb-0">
                        View and manage all platform blogs.
                    </p>
                </div>

                <span className="badge bg-primary fs-6">
                    Total Blogs: {blogs.length}
                </span>

            </div>


       {/* Search and Status Filter */}
    <div className="d-flex flex-wrap gap-3 mb-3">

    <input
        type="text"
        className="form-control"
        style={{ maxWidth: "350px" }}
        placeholder="Search by title, author or category..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
    />

    <select
        className="form-select"
        style={{ maxWidth: "180px" }}
        value={statusFilter}
        onChange={(e) => setStatusFilter(e.target.value)}
    >
        <option value="all">All Blogs</option>
        <option value="published">Published</option>
        <option value="draft">Drafts</option>
    </select>

    </div>

            {/* Blogs Table */}
            <div className="card border-0 shadow-sm">

                <div className="card-body">

                    <div className="table-responsive">

                        <table className="table align-middle">

                            <thead>
                                <tr>
                                    <th>#</th>
                                    <th>Blog Title</th>
                                    <th>Author</th>
                                    <th>Category</th>
                                    <th>Status</th>
                                    <th>Created Date</th>
                                    <th>Action</th>
                                </tr>
                            </thead>

                            <tbody>

                               {filteredBlogs.length > 0 ? (
                               filteredBlogs.map((blog, index) => (

                                        <tr key={blog._id}>

                                            <td>{index + 1}</td>

                                            <td className="fw-semibold">
                                                {blog.title}
                                            </td>

                                            <td>
                                                {blog.author?.name || "Unknown"}
                                            </td>

                                            <td>{blog.category}</td>

                                            <td>
                                                <span className={`badge ${
                                                    blog.status === "published"
                                                        ? "bg-success"
                                                        : "bg-warning text-dark"
                                                }`}>
                                                    {blog.status || "Unknown"}
                                                </span>
                                            </td>

                                            <td>
                                                {new Date(
                                                    blog.createdAt
                                                ).toLocaleDateString()}
                                            </td>

                                            
<td>
    <div className="d-flex gap-2">

        {/* View Blog */}
        <Link
            to={`/blog/${blog._id}`}
            className="btn btn-sm btn-outline-primary"
        >
            <i className="bi bi-eye"></i> View
        </Link>

        {/* Delete Blog */}
        <button
            className="btn btn-sm btn-outline-danger"
            onClick={() => handleDeleteBlog(blog._id)}
        >
            <i className="bi bi-trash"></i> Delete
        </button>

    </div>
</td>


                                        </tr>

                                    ))

                                ) : (

                                    <tr>
                                        <td colSpan="7" className="text-center py-4">
                                           {search ? "No matching blogs found." : "No blogs found."}
                                        </td>
                                    </tr>

                                )}

                            </tbody>

                        </table>

                    </div>

                </div>

            </div>

        </div>

    );

};

export default AdminBlogs;
