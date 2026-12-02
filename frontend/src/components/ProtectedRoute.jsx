/*
==========================================================

ProtectedRoute.jsx

Purpose:
Protect pages from unauthorized users.

Need:
If the user is not logged in,
redirect to Login page.

React Features Used:

1. Children Props
2. Navigate Component
3. React Context

==========================================================
*/

import { Navigate } from "react-router-dom";

import useAuth from "../hooks/useAuth";

function ProtectedRoute({ children }) {

    // Get login token from Auth Context

    const { token } = useAuth();

    // If token not found

    if (!token) {

        return <Navigate to="/login" replace />;

    }

    // User logged in

    return children;

}

export default ProtectedRoute;