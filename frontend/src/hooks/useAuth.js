/*
=========================================================
useAuth.js

Purpose:
Custom Hook for accessing AuthContext.

Need:
Instead of importing useContext and AuthContext
everywhere, we create one reusable hook.

Usage:

const { token, user, login, logout } = useAuth();

=========================================================
*/

import { useContext } from "react";
import { AuthContext } from "../context/AuthContext";

const useAuth = () => {

    return useContext(AuthContext);

};

export default useAuth;