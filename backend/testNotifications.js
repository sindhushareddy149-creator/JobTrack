
require("dotenv").config();

const mongoose = require("mongoose");
const connectDB = require("./config/db");
const {
    checkAndCreateNotifications
} = require("./services/notificationScheduler");

const testNotifications = async () => {
    try {
        await connectDB();

        await checkAndCreateNotifications();

        console.log("Manual notification test completed.");
    } catch (error) {
        console.error("Test failed:", error.message);
    } finally {
        await mongoose.disconnect();
        process.exit(0);
    }
};

testNotifications();
