/*
================================================
cloudinary.js

Purpose:
Configure Cloudinary connection.

Why do we need it?

Cloudinary stores blog images online.
This configuration allows our backend
to communicate with Cloudinary securely.
================================================
*/

// Import Cloudinary package.
const cloudinary = require("cloudinary").v2;

// Configure Cloudinary using environment variables.
cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET
});

// Export Cloudinary configuration.
module.exports = cloudinary;