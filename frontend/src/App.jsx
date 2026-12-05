
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";

import "./App.css";
import "./Auth.css";

import ProtectedRoute from "./components/ProtectedRoute";
import AdminProtectedRoute from "./components/AdminProtectedRoute";

// User Pages
import Home from "./pages/Home";
import Register from "./pages/Register";
import Login from "./pages/Login";
import Profile from "./pages/Profile";
import CreateBlog from "./pages/CreateBlog";
import EditBlog from "./pages/EditBlog";
import BlogDetails from "./pages/BlogDetails";
import MyBlogs from "./pages/MyBlogs";
import NotFound from "./pages/NotFound";
import SavedBlogs from "./pages/SavedBlogs";
import DraftBlogs from "./pages/DraftBlogs";
import Following from "./pages/Following";
import Notifications from "./pages/Notifications";
import AdminBlogs from "./admin/pages/AdminBlogs";

// Admin Pages
import AdminLayout from "./admin/AdminLayout";
import AdminDashboard from "./admin/pages/AdminDashboard";
import AdminUsers from "./admin/pages/AdminUsers";
import AdminComments from "./admin/pages/AdminComments";
import AdminAnalytics from "./admin/pages/AdminAnalytics";

// Handles user and admin layouts separately
function AppContent() {

    const location = useLocation();

    // Check whether the current page is an admin page.
    const isAdminRoute = location.pathname.startsWith("/admin");

    return (
        <>
            {/* Show normal Navbar only outside admin pages */}
            {!isAdminRoute && <Navbar />}

            <div className={isAdminRoute ? "" : "container-fluid mt-4"}>

                <Routes>

                    {/* User Routes */}
                    <Route path="/" element={<Home />} />

                    <Route path="/login" element={<Login />} />

                    <Route path="/register" element={<Register />} />

                    <Route
                        path="/create-blog"
                        element={
                            <ProtectedRoute>
                                <CreateBlog />
                            </ProtectedRoute>
                        }
                    />

                    <Route
                        path="/edit-blog/:id"
                        element={
                            <ProtectedRoute>
                                <EditBlog />
                            </ProtectedRoute>
                        }
                    />

                    <Route path="/blog/:id" element={<BlogDetails />} />

                    <Route
                        path="/my-blogs"
                        element={
                            <ProtectedRoute>
                                <MyBlogs />
                            </ProtectedRoute>
                        }
                    />

                    <Route
                        path="/saved-blogs"
                        element={
                            <ProtectedRoute>
                                <SavedBlogs />
                            </ProtectedRoute>
                        }
                    />

                    <Route
                        path="/draft-blogs"
                        element={
                            <ProtectedRoute>
                                <DraftBlogs />
                            </ProtectedRoute>
                        }
                    />

                    <Route
                        path="/following"
                        element={
                            <ProtectedRoute>
                                <Following />
                            </ProtectedRoute>
                        }
                    />

                    <Route
                        path="/notifications"
                        element={
                            <ProtectedRoute>
                                <Notifications />
                            </ProtectedRoute>
                        }
                    />

                    <Route
                        path="/profile"
                        element={
                            <ProtectedRoute>
                                <Profile />
                            </ProtectedRoute>
                        }
                    />

                    {/* Admin Dashboard Routes */}
                    <Route
                        path="/admin"
                        element={
                            <AdminProtectedRoute>
                                <AdminLayout />
                            </AdminProtectedRoute>
                        }
                    >
                        <Route index element={<AdminDashboard />} />
                        {/* Manage Users */}
                        <Route path="users" element={<AdminUsers />} />
                        <Route path="blogs" element={<AdminBlogs />} />
                        <Route path="comments" element={<AdminComments />} />
                        <Route path="analytics" element={<AdminAnalytics />} />
                    </Route>

                    {/* Not Found */}
                    <Route path="*" element={<NotFound />} />

                </Routes>

            </div>

            {/* Show normal Footer only outside admin pages */}
            {!isAdminRoute && <Footer />}
        </>
    );
}

function App() {

    return (
        <BrowserRouter>
            <AppContent />
        </BrowserRouter>
    );

}

export default App;
