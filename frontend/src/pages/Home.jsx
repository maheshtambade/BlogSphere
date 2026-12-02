
/*
================================================
Home.jsx

Purpose:
Display all published blogs on the Home page.

Features:
1. Fetch blogs from backend API.
2. Display Cloudinary blog images.
3. Display title, category and author.
4. Search blogs by title, content and author.
5. Filter blogs by category.
6. Display matching blog count.
7. Responsive blog cards.
8. Navigate to blog details.
9. Handle loading and error states.
================================================
*/

import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import { useAuth } from "../context/AuthContext";

import "../App.css";
import "./Home.css";

import HeroSection from "../components/HeroSection";
import api from "../services/api";

function Home() {

        // Get logged-in user's authentication token
    const { token } = useAuth();

    // Store IDs of blogs saved by the logged-in user
    const [savedBlogs, setSavedBlogs] = useState([]);

    // Track which blog is currently being saved or removed
    const [savingBlogId, setSavingBlogId] = useState(null);

    // Store all blogs received from backend
    const [blogs, setBlogs] = useState([]);

    // Track API loading status
    const [loading, setLoading] = useState(true);

    // Store error message
    const [error, setError] = useState("");

    // Store search input
    const [searchTerm, setSearchTerm] = useState("");

    // Store selected category
    const [selectedCategory, setSelectedCategory] = useState("All");

    // Store selected sorting option
const [sortOrder, setSortOrder] = useState("latest");

    // Store current pagination page
const [currentPage, setCurrentPage] = useState(1);

// Number of blogs displayed on each page
const blogsPerPage = 6;

    /*
    ================================================
    FETCH ALL BLOGS
    ================================================
    */

    useEffect(() => {

        const fetchBlogs = async () => {

            try {

                const response = await api.get("/blogs");

                setBlogs(response.data.blogs || []);

            } catch (error) {

                console.error("Fetch Blogs Error:", error);

                setError("Unable to load blogs. Please try again.");

            } finally {

                setLoading(false);

            }

        };

        fetchBlogs();

    }, []);

        /*
    ================================================
    FETCH USER'S SAVED BLOGS
    ================================================
    */

    useEffect(() => {

        // If user is not logged in, clear saved blogs
        if (!token) {
            setSavedBlogs([]);
            return;
        }

        const fetchSavedBlogs = async () => {

            try {

                const response = await api.get("/blogs/saved", {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                });

                // Store only the IDs of saved blogs
                const savedBlogIds = response.data.savedBlogs.map(
                    (blog) => blog._id
                );

                setSavedBlogs(savedBlogIds);

            } catch (error) {

                console.error("Fetch Saved Blogs Error:", error);

            }

        };

        fetchSavedBlogs();

    }, [token]);

        /*
    ================================================
    FETCH USER'S SAVED BLOGS
    ================================================
    */

    useEffect(() => {

        // If user is not logged in, clear saved blogs
        if (!token) {
            setSavedBlogs([]);
            return;
        }

        const fetchSavedBlogs = async () => {

            try {

                const response = await api.get("/blogs/saved", {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                });

                // Store only the IDs of saved blogs
                const savedBlogIds = response.data.savedBlogs.map(
                    (blog) => blog._id
                );

                setSavedBlogs(savedBlogIds);

            } catch (error) {

                console.error("Fetch Saved Blogs Error:", error);

            }

        };

        fetchSavedBlogs();

    }, [token]);

        /*
    ================================================
    SAVE / UNSAVE BLOG
    ================================================
    */

    const handleSaveBlog = async (blogId) => {

        // User must be logged in
        if (!token) {
            toast.info("Please login to save blogs.");
            return;
        }

        // Prevent repeated clicks
        if (savingBlogId) return;

        setSavingBlogId(blogId);

        // Check whether blog is already saved
        const isSaved = savedBlogs.includes(blogId);

        try {

            if (isSaved) {

                // Remove blog from saved blogs
                await api.delete(`/blogs/save/${blogId}`, {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                });

                setSavedBlogs((previousBlogs) =>
                    previousBlogs.filter((id) => id !== blogId)
                );

                toast.success("Blog removed from saved blogs");

            } else {

                // Save blog
                await api.post(
                    `/blogs/save/${blogId}`,
                    {},
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                setSavedBlogs((previousBlogs) => [
                    ...previousBlogs,
                    blogId
                ]);

                toast.success("Blog saved successfully");

            }

        } catch (error) {

            toast.error(
                error.response?.data?.message ||
                "Unable to update saved blog"
            );

        } finally {

            setSavingBlogId(null);

        }

    };

    /*
    ================================================
    GET UNIQUE BLOG CATEGORIES

    Categories are automatically generated
    from the blogs stored in the database.
    ================================================
    */

    const categories = [
        "All",
        ...new Set(
            blogs
                .map((blog) => blog.category)
                .filter(Boolean)
        )
    ];

    /*
    ================================================
    SEARCH AND FILTER BLOGS

    Search works with:
    1. Blog title
    2. Blog content
    3. Author name

    Category filtering works independently
    and can be combined with search.
    ================================================
    */

    const filteredBlogs = blogs.filter((blog) => {

        const search = searchTerm.toLowerCase().trim();

        const matchesSearch =
            (blog.title || "").toLowerCase().includes(search) ||
            (blog.content || "").toLowerCase().includes(search) ||
            (blog.author?.name || "").toLowerCase().includes(search);

        const matchesCategory =
            selectedCategory === "All" ||
            blog.category === selectedCategory;

        return matchesSearch && matchesCategory;

    });

    /*
============================================
SORT BLOGS
============================================
*/

// Create a separate sorted array
const sortedBlogs = [...filteredBlogs].sort((a, b) => {

    // Latest blogs first
    if (sortOrder === "latest") {
        return new Date(b.createdAt) - new Date(a.createdAt);
    }

    // Oldest blogs first
    if (sortOrder === "oldest") {
        return new Date(a.createdAt) - new Date(b.createdAt);
    }

    // Alphabetical order (A-Z)
    if (sortOrder === "az") {
        return (a.title || "").localeCompare(b.title || "");
    }

    return 0;
});

/*
============================================
FEATURED BLOGS
============================================
*/

// Display the 3 newest blogs in the Featured section
const featuredBlogs = [...blogs]
    .sort((a, b) => {
        return new Date(b.createdAt) - new Date(a.createdAt);
    })
    .slice(0, 3);


    /*
============================================
PAGINATION LOGIC
============================================
*/

// Calculate total pages
const totalPages = Math.ceil(
     sortedBlogs.length / blogsPerPage
);

// Find starting and ending blog indexes
const indexOfLastBlog = currentPage * blogsPerPage;
const indexOfFirstBlog = indexOfLastBlog - blogsPerPage;

// Get blogs for current page
const currentBlogs =  sortedBlogs.slice(
    indexOfFirstBlog,
    indexOfLastBlog
);

// Change page
const handlePageChange = (pageNumber) => {
    setCurrentPage(pageNumber);

    window.scrollTo({
        top: document.querySelector(".home-blog-section")?.offsetTop || 0,
        behavior: "smooth"
    });
};

// Reset pagination when search, category or sorting changes
useEffect(() => {
    setCurrentPage(1);
}, [searchTerm, selectedCategory, sortOrder]);

    /*
    ================================================
    CLEAR SEARCH AND FILTERS
    ================================================
    */

    const clearFilters = () => {

        setSearchTerm("");
        setSelectedCategory("All");

    };

    /*
    ================================================
    HOME PAGE UI
    ================================================
    */

    return (

        <>

            {/* Hero Section */}

            <HeroSection />

            {/* ==========================================
    FEATURED BLOGS SECTION
========================================== */}

{!loading && !error && featuredBlogs.length > 0 && (

    <section className="container-fluid px-4 py-5">

        {/* Featured Section Heading */}

        <div className="mb-4">

            <span className="badge bg-warning text-dark mb-2">
                <i className="bi bi-star-fill me-1"></i>
                FEATURED
            </span>

            <h2 className="fw-bold">
                Featured Blogs
            </h2>

            <p className="text-muted">
                Explore some of the latest stories from our authors.
            </p>

        </div>

        {/* Featured Blog Cards */}

        <div className="row g-4">

            {featuredBlogs.map((blog) => (

                <div
                    className="col-md-6 col-lg-4"
                    key={blog._id}
                >

                    <div className="card h-100 border-0 shadow-sm home-featured-card">

                        {/* Blog Image */}

                        {blog.image ? (

                            <img
                                src={blog.image}
                                className="card-img-top home-featured-image"
                                alt={blog.title}
                                loading="lazy"
                            />

                        ) : (

                            <div className="home-featured-placeholder">
                                <i className="bi bi-journal-richtext"></i>
                            </div>

                        )}

                        {/* Blog Information */}

                        <div className="card-body d-flex flex-column">

                            <span className="badge bg-primary align-self-start mb-2">
                                {blog.category}
                            </span>

                            <h5 className="card-title fw-bold">
                                {blog.title}
                            </h5>

                            <p className="text-muted">
                                {(blog.content || "").length > 110
                                    ? blog.content.substring(0, 110) + "..."
                                    : blog.content}
                            </p>

                            <div className="mt-auto">

                                <small className="text-muted d-block mb-3">
                                    <i className="bi bi-person-circle me-1"></i>
                                    {blog.author?.name || "Unknown Author"}
                                </small>

                                <Link
                                    to={`/blog/${blog._id}`}
                                    className="btn btn-outline-primary w-100"
                                >
                                    Read Featured Blog
                                    <i className="bi bi-arrow-right ms-2"></i>
                                </Link>

                            </div>

                        </div>

                    </div>

                </div>

            ))}

        </div>

    </section>

)}

            {/* Latest Blogs Section */}


            <div className="container-fluid px-4 py-5 home-blog-section">

                {/* Section Heading */}

                <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-2 mb-4">

                    <div>

                        <h2 className="fw-bold mb-1">
                            Explore Latest Blogs
                        </h2>

                        <p className="text-muted mb-0">
                            Discover stories, ideas and knowledge from our authors.
                        </p>

                    </div>

                    {!loading && !error && (

                        <span className="blog-count">
                            {filteredBlogs.length} Blogs Found
                        </span>

                    )}

                </div>

                {/* SEARCH AND FILTER SECTION */}

                <div className="card border-0 shadow-sm mb-4 home-filter-card">

                    <div className="card-body p-3">

                        <div className="row g-3 align-items-center">

                            {/* Search Input */}

                            <div className="col-lg-5">

                                <div className="home-search-box">

                                    <i className="bi bi-search"></i>

                                    <input
                                        type="text"
                                        className="form-control"
                                        placeholder="Search blogs by title, content or author..."
                                        value={searchTerm}
                                        onChange={(event) =>
                                            setSearchTerm(event.target.value)
                                        }
                                        aria-label="Search blogs"
                                    />

                                    {searchTerm && (

                                        <button
                                            type="button"
                                            className="search-clear-btn"
                                            onClick={() => setSearchTerm("")}
                                            aria-label="Clear search"
                                        >
                                            <i className="bi bi-x-circle"></i>
                                        </button>

                                    )}

                                </div>

                            </div>

                            {/* Category Filter */}

                            <div className="col-lg-3">

                                <select
                                    className="form-select home-category-select"
                                    value={selectedCategory}
                                    onChange={(event) =>
                                        setSelectedCategory(event.target.value)
                                    }
                                    aria-label="Filter blogs by category"
                                >

                                    {categories.map((category) => (

                                        <option
                                            key={category}
                                            value={category}
                                        >
                                            {category === "All"
                                                ? "All Categories"
                                                : category}
                                        </option>

                                    ))}

                                </select>

                            </div>

                            {/* Sort Blogs */}

                  <div className="col-lg-2">

                        <select
                         className="form-select home-category-select"
                         value={sortOrder}
                         onChange={(event) => setSortOrder(event.target.value)}
                          aria-label="Sort blogs"
                         >

                            <option value="latest">Latest First</option>

                            <option value="oldest">Oldest First</option>

                            <option value="az">Title (A-Z)</option>

                         </select>

                     </div>

                            {/* Clear Filters Button */}

                            <div className="col-lg-2">

                                <button
                                    type="button"
                                    className="btn btn-outline-primary w-100"
                                    onClick={clearFilters}
                                    disabled={
                                        !searchTerm &&
                                        selectedCategory === "All"
                                    }
                                >
                                    <i className="bi bi-arrow-counterclockwise me-1"></i>
                                    Clear Filters
                                </button>

                            </div>

                        </div>

                    </div>

                </div>

                {/* LOADING MESSAGE */}

                {loading && (

                    <div className="text-center py-5">

                        <div
                            className="spinner-border text-primary"
                            role="status"
                        >

                            <span className="visually-hidden">
                                Loading...
                            </span>

                        </div>

                        <p className="mt-2 text-muted">
                            Loading blogs...
                        </p>

                    </div>

                )}

                {/* ERROR MESSAGE */}

                {!loading && error && (

                    <div className="alert alert-danger">
                        {error}
                    </div>

                )}

                {/* NO BLOGS AVAILABLE */}

                {!loading && !error && blogs.length === 0 && (

                    <div className="text-center py-5">

                        <i className="bi bi-journal-text display-3 text-muted"></i>

                        <h4 className="mt-3">
                            No Blogs Available
                        </h4>

                        <p className="text-muted">
                            Be the first to publish a blog!
                        </p>

                    </div>

                )}

                {/* NO SEARCH RESULTS */}

                {!loading &&
                    !error &&
                    blogs.length > 0 &&
                    filteredBlogs.length === 0 && (

                    <div className="home-empty-state text-center py-5">

                        <i className="bi bi-search display-3 text-muted"></i>

                        <h4 className="mt-3">
                            No Matching Blogs Found
                        </h4>

                        <p className="text-muted">
                            Try another search term or choose a different category.
                        </p>

                        <button
                            className="btn btn-primary"
                            onClick={clearFilters}
                        >
                            Show All Blogs
                        </button>

                    </div>

                )}

               {/* ==========================================
    DISPLAY FILTERED BLOG CARDS
========================================== */}

{!loading &&
    !error &&
    filteredBlogs.length > 0 && (

    <>

        {/* BLOG CARDS GRID */}

        <div className="row g-4">

            {currentBlogs.map((blog) => (

                <div
                    className="col-sm-6 col-lg-4 col-xl-3"
                    key={blog._id}
                >

                    <div className="card h-100 shadow-sm border-0 home-blog-card">

                        {/* Blog Image */}

                        {blog.image ? (

                            <img
                                src={blog.image}
                                className="card-img-top home-blog-image"
                                alt={blog.title}
                                loading="lazy"
                            />

                        ) : (

                            <div className="home-blog-placeholder">
                                <i className="bi bi-journal-richtext"></i>
                            </div>

                        )}

                        {/* Blog Information */}

                        <div className="card-body d-flex flex-column">

                            {/* Category */}

                            <span className="badge bg-primary mb-2 align-self-start">
                                {blog.category}
                            </span>

                            {/* Blog Title */}

                            <h5 className="card-title home-blog-title">
                                {blog.title}
                            </h5>

                            {/* Content Preview */}

                            <p className="card-text text-muted home-blog-description">

                                {(blog.content || "").length > 120
                                    ? blog.content.substring(0, 120) + "..."
                                    : blog.content}

                            </p>

                            {/* Author */}

<small className="text-muted mb-3">
    <i className="bi bi-person-circle me-1"></i>
    By: {blog.author?.name || "Unknown Author"}
</small>

{/* Save / Unsave Blog Button */}

<button
    type="button"
    className={`btn ${
        savedBlogs.includes(blog._id)
            ? "btn-outline-danger"
            : "btn-outline-primary"
    } mb-3`}
    onClick={() => handleSaveBlog(blog._id)}
    disabled={savingBlogId === blog._id}
>

    {savingBlogId === blog._id ? (

        <>
            <span className="spinner-border spinner-border-sm me-2"></span>
            Please wait...
        </>

    ) : savedBlogs.includes(blog._id) ? (

        <>
            <i className="bi bi-bookmark-check-fill me-2"></i>
            Unsave Blog
        </>

    ) : (

        <>
            <i className="bi bi-bookmark me-2"></i>
            Save Blog
        </>

    )}

</button>

{/* Read More */}

                            <Link
                                to={`/blog/${blog._id}`}
                                className="btn btn-primary mt-auto"
                            >
                                Read More
                                <i className="bi bi-arrow-right ms-2"></i>
                            </Link>

                        </div>

                    </div>

                </div>

            ))}

        </div>

        {/* ==========================================
            PAGINATION CONTROLS
        ========================================== */}

        {totalPages > 1 && (

            <nav aria-label="Blog pagination" className="mt-5">

                <ul className="pagination justify-content-center flex-wrap">

                    {/* Previous Button */}

                    <li className={`page-item ${currentPage === 1 ? "disabled" : ""}`}>

                        <button
                            className="page-link"
                            onClick={() => handlePageChange(currentPage - 1)}
                            disabled={currentPage === 1}
                        >
                            Previous
                        </button>

                    </li>

                    {/* Page Number Buttons */}

                    {Array.from(
                        { length: totalPages },
                        (_, index) => index + 1
                    ).map((page) => (

                        <li
                            key={page}
                            className={`page-item ${currentPage === page ? "active" : ""}`}
                        >

                            <button
                                className="page-link"
                                onClick={() => handlePageChange(page)}
                            >
                                {page}
                            </button>

                        </li>

                    ))}

                    {/* Next Button */}

                    <li className={`page-item ${currentPage === totalPages ? "disabled" : ""}`}>

                        <button
                            className="page-link"
                            onClick={() => handlePageChange(currentPage + 1)}
                            disabled={currentPage === totalPages}
                        >
                            Next
                        </button>

                    </li>

                </ul>

            </nav>

        )}

    </>

)}

{/* END OF BLOG CARDS AND PAGINATION */}

</div>

</>
);

}

export default Home;