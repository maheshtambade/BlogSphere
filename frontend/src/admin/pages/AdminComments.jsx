
/*
====================================================
ADMIN COMMENTS PAGE

Purpose:
Display all comments from the BlogSphere platform.

Features:
1. Fetch all comments.
2. Display comment text.
3. Display comment author.
4. Display related blog title.
5. Display comment date.
====================================================
*/

import { useEffect, useState } from "react";
import api from "../../services/api";

const AdminComments = () => {

    // Store all comments.
    const [comments, setComments] = useState([]);

    // Loading state.
    const [loading, setLoading] = useState(true);

    // Error state.
    const [error, setError] = useState("");
    // Search input state.
    const [search, setSearch] = useState("");

    // Fetch comments from backend.
    useEffect(() => {

        const fetchComments = async () => {

            try {

                const response = await api.get("/admin/comments");

                setComments(response.data.comments);

            } catch (error) {

                console.error("Admin Comments Error:", error);

                setError(
                    error.response?.data?.message ||
                    "Failed to load comments."
                );

            } finally {

                setLoading(false);

            }

        };

        fetchComments();

    }, []);

    // Filter comments by text, author or blog title.
const filteredComments = comments.filter((comment) => {

    const searchValue = search.trim().toLowerCase();

    return (
        comment.text?.toLowerCase().includes(searchValue) ||
        comment.author?.name?.toLowerCase().includes(searchValue) ||
        comment.author?.email?.toLowerCase().includes(searchValue) ||
        comment.blog?.title?.toLowerCase().includes(searchValue)
    );

});


// Delete a comment from the platform.
const handleDeleteComment = async (commentId) => {

    // Ask for confirmation before deleting.
    const confirmDelete = window.confirm(
        "Are you sure you want to delete this comment?"
    );

    if (!confirmDelete) {
        return;
    }

    try {

        // Send DELETE request to backend.
        const response = await api.delete(
            `/admin/comments/${commentId}`
        );

        // Remove deleted comment from frontend state.
        setComments((previousComments) =>
            previousComments.filter(
                (comment) => comment._id !== commentId
            )
        );

        alert(response.data.message);

    } catch (error) {

        console.error("Delete Comment Error:", error);

        alert(
            error.response?.data?.message ||
            "Failed to delete comment."
        );

    }

};


    // Loading message.
    if (loading) {
        return <p className="text-center mt-4">Loading comments...</p>;
    }

    // Error message.
    if (error) {
        return <div className="alert alert-danger">{error}</div>;
    }

    return (

        <div className="admin-dashboard">

            {/* Page Heading */}
            <div className="d-flex justify-content-between align-items-center mb-4">

                <div>
                    <h4 className="fw-bold">Manage Comments</h4>
                    <p className="text-muted mb-0">
                        Monitor and manage platform comments.
                    </p>
                </div>

                <span className="badge bg-primary fs-6">
                    Total Comments: {comments.length}
                </span>

            </div>

            {/* Search Comments */}
<div className="mb-3">

    <input
        type="text"
        className="form-control"
        style={{ maxWidth: "350px" }}
        placeholder="Search comments, authors or blogs..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
    />

</div>

            {/* Comments Table */}
            <div className="card border-0 shadow-sm">

                <div className="card-body">

                    <div className="table-responsive">

                        <table className="table align-middle">

                            <thead>
                                <tr>
                                    <th>#</th>
                                    <th>Comment</th>
                                    <th>Author</th>
                                    <th>Blog</th>
                                    <th>Created Date</th>
                                    <th>Action</th>
                                </tr>
                            </thead>

                            <tbody>

                                {filteredComments.length > 0 ? (
                                filteredComments.map((comment, index) => (

                                        <tr key={comment._id}>

                                            <td>{index + 1}</td>

                                            <td style={{ minWidth: "250px" }}>
                                                {comment.text}
                                            </td>

                                            <td>
                                                {comment.author?.name || "Unknown"}
                                            </td>

                                            <td>
                                                {comment.blog?.title || "Blog unavailable"}
                                            </td>

                                            <td>
                                                {new Date(
                                                    comment.createdAt
                                                ).toLocaleDateString()}
                                            </td>

                                            <td>
    <button
        className="btn btn-sm btn-outline-danger"
        onClick={() => handleDeleteComment(comment._id)}
    >
        <i className="bi bi-trash"></i> Delete
    </button>
</td>

                                        </tr>

                                    ))

                                ) : (

                                    <tr>
                                        <td colSpan="6" className="text-center py-4">
                                         {search ? "No matching comments found." : "No comments found."}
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

export default AdminComments;
