/*
========================================================

File:
authMiddleware.js

Purpose:
Protect backend routes.

Need:
Verify JWT token before allowing access.

If token is valid

↓

Attach user id to request

↓

Continue request

If token is invalid

↓

Return Unauthorized

========================================================
*/

const jwt = require("jsonwebtoken");

const protect = (req, res, next) => {

    try {

        /*
        Token comes from frontend

        Authorization:
        Bearer eyJhbGciOi...

        */

        const authHeader = req.headers.authorization;

        // Check whether token exists

        if (!authHeader) {

            return res.status(401).json({

                success: false,

                message: "No Token Provided"

            });

        }

        // Remove Bearer

        const token = authHeader.split(" ")[1];

        // Verify JWT

        const decoded = jwt.verify(

            token,

            process.env.JWT_SECRET

        );

        // Save logged in user id

        req.user = decoded;

        // Continue request

        next();

    }

    catch (error) {

        return res.status(401).json({

            success: false,

            message: "Invalid Token"

        });

    }

};

module.exports = protect;