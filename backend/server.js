
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const http = require("http");
const jwt = require("jsonwebtoken");
const { Server } = require("socket.io");

const connectDB = require("./config/db");

const authRoutes = require("./routes/authRoutes");
const applicationRoutes = require("./routes/applicationRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");
const notificationRoutes = require("./routes/notificationRoutes");
const preparationRoutes = require("./routes/preparationRoutes");

const notificationScheduler = require("./services/notificationScheduler");
const startNotificationScheduler = notificationScheduler;
const checkAndCreateNotifications =
    notificationScheduler.checkAndCreateNotifications;

const protect = require("./middleware/authMiddleware");

const app = express();

app.use(cors());
app.use(express.json());

// API routes
app.use("/api/auth", authRoutes);
app.use("/api/applications", applicationRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/preparation", preparationRoutes);

app.get("/", (req, res) => {
    res.send("JobTrack API is running!");
});

// Create HTTP server
const server = http.createServer(app);

// Attach Socket.IO
const io = new Server(server, {
    cors: {
        origin: "http://localhost:5173",
        methods: ["GET", "POST"]
    }
});

// Make io accessible to other backend modules
app.set("io", io);

// TEMPORARY: Test real-time notifications
app.post(
    "/api/test-notifications/run",
    protect,
    async (req, res) => {
        try {
            await checkAndCreateNotifications(io);

            res.json({
                message: "Notification check triggered successfully"
            });
        } catch (error) {
            console.error("Notification test failed:", error);

            res.status(500).json({
                message: "Notification test failed"
            });
        }
    }
);

// Authenticate Socket.IO connections using JWT
io.use((socket, next) => {
    try {
        const token = socket.handshake.auth.token;

        if (!token) {
            return next(new Error("Authentication token required"));
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        const userId = decoded.id || decoded.userId;

        if (!userId) {
            return next(new Error("Invalid authentication token"));
        }

        socket.userId = userId;

        next();
    } catch (error) {
        next(new Error("Invalid or expired token"));
    }
});

// Connect authenticated users to their own rooms
io.on("connection", (socket) => {
    const room = `user:${socket.userId}`;

    socket.join(room);

    console.log(`User connected to Socket.IO: ${socket.userId}`);

    socket.on("disconnect", () => {
        console.log(`User disconnected: ${socket.userId}`);
    });
});

// Start server
const startServer = async () => {
    try {
        await connectDB();

        const PORT = process.env.PORT || 5000;

        server.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
            console.log("Socket.IO server initialized.");

            startNotificationScheduler(io);
        });
    } catch (error) {
        console.error("Server startup failed:", error.message);
        process.exit(1);
    }
};

startServer();
