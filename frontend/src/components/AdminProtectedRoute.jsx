
/*
====================================================
ADMIN PROTECTED ROUTE

Purpose:
Restrict Admin Dashboard access to administrators.

Conditions:

1. User is not logged in:
   Redirect to Login.

2. User is logged in but is not an admin:
   Redirect to Home.

3. User is logged in and has admin role:
   Allow access.
====================================================
*/

import { Navigate } from "react-router-dom";

import useAuth from "../hooks/useAuth";

function AdminProtectedRoute({ children }) {

    // Get authentication information.
    const { token, user } = useAuth();

    // Check whether user is logged in.
    if (!token) {

        return <Navigate to="/login" replace />;

    }

    // Check whether logged-in user is an admin.
    if (user?.role !== "admin") {

        return <Navigate to="/" replace />;

    }

    // Allow administrator to access the page.
    return children;

}

export default AdminProtectedRoute;
