
/*
========================================================
AuthContext.jsx

Purpose:
Manages authentication state for the entire application.

Features:
1. Stores login token.
2. Stores user information.
3. Handles login and logout.
4. Updates user profile information immediately.
5. Keeps authentication data after browser refresh.
========================================================
*/

import { createContext, useState, useContext } from "react";

// Create Context
export const AuthContext = createContext();

// Provider Component
export function AuthProvider({ children }) {

    // Read token from localStorage when application starts
    const [token, setToken] = useState(
        localStorage.getItem("token")
    );

    // Read user information from localStorage
    const [user, setUser] = useState(
        JSON.parse(localStorage.getItem("user"))
    );

    /*
    ============================================
    LOGIN FUNCTION

    Saves token and user information.
    ============================================
    */

    const login = (tokenData, userData) => {

        localStorage.setItem("token", tokenData);

        localStorage.setItem(
            "user",
            JSON.stringify(userData)
        );

        setToken(tokenData);
        setUser(userData);
    };

    /*
    ============================================
    UPDATE USER FUNCTION

    Updates user information after profile editing.

    1. Updates React state.
    2. Updates localStorage.
    3. Navbar and other components update automatically.
    ============================================
    */

    const updateUser = (updatedUserData) => {

        // Merge old user information with updated information
        const updatedUser = {
            ...user,
            ...updatedUserData
        };

        // Update localStorage
        localStorage.setItem(
            "user",
            JSON.stringify(updatedUser)
        );

        // Update React state
        setUser(updatedUser);
    };

    /*
    ============================================
    LOGOUT FUNCTION

    Removes authentication information.
    ============================================
    */

    const logout = () => {

        localStorage.removeItem("token");
        localStorage.removeItem("user");

        setToken(null);
        setUser(null);
    };

    // Provide authentication functions to the application
    return (
        <AuthContext.Provider
            value={{
                token,
                user,
                login,
                logout,
                updateUser
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

// Custom Hook
export function useAuth() {
    return useContext(AuthContext);
}
