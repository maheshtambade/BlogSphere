
/*
====================================================
ADMIN USERS PAGE

Purpose:
Display and manage registered BlogSphere users.

Features:
1. Fetch all registered users.
2. Display user information and role.
3. Show registration date.
4. Search by name, email or joining date.
5. Delete normal user accounts.
6. Prevent deletion of admin accounts.
====================================================
*/

import { useEffect, useState } from "react";
import api from "../../services/api";

const AdminUsers = () => {

    // Store registered users.
    const [users, setUsers] = useState([]);

    // Search users by name, email or joining date.
    const [search, setSearch] = useState("");

    // Loading state.
    const [loading, setLoading] = useState(true);

    // Error message.
    const [error, setError] = useState("");

    // Track which user is currently being deleted.
    const [deletingId, setDeletingId] = useState(null);

    // Fetch all users from backend.
    useEffect(() => {

        const fetchUsers = async () => {

            try {

                const response = await api.get("/admin/users");

                setUsers(response.data.users);

            } catch (error) {

                console.error("Fetch Users Error:", error);

                setError(
                    error.response?.data?.message ||
                    "Failed to load users"
                );

            } finally {

                setLoading(false);

            }

        };

        fetchUsers();

    }, []);

    // ================================================
    // DELETE USER
    // ================================================

    const handleDeleteUser = async (userId, userName) => {

        // Ask admin for confirmation.
        const confirmDelete = window.confirm(
            `Are you sure you want to permanently delete ${userName}'s account? This action cannot be undone.`
        );

        if (!confirmDelete) {
            return;
        }

        try {

            setDeletingId(userId);

            // Send delete request to backend.
            const response = await api.delete(
                `/admin/users/${userId}`
            );

            // Remove deleted user from the table immediately.
            setUsers((previousUsers) =>
                previousUsers.filter(
                    (user) => user._id !== userId
                )
            );

            alert(
                response.data.message ||
                "User deleted successfully."
            );

        } catch (error) {

            console.error("Delete User Error:", error);

            alert(
                error.response?.data?.message ||
                "Failed to delete user."
            );

        } finally {

            setDeletingId(null);

        }

    };

    // ================================================
    // SEARCH AND FILTER USERS
    // ================================================

    const filteredUsers = users.filter((user) => {

        const searchValue = search.trim().toLowerCase();

        // Match user name.
        const matchesName =
            user.name?.toLowerCase().includes(searchValue);

        // Match user email.
        const matchesEmail =
            user.email?.toLowerCase().includes(searchValue);

        // Format user registration date.
        const userDate = new Date(user.createdAt);

        const formattedDate =
            userDate.getFullYear() + "-" +
            String(userDate.getMonth() + 1).padStart(2, "0") + "-" +
            String(userDate.getDate()).padStart(2, "0");

        // Match joining date.
        const matchesDate =
            formattedDate.includes(searchValue);

        return (
            matchesName ||
            matchesEmail ||
            matchesDate
        );

    });

    // Loading UI.
    if (loading) {

        return (
            <div className="text-center py-5">

                <div className="spinner-border text-primary"></div>

                <p className="mt-2">Loading users...</p>

            </div>
        );

    }

    // Error UI.
    if (error) {

        return (
            <div className="alert alert-danger">
                {error}
            </div>
        );

    }

    return (

        <div className="admin-users">

            {/* Page Heading */}
            <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">

                <div>

                    <h4 className="fw-bold">Manage Users</h4>

                    <p className="text-muted mb-0">
                        View and manage registered BlogSphere users.
                    </p>

                </div>

                <span className="badge bg-primary fs-6">
                    Total Users: {users.length}
                </span>

                <input
                    type="text"
                    className="form-control"
                    style={{ maxWidth: "350px" }}
                    placeholder="Search by name, email or joining date..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />

            </div>

            {/* Users Table */}
            <div className="card border-0 shadow-sm">

                <div className="card-body">

                    <div className="table-responsive">

                        <table className="table align-middle">

                            <thead>

                                <tr>
                                    <th>#</th>
                                    <th>Name</th>
                                    <th>Email</th>
                                    <th>Role</th>
                                    <th>Joined Date</th>
                                    <th>Action</th>
                                </tr>

                            </thead>

                            <tbody>

                                {filteredUsers.length > 0 ? (

                                    filteredUsers.map((user, index) => (

                                        <tr key={user._id}>

                                            <td>{index + 1}</td>

                                            <td className="fw-semibold">
                                                {user.name}
                                            </td>

                                            <td>{user.email}</td>

                                            <td>
                                                <span className={`badge ${
                                                    user.role === "admin"
                                                        ? "bg-danger"
                                                        : "bg-success"
                                                }`}>
                                                    {user.role || "user"}
                                                </span>
                                            </td>

                                            <td>
                                                {new Date(
                                                    user.createdAt
                                                ).toLocaleDateString()}
                                            </td>

                                            <td>

                                                {user.role === "admin" ? (

                                                    <span className="text-muted small">
                                                        Protected
                                                    </span>

                                                ) : (

                                                    <button
                                                        className="btn btn-sm btn-outline-danger"
                                                        disabled={deletingId === user._id}
                                                        onClick={() =>
                                                            handleDeleteUser(
                                                                user._id,
                                                                user.name
                                                            )
                                                        }
                                                    >

                                                        {deletingId === user._id ? (
                                                            <>
                                                                <span className="spinner-border spinner-border-sm me-1"></span>
                                                                Deleting...
                                                            </>
                                                        ) : (
                                                            <>
                                                                <i className="bi bi-trash me-1"></i>
                                                                Delete
                                                            </>
                                                        )}

                                                    </button>

                                                )}

                                            </td>

                                        </tr>

                                    ))

                                ) : (

                                    <tr>

                                        <td colSpan="6" className="text-center py-4">

                                            {search
                                                ? "No matching users found."
                                                : "No users found."}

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

export default AdminUsers;
