
/*
Purpose:
Connect Node.js application with MongoDB Atlas.
*/

// Import Mongoose
const mongoose = require("mongoose");

// Import DNS module
const dns = require("dns");

// Use Cloudflare DNS for MongoDB SRV lookup
dns.setServers(["1.1.1.1", "1.0.0.1"]);

const connectDB = async () => {

    try {

        // Connect to MongoDB
        await mongoose.connect(process.env.MONGO_URI);

        console.log("MongoDB Connected Successfully");

    } catch (error) {

        console.log("Database Connection Error:", error.message);

        throw error;
    }

};

module.exports = connectDB;
