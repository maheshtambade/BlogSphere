
/*
Purpose:
Allow logged-in users to create a blog with an optional image.

Features:
1. Blog title, category and content.
2. Image selection and preview.
3. Image upload to Cloudinary through the backend.
4. Form validation and toast notifications.
*/

import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

function CreateBlog() {
  // Get the logged-in user's JWT token.
  const { token } = useAuth();

  // Store form field values.
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("");
  const [content, setContent] = useState("");

  // Store selected image and loading status.
  const [selectedImage, setSelectedImage] = useState(null);
  const [submittingStatus, setSubmittingStatus] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  // Create and clean up the image preview URL.
  const previewUrl = selectedImage
    ? URL.createObjectURL(selectedImage)
    : "";

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  // Handle image selection and validation.
  const handleImageChange = (e) => {
    const file = e.target.files[0];

    if (!file) {
      setSelectedImage(null);
      return;
    }

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp"
    ];

    if (!allowedTypes.includes(file.type)) {
      toast.error("Only JPG, PNG and WEBP images are allowed");
      e.target.value = "";
      setSelectedImage(null);
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image size must be less than 5 MB");
      e.target.value = "";
      setSelectedImage(null);
      return;
    }

    setSelectedImage(file);
  };

  // Submit the blog and optional image to the backend.
  const handleSubmit = async (e) => {
    e.preventDefault();
    const status = e.nativeEvent.submitter.value;

    if (!title.trim() || !category.trim() || !content.trim()) {
      toast.error("Please fill all required fields");
      return;
    }

    if (!token) {
      toast.error("Please login first");
      navigate("/login");
      return;
    }

    // FormData is required for multipart image uploads.
    const formData = new FormData();

    formData.append("title", title);
    formData.append("category", category);
    formData.append("content", content);
    formData.append("status", status);

    if (selectedImage) {
      formData.append("image", selectedImage);
    }

    try {
      setLoading(true);
      setSubmittingStatus(status);

      const response = await api.post(
        "/blogs/create",
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      toast.success(
        response.data.message || "Blog Created Successfully!"
      );

      // Reset the form after successful creation.
      setTitle("");
      setCategory("");
      setContent("");
      setSelectedImage(null);

      navigate(status === "draft" ? "/draft-blogs" : "/my-blogs");

    } catch (error) {
      console.error("Create Blog Error:", error);

      toast.error(
        error.response?.data?.message || "Failed to create blog"
      );

    } finally {
      setLoading(false);
      setSubmittingStatus("");
    }
  };

  return (
    <div className="row justify-content-center">
      <div className="col-md-8">

        <div className="card shadow border-0">
          <div className="card-body p-4">

            <h2 className="mb-4">Create New Blog</h2>

            <form onSubmit={handleSubmit}>

              {/* Blog title field */}
              <div className="mb-3">
                <label className="form-label">
                  Blog Title
                </label>

                <input
                  type="text"
                  className="form-control"
                  placeholder="Enter blog title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                />
              </div>

              {/* Blog category field */}
              <div className="mb-3">
                <label className="form-label">
                  Category
                </label>

                <input
                  type="text"
                  className="form-control"
                  placeholder="Enter category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  required
                />
              </div>

              {/* Blog content field */}
              <div className="mb-3">
                <label className="form-label">
                  Blog Content
                </label>

                <textarea
                  className="form-control"
                  rows="6"
                  placeholder="Write your blog content..."
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  required
                />
              </div>

              {/* Blog image upload field */}
              <div className="mb-3">
                <label className="form-label">
                  Upload Blog Image (Optional)
                </label>

                <input
                  type="file"
                  className="form-control"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleImageChange}
                />

                <small className="text-muted">
                  JPG, PNG or WEBP. Maximum size: 5 MB.
                </small>
              </div>

              {/* Display selected image preview */}
              {selectedImage && (
                <div className="mb-3">
                  <p className="fw-semibold">Image Preview</p>

                  <img
                    src={previewUrl}
                    alt="Blog preview"
                    className="img-fluid rounded"
                    style={{
                      maxHeight: "250px",
                      objectFit: "cover"
                    }}
                  />

                  <button
                    type="button"
                    className="btn btn-sm btn-outline-danger d-block mt-2"
                    onClick={() => setSelectedImage(null)}
                  >
                    Remove Image
                  </button>
                </div>
              )}

              {/* Submit blog form */}
             {/* Save the blog privately as a draft */}
          <button
          type="submit"
          value="draft"
          className="btn btn-outline-primary w-100 mb-2"
          disabled={loading}
          >
          {loading && submittingStatus === "draft"
           ? "Saving Draft..."
           : "Save as Draft"}
        </button>

        {/* Publish the blog */}
          <button
           type="submit"
           value="published"
           className="btn btn-primary w-100"
           disabled={loading}
            >
           {loading && submittingStatus === "published"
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

export default CreateBlog;
