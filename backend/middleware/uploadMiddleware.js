
/*
================================================
uploadMiddleware.js

Purpose:
Handle blog image uploads.

Why do we need it?

1. Multer receives image files from React.
2. CloudinaryStorage uploads images to Cloudinary.
3. Only supported image formats are accepted.
4. File size is limited to 5 MB.
================================================
*/

// Import required packages.
const multer = require("multer");
const { CloudinaryStorage } = require("multer-storage-cloudinary");

// Import Cloudinary configuration.
const cloudinary = require("../config/cloudinary");

// Configure Cloudinary storage for uploaded images.
const storage = new CloudinaryStorage({
    cloudinary: cloudinary,

    params: {
        folder: "mern-blog-images",

        allowed_formats: ["jpg", "jpeg", "png", "webp"],

        // Generate a unique image filename.
        public_id: (req, file) => {
            return `${Date.now()}-${file.originalname
                .split(".")[0]
                .replace(/[^a-zA-Z0-9-_]/g, "-")}`;
        }
    }
});

// Configure Multer.
const upload = multer({
    storage: storage,

    // Limit image size to 5 MB.
    limits: {
        fileSize: 5 * 1024 * 1024
    },

    // Accept only image files.
    fileFilter: (req, file, cb) => {

        if (file.mimetype.startsWith("image/")) {
            cb(null, true);
        } else {
            cb(new Error("Only image files are allowed!"), false);
        }

    }
});

// Export upload middleware...
module.exports = upload;
