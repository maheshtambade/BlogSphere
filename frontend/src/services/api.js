
/*
====================================================
AXIOS API CONFIGURATION

Purpose:
Central configuration for backend API requests.

Features:
1. Set the backend API URL.
2. Automatically attach JWT token.
3. Allow protected API requests.
====================================================
*/

import axios from "axios";

// Create Axios instance.
const api = axios.create({

    baseURL: import.meta.env.VITE_API_URL

});

// Request Interceptor
// Runs before every API request.
api.interceptors.request.use(

    (config) => {

        // Get JWT token from localStorage.
        const token = localStorage.getItem("token");

        // Attach token when available.
        if (token) {

            config.headers.Authorization = `Bearer ${token}`;

        }

        return config;

    },

    (error) => {

        return Promise.reject(error);

    }

);

export default api;
