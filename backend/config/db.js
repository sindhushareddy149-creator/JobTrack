const mongoose = require("mongoose");

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI, {
            serverSelectionTimeoutMS: 15000
        });

        console.log("MongoDB connected successfully");
    } catch (error) {
        console.error("MongoDB connection failed:");
        console.error(error);
        console.error("Error name:", error.name);
        console.error("Error code:", error.code);
        console.error("Error cause:", error.cause);

        process.exit(1);
    }
};

module.exports = connectDB;