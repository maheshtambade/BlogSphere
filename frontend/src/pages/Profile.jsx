
/*
================================================
AUTHOR PROFILE DASHBOARD

Purpose:
Display and manage the logged-in author's profile.

Features:
1. Dynamic user profile information.
2. Total published blogs.
3. Recent blog activity.
4. Overview and Account Details tabs.
5. Edit name, bio and location.
6. Upload and preview profile picture.
7. Save profile changes to MongoDB.
================================================
*/

import "./Profile.css";

import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";

import api from "../services/api";
import { useAuth } from "../context/AuthContext";

function Profile() {

    // Get authentication information and updateUser function
    const { user, token, updateUser } = useAuth();

    // Store user's blogs
    const [blogs, setBlogs] = useState([]);

    // Track blog loading
    const [loading, setLoading] = useState(true);

    // Manage active profile tab
    const [activeTab, setActiveTab] = useState("overview");

    // Store profile form information
    const [formData, setFormData] = useState({
        name: user?.name || "",
        bio: user?.bio || "",
        location: user?.location || ""
    });

    // Store selected profile image
    const [image, setImage] = useState(null);

    // Store image preview
    const [preview, setPreview] = useState(
        user?.profileImage || ""
    );

    // Track profile update loading
    const [saving, setSaving] = useState(false);

    /*
    ============================================
    FETCH USER'S BLOGS
    ============================================
    */

    useEffect(() => {

        const fetchMyBlogs = async () => {

            try {

                const response = await api.get("/blogs/my-blogs", {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                });

                setBlogs(response.data.blogs || []);

            } catch (error) {

                console.error("Profile Blog Fetch Error:", error);

            } finally {

                setLoading(false);

            }
        };

        if (token) {
            fetchMyBlogs();
        }

    }, [token]);

    /*
    ============================================
    SYNC FORM WITH USER INFORMATION
    ============================================
    */

    useEffect(() => {

        if (user) {

            setFormData({
                name: user.name || "",
                bio: user.bio || "",
                location: user.location || ""
            });

            setPreview(user.profileImage || "");

        }

    }, [user]);

    /*
    ============================================
    HANDLE FORM INPUT CHANGES
    ============================================
    */

    const handleChange = (event) => {

        const { name, value } = event.target;

        setFormData((previousData) => ({
            ...previousData,
            [name]: value
        }));

    };

    /*
    ============================================
    HANDLE PROFILE IMAGE SELECTION
    ============================================
    */

    const handleImageChange = (event) => {

        const selectedFile = event.target.files[0];

        if (!selectedFile) return;

        // Allow only JPG, PNG and WEBP images
        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp"
        ];

        if (!allowedTypes.includes(selectedFile.type)) {

            toast.error("Only JPG, PNG and WEBP images are allowed.");

            event.target.value = "";
            return;

        }

        // Maximum image size: 5 MB
        if (selectedFile.size > 5 * 1024 * 1024) {

            toast.error("Image size must be less than 5 MB.");

            event.target.value = "";
            return;

        }

        setImage(selectedFile);

        // Create temporary preview
        setPreview(URL.createObjectURL(selectedFile));

    };

    /*
    ============================================
    UPDATE PROFILE API
    ============================================
    */

    const handleProfileUpdate = async (event) => {

        event.preventDefault();

        if (!formData.name.trim()) {

            toast.error("Name is required.");
            return;

        }

        try {

            setSaving(true);

            // FormData is required for image uploads
            const data = new FormData();

            data.append("name", formData.name.trim());
            data.append("bio", formData.bio);
            data.append("location", formData.location);

            // Add image only when a new image is selected
            if (image) {
                data.append("image", image);
            }

            // Send profile update request to backend
            const response = await api.put(
                "/auth/profile",
                data,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            // Update global authentication state
            updateUser(response.data.user);

            // Clear selected image
            setImage(null);

            // Show success message
            toast.success("Profile updated successfully!");

        } catch (error) {

            console.error("Profile Update Error:", error);

            toast.error(
                error.response?.data?.message ||
                "Unable to update profile."
            );

        } finally {

            setSaving(false);

        }

    };

    /*
    ============================================
    GENERATE PROFILE INITIALS
    ============================================
    */

    const initials = user?.name
        ? user.name
            .split(" ")
            .map((word) => word[0])
            .join("")
            .slice(0, 2)
            .toUpperCase()
        : "U";

    /*
    ============================================
    FORMAT BLOG DATE
    ============================================
    */

    const formatDate = (date) => {

        return new Date(date).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric"
        });

    };

    // Handle missing user information
    if (!user) {

        return (
            <div className="container py-5 text-center">
                <h4>Profile information not available.</h4>
            </div>
        );

    }

    return (

        <div className="container py-5 profile-dashboard">

            {/* PROFILE HEADER */}

            <div className="card shadow-sm border-0 mb-4">

                <div className="card-body p-4">

                    <div className="d-flex flex-column flex-md-row align-items-center gap-4">

                        {/* Profile Picture */}

                        <div className="profile-avatar">

                            {user.profileImage ? (

                                <img
                                    src={user.profileImage}
                                    alt="Profile"
                                    className="profile-avatar-image"
                                />

                            ) : (

                                initials

                            )}

                        </div>

                        {/* User Information */}

                        <div className="text-center text-md-start flex-grow-1">

                            <h2 className="mb-1">
                                {user.name}
                            </h2>

                            <p className="text-muted mb-2">
                                {user.email}
                            </p>

                            <span className="badge bg-success">
                                Author Account
                            </span>

                            {user.bio && (
                                <p className="text-muted mt-2 mb-0">
                                    {user.bio}
                                </p>
                            )}

                            {user.location && (
                                <small className="text-muted">
                                    <i className="bi bi-geo-alt me-1"></i>
                                    {user.location}
                                </small>
                            )}

                        </div>

                        {/* Quick Actions */}

                        <div className="d-flex gap-2 flex-wrap">

                            <Link
                                to="/create-blog"
                                className="btn btn-primary"
                            >
                                <i className="bi bi-plus-circle me-1"></i>
                                Create Blog
                            </Link>

                            <Link
                                to="/my-blogs"
                                className="btn btn-outline-primary"
                            >
                                My Blogs
                            </Link>

                        </div>

                    </div>

                </div>

            </div>

            {/* DASHBOARD STATISTICS */}

            <div className="row g-3 mb-4">

                <div className="col-md-4">

                    <div className="card shadow-sm border-0 h-100">

                        <div className="card-body">

                            <div className="text-muted">
                                Published Blogs
                            </div>

                            <h2 className="mt-2 mb-0">
                                {loading ? "..." : blogs.length}
                            </h2>

                            <small className="text-success">
                                Your total published posts
                            </small>

                        </div>

                    </div>

                </div>

                <div className="col-md-4">

                    <div className="card shadow-sm border-0 h-100">

                        <div className="card-body">

                            <div className="text-muted">
                                Latest Blog
                            </div>

                            <h5 className="mt-3 mb-0">
                                {loading
                                    ? "Loading..."
                                    : blogs.length > 0
                                        ? blogs[0].title
                                        : "No blogs yet"}
                            </h5>

                            <small className="text-muted">
                                Most recent published post
                            </small>

                        </div>

                    </div>

                </div>

                <div className="col-md-4">

                    <div className="card shadow-sm border-0 h-100">

                        <div className="card-body">

                            <div className="text-muted">
                                Account Status
                            </div>

                            <h5 className="mt-3 mb-0 text-success">
                                Active
                            </h5>

                            <small className="text-muted">
                                Your account is ready
                            </small>

                        </div>

                    </div>

                </div>

            </div>

            {/* PROFILE TABS */}

            <div className="card shadow-sm border-0">

                <div className="card-header bg-white p-3">

                    <button
                        className={`btn me-2 ${
                            activeTab === "overview"
                                ? "btn-primary"
                                : "btn-light"
                        }`}
                        onClick={() => setActiveTab("overview")}
                    >
                        <i className="bi bi-grid me-1"></i>
                        Overview
                    </button>

                    <button
                        className={`btn ${
                            activeTab === "account"
                                ? "btn-primary"
                                : "btn-light"
                        }`}
                        onClick={() => setActiveTab("account")}
                    >
                        <i className="bi bi-person me-1"></i>
                        Edit Profile
                    </button>

                </div>

                <div className="card-body p-4">

                    {/* OVERVIEW TAB */}

                    {activeTab === "overview" && (

                        <div>

                            <h4 className="mb-3">
                                Recent Blogs
                            </h4>

                            {loading ? (

                                <p>Loading your blogs...</p>

                            ) : blogs.length === 0 ? (

                                <div className="text-center py-4">

                                    <h5>No blogs published yet</h5>

                                    <p className="text-muted">
                                        Start sharing your ideas with the world.
                                    </p>

                                    <Link
                                        to="/create-blog"
                                        className="btn btn-primary"
                                    >
                                        Write Your First Blog
                                    </Link>

                                </div>

                            ) : (

                                <div className="list-group">

                                    {blogs.slice(0, 5).map((blog) => (

                                        <div
                                            key={blog._id}
                                            className="list-group-item py-3"
                                        >

                                            <div className="d-flex justify-content-between align-items-center gap-3">

                                                <div className="flex-grow-1">

                                                    <h6 className="mb-1">
                                                        {blog.title}
                                                    </h6>

                                                    <small className="text-muted">
                                                        {blog.category}
                                                        {" • "}
                                                        {formatDate(blog.createdAt)}
                                                    </small>

                                                </div>

                                                <Link
                                                    to={`/blog/${blog._id}`}
                                                    className="btn btn-sm btn-outline-primary"
                                                >
                                                    View
                                                </Link>

                                            </div>

                                        </div>

                                    ))}

                                </div>

                            )}

                            {blogs.length > 5 && (

                                <div className="text-center mt-3">

                                    <Link
                                        to="/my-blogs"
                                        className="btn btn-outline-primary"
                                    >
                                        View All Blogs
                                    </Link>

                                </div>

                            )}

                        </div>

                    )}

                    {/* EDIT PROFILE TAB */}

                    {activeTab === "account" && (

                        <div>

                            <h4 className="mb-4">
                                Edit Your Profile
                            </h4>

                            <form onSubmit={handleProfileUpdate}>

                                {/* Profile Picture Preview */}

                                <div className="text-center mb-4">

                                    <div className="profile-edit-preview">

                                        {preview ? (

                                            <img
                                                src={preview}
                                                alt="Profile Preview"
                                            />

                                        ) : (

                                            initials

                                        )}

                                    </div>

                                    <div className="mt-3">

                                        <label
                                            htmlFor="profileImage"
                                            className="btn btn-outline-primary btn-sm"
                                        >
                                            <i className="bi bi-camera me-1"></i>
                                            Change Profile Picture
                                        </label>

                                        <input
                                            type="file"
                                            id="profileImage"
                                            accept="image/jpeg,image/png,image/webp"
                                            className="d-none"
                                            onChange={handleImageChange}
                                        />

                                    </div>

                                    <small className="text-muted d-block mt-2">
                                        JPG, PNG or WEBP. Maximum size 5 MB.
                                    </small>

                                </div>

                                {/* Name Field */}

                                <div className="mb-3">

                                    <label className="form-label">
                                        Full Name
                                    </label>

                                    <input
                                        type="text"
                                        name="name"
                                        className="form-control"
                                        placeholder="Enter your full name"
                                        value={formData.name}
                                        onChange={handleChange}
                                        required
                                    />

                                </div>

                                {/* Email Field */}

                                <div className="mb-3">

                                    <label className="form-label">
                                        Email Address
                                    </label>

                                    <input
                                        type="email"
                                        className="form-control bg-light"
                                        value={user.email}
                                        disabled
                                    />

                                    <small className="text-muted">
                                        Email cannot be changed.
                                    </small>

                                </div>

                                {/* Bio Field */}

                                <div className="mb-3">

                                    <label className="form-label">
                                        About Me
                                    </label>

                                    <textarea
                                        name="bio"
                                        className="form-control"
                                        rows="4"
                                        maxLength="300"
                                        placeholder="Write something about yourself..."
                                        value={formData.bio}
                                        onChange={handleChange}
                                    />

                                    <small className="text-muted">
                                        Maximum 300 characters.
                                    </small>

                                </div>

                                {/* Location Field */}

                                <div className="mb-4">

                                    <label className="form-label">
                                        Location
                                    </label>

                                    <input
                                        type="text"
                                        name="location"
                                        className="form-control"
                                        placeholder="Enter your city or country"
                                        value={formData.location}
                                        onChange={handleChange}
                                    />

                                </div>

                                {/* Save Button */}

                                <button
                                    type="submit"
                                    className="btn btn-primary"
                                    disabled={saving}
                                >

                                    {saving ? (
                                        <>
                                            <span className="spinner-border spinner-border-sm me-2"></span>
                                            Saving...
                                        </>
                                    ) : (
                                        <>
                                            <i className="bi bi-save me-1"></i>
                                            Save Changes
                                        </>
                                    )}

                                </button>

                            </form>

                        </div>

                    )}

                </div>

            </div>

        </div>

    );

}

export default Profile;
