
/*
================================================
EDIT BLOG PAGE

Purpose:
Allow users to edit their existing blogs.

Features:
1. Fetch existing blog details.
2. Display existing information.
3. Allow image replacement.
4. Update blog using PUT API.
================================================
*/

import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";

import api from "../services/api";
import { useAuth } from "../context/AuthContext";

function EditBlog() {

    // Get blog ID from URL
    const { id } = useParams();

    // Get authentication token
    const { token } = useAuth();

    // Navigate between pages
    const navigate = useNavigate();

    // Store blog form data
    const [formData, setFormData] = useState({
        title: "",
        category: "",
        content: ""
    });
    // Store whether the blog is a draft or published
    const [blogStatus, setBlogStatus] = useState("published");

    // Store existing and newly selected image
    const [image, setImage] = useState(null);
    const [preview, setPreview] = useState("");

    // Track loading and submission
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [submittingStatus, setSubmittingStatus] = useState("");

    // Fetch existing blog details
    useEffect(() => {

        const fetchBlog = async () => {
            try {
                const response = await api.get(`/blogs/${id}`, {
                headers: {
                Authorization: `Bearer ${token}`
               }
            });

                const blog = response.data.blog;
                setBlogStatus(blog.status || "published");

                setFormData({
                    title: blog.title,
                    category: blog.category,
                    content: blog.content
                });

                setPreview(blog.image || "");

            } catch (error) {
                toast.error(
                    error.response?.data?.message || "Failed to load blog"
                );
            } finally {
                setLoading(false);
            }
        };

        fetchBlog();

    }, [id, token]);

    // Update form fields
    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    // Handle new image selection
    const handleImageChange = (e) => {

        const file = e.target.files[0];

        if (!file) return;

        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp"
        ];

        if (!allowedTypes.includes(file.type)) {
            toast.error("Only JPG, PNG and WEBP images are allowed");
            e.target.value = "";
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            toast.error("Image size must be less than 5 MB");
            e.target.value = "";
            return;
        }

        setImage(file);
        setPreview(URL.createObjectURL(file));
    };

    // Submit updated blog
    const handleSubmit = async (e) => {
        e.preventDefault();
        const status = e.nativeEvent.submitter.value;

        if (!formData.title.trim() ||
            !formData.category.trim() ||
            !formData.content.trim()) {
            toast.error("Please fill in all fields");
            return;
        }

        try {
            setSubmitting(true);
            setSubmittingStatus(status);

            const data = new FormData();

            data.append("title", formData.title);
            data.append("category", formData.category);
            data.append("content", formData.content);
            // Send selected blog status to backend
            data.append("status", status);

            // Add image only if a new one was selected
            if (image) {
                data.append("image", image);
            }

            await api.put(`/blogs/${id}`, data, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            toast.success(
            status === "published"
                   ? "Blog published successfully!"
                    : "Draft saved successfully!"
                );

            navigate(
                status === "draft"
                   ? "/draft-blogs"
                  : "/my-blogs"
                    );

        } catch (error) {
            toast.error(
                error.response?.data?.message || "Failed to update blog"
            );
        } finally {
            setSubmitting(false);
            setSubmittingStatus("");
        }
    };

    // Display loading message
    if (loading) {
        return <h3 className="text-center mt-5">Loading blog...</h3>;
    }

    return (
        <div className="container py-5">

            <div className="row justify-content-center">
                <div className="col-md-8">

                    <div className="card shadow p-4">

                        <h2 className="text-center mb-4">
                            Edit Blog
                        </h2>

                        <form onSubmit={handleSubmit}>

                            {/* Blog Title */}
                            <div className="mb-3">
                                <label className="form-label">
                                    Blog Title
                                </label>

                                <input
                                    type="text"
                                    name="title"
                                    className="form-control"
                                    value={formData.title}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            {/* Blog Category */}
                            <div className="mb-3">
                                <label className="form-label">
                                    Category
                                </label>

                                <input
                                    type="text"
                                    name="category"
                                    className="form-control"
                                    value={formData.category}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            {/* Blog Content */}
                            <div className="mb-3">
                                <label className="form-label">
                                    Blog Content
                                </label>

                                <textarea
                                    name="content"
                                    className="form-control"
                                    rows="7"
                                    value={formData.content}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            {/* Existing or New Image */}
                            <div className="mb-3">
                                <label className="form-label">
                                    Blog Image
                                </label>

                                {preview && (
                                    <div className="mb-3">
                                        <img
                                            src={preview}
                                            alt="Blog Preview"
                                            style={{
                                                width: "100%",
                                                maxHeight: "250px",
                                                objectFit: "cover",
                                                borderRadius: "8px"
                                            }}
                                        />
                                    </div>
                                )}

                                <input
                                    type="file"
                                    className="form-control"
                                    accept="image/jpeg,image/png,image/webp"
                                    onChange={handleImageChange}
                                />

                                <small className="text-muted">
                                    Leave empty to keep the existing image.
                                </small>
                            </div>

                            {/* Submit Button */}
                            {/* Save blog as draft */}
                <button
                 type="submit"
                 value="draft"
                 className="btn btn-outline-primary w-100 mb-2"
                 disabled={submitting}
                    >
                  {submitting && submittingStatus === "draft"
                    ? "Saving Draft..."
                   : "Save as Draft"}
                </button>

        {/* Publish blog */}
            <button
              type="submit"
             value="published"
                 className="btn btn-primary w-100"
                disabled={submitting}
            >
            {submitting && submittingStatus === "published"
               ? "Publishing..."
                  : "Publish Blog"}
            </button>

                        </form>

                    </div>

                </div>
            </div>

        </div>
    );
}

export default EditBlog;
