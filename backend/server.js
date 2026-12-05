/*
Purpose:
Main entry point of backend application.
*/

const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");

// Load environment variables
dotenv.config();

// Import database connection
const connectDB = require("./config/db");

// Connect database
//connectDB();

// Create Express application
const app = express();

const authRoutes =
    require("./routes/authRoutes");

    const blogRoutes = require("./routes/blogRoutes");
    // Import comment routes
    const commentRoutes = require("./routes/commentRoutes");
    // Import user routes
    const userRoutes = require("./routes/userRoutes");

    const notificationRoutes = require("./routes/notificationRoutes");

    // Import admin dashboard routes
    const adminDashboardRoutes =
    require("./routes/admin/adminDashboardRoutes");

    // Import Admin User Routes
    const adminUserRoutes =
    require("./routes/admin/adminUserRoutes");

    // Import Admin Blog Routes
    const adminBlogRoutes =
    require("./routes/admin/adminBlogRoutes");
    // Import Admin Comment Routes
    const adminCommentRoutes =
    require("./routes/admin/adminCommentRoutes");

    const adminAnalyticsRoutes = require("./routes/admin/adminAnalyticsRoutes");

// Middleware

// Accept JSON data from frontend
app.use(express.json());



// Allow frontend requests
app.use(cors());

app.use(
    "/api/auth",
    authRoutes
);
app.use("/api/blogs", blogRoutes);
// Comment API routes
app.use("/api/comments", commentRoutes);
// User API routes
app.use("/api/users", userRoutes);
app.use("/api/notifications", notificationRoutes);
// Admin Dashboard API routes
app.use("/api/admin/dashboard", adminDashboardRoutes);

    // Admin User Management API
app.use("/api/admin/users", adminUserRoutes);
// Admin Blog Management API
app.use("/api/admin/blogs", adminBlogRoutes);
// Admin Comment Management API
app.use("/api/admin/comments", adminCommentRoutes);
app.use("/api/admin/analytics", adminAnalyticsRoutes);

// Test Route
app.get("/", (req, res) => {

    res.send("Blog Backend Running Successfully");

});


/*// Start Server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {

    console.log(`Server Running On Port ${PORT}`);

});*/

/*
====================================================
START SERVER

Wait for MongoDB connection before accepting requests.
====================================================
*/

const PORT = process.env.PORT || 5000;

const startServer = async () => {

    try {

        // Connect to MongoDB first.
        await connectDB();

        // Start Express server after successful connection.
        app.listen(PORT, () => {

            console.log(`Server Running On Port ${PORT}`);

        });

    } catch (error) {

        console.error("Server Startup Failed:", error.message);

        process.exit(1);

    }

};

startServer();
