
/*
====================================================
ADMIN MIDDLEWARE

Purpose:
Restrict access to admin-only backend routes.

How it works:
1. Check whether the user is logged in.
   (The protect middleware handles this separately.)
2. Check whether the logged-in user's role is admin.
3. Allow access if the role is admin.
4. Reject access for normal users.
====================================================
*/

const adminOnly = (req, res, next) => {

    try {

        // Check whether the logged-in user has admin role.
        if (req.user && req.user.role === "admin") {

            // Allow the request to continue.
            return next();

        }

        // Reject normal users.
        return res.status(403).json({
            success: false,
            message: "Access Denied. Admin privileges required."
        });

    } catch (error) {

        return res.status(500).json({
            success: false,
            message: "Admin authorization failed."
        });

    }

};

module.exports = adminOnly;
