
/*
================================================
DRAFT BLOGS PAGE

Purpose:
Display draft blogs created by the logged-in user.

Features:
1. Fetch user's drafts from backend.
2. Display draft information.
3. Navigate to Edit Blog page.
4. Publish a draft.
5. Delete a draft.
================================================
*/

import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";

import api from "../services/api";
import { useAuth } from "../context/AuthContext";

function DraftBlogs() {

    // Get logged-in user's token
    const { token } = useAuth();

    // Store user's draft blogs
    const [drafts, setDrafts] = useState([]);

    // Track loading state
    const [loading, setLoading] = useState(true);

    // Fetch user's drafts from backend
    const fetchDrafts = async () => {
        try {
            const response = await api.get("/blogs/my-drafts", {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            setDrafts(response.data.drafts);

        } catch (error) {
            toast.error(
                error.response?.data?.message || "Failed to fetch drafts"
            );
        } finally {
            setLoading(false);
        }
    };

    // Run fetchDrafts when component loads
    useEffect(() => {
        fetchDrafts();
    }, [token]);

    // Publish selected draft
    const handlePublish = async (id) => {

        const confirmPublish = window.confirm(
            "Are you sure you want to publish this blog?"
        );

        if (!confirmPublish) return;

        try {
            await api.put(
                `/blogs/${id}/publish`,
                {},
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            // Remove published blog from Drafts UI
            setDrafts((previousDrafts) =>
                previousDrafts.filter((draft) => draft._id !== id)
            );

            toast.success("Blog published successfully!");

        } catch (error) {
            toast.error(
                error.response?.data?.message || "Failed to publish blog"
            );
        }
    };

    // Delete selected draft
    const handleDelete = async (id) => {

        const confirmDelete = window.confirm(
            "Are you sure you want to delete this draft?"
        );

        if (!confirmDelete) return;

        try {
            await api.delete(`/blogs/${id}`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            // Remove deleted draft from UI
            setDrafts((previousDrafts) =>
                previousDrafts.filter((draft) => draft._id !== id)
            );

            toast.success("Draft deleted successfully");

        } catch (error) {
            toast.error(
                error.response?.data?.message || "Failed to delete draft"
            );
        }
    };

    // Show loading message
    if (loading) {
        return (
            <h3 className="text-center mt-5">
                Loading drafts...
            </h3>
        );
    }

    return (
        <div className="container py-5">

            <div className="d-flex justify-content-between align-items-center mb-4">

                <h2>My Drafts</h2>

                <Link to="/create-blog" className="btn btn-primary">
                    Create New Blog
                </Link>

            </div>

            {/* Show message when user has no drafts */}
            {drafts.length === 0 ? (

                <div className="text-center mt-5">

                    <h4>You don't have any saved drafts.</h4>

                    <Link
                        to="/create-blog"
                        className="btn btn-primary mt-3"
                    >
                        Create a Blog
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

                            {drafts.map((draft) => (

                                <tr key={draft._id}>

                                    <td>
                                        {draft.image ? (
                                            <img
                                                src={draft.image}
                                                alt={draft.title}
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

                                    <td>{draft.title}</td>

                                    <td>{draft.category}</td>

                                    <td>

                                        <Link
                                            to={`/edit-blog/${draft._id}`}
                                            className="btn btn-warning btn-sm me-2 mb-1"
                                        >
                                            Edit
                                        </Link>

                                        <button
                                            className="btn btn-success btn-sm me-2 mb-1"
                                            onClick={() => handlePublish(draft._id)}
                                        >
                                            Publish
                                        </button>

                                        <button
                                            className="btn btn-danger btn-sm mb-1"
                                            onClick={() => handleDelete(draft._id)}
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

export default DraftBlogs;
