
/*
========================================================

File:
optionalAuthMiddleware.js

Purpose:
Optional JWT authentication.

Need:
Allow public routes to work for guests while
identifying logged-in users when a valid token
is provided.

========================================================
*/

const jwt = require("jsonwebtoken");

const optionalAuth = (req, res, next) => {

    try {

        // Get Authorization header.
        const authHeader = req.headers.authorization;

        // Continue as guest if no token exists.
        if (!authHeader) {
            req.user = null;
            return next();
        }

        // Extract token from Bearer header.
        const token = authHeader.split(" ")[1];

        // Reject malformed Authorization headers.
        if (!token) {
            return res.status(401).json({
                success: false,
                message: "Invalid Token"
            });
        }

        // Verify JWT token.
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        // Attach logged-in user information.
        req.user = decoded;

        next();

    } catch (error) {

        return res.status(401).json({
            success: false,
            message: "Invalid Token"
        });

    }

};

module.exports = optionalAuth;
