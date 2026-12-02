
/*
====================================================
Purpose:
Generate JWT token after successful login.

Token contains:
1. User ID
2. User Role

Need:
The user ID identifies the logged-in user.
The role identifies whether the user is normal
or an administrator.
====================================================
*/

const jwt = require("jsonwebtoken");

const generateToken = (id, role) => {

    return jwt.sign(

        {
            id,
            role
        },

        process.env.JWT_SECRET,

        {
            expiresIn: "7d"
        }

    );

};

module.exports = generateToken;
