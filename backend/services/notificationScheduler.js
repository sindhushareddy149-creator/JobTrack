
const cron = require("node-cron");
const Application = require("../models/Application");
const Notification = require("../models/Notification");

const checkAndCreateNotifications = async (io) => {
    try {
        console.log("Checking scheduled application notifications...");

        const today = new Date();

        const startOfDay = new Date(today);
        startOfDay.setHours(0, 0, 0, 0);

        const endOfDay = new Date(today);
        endOfDay.setHours(23, 59, 59, 999);

        const applications = await Application.find({
            $or: [
                { assessmentDate: { $gte: startOfDay, $lte: endOfDay } },
                { interviewDate: { $gte: startOfDay, $lte: endOfDay } }
            ]
        });

        for (const application of applications) {
            const events = [];

            if (
                application.assessmentDate &&
                application.assessmentDate >= startOfDay &&
                application.assessmentDate <= endOfDay
            ) {
                events.push({
                    type: "Assessment",
                    date: application.assessmentDate
                });
            }

            if (
                application.interviewDate &&
                application.interviewDate >= startOfDay &&
                application.interviewDate <= endOfDay
            ) {
                events.push({
                    type: "Interview",
                    date: application.interviewDate
                });
            }

            for (const event of events) {
                const notificationKey =
                    `${application._id}-${event.type}-${event.date.toISOString().split("T")[0]}`;

                const result = await Notification.updateOne(
                    { notificationKey },
                    {
                        $setOnInsert: {
                            userId: application.userId,
                            applicationId: application._id,
                            title: `${event.type} Reminder`,
                            message: `You have an ${event.type.toLowerCase()} scheduled today at ${application.company} for ${application.role}.`,
                            type: event.type,
                            scheduledDate: event.date,
                            isRead: false,
                            notificationKey
                        }
                    },
                    { upsert: true }
                );

                // Emit only when a new notification is created.
                if (result.upsertedCount > 0 && io) {
                    const notification = await Notification.findOne({
                        notificationKey
                    }).populate("applicationId", "company role");

                    io.to(`user:${application.userId}`).emit(
                        "newNotification",
                        notification
                    );

                    console.log("Real-time notification sent:", notificationKey);
                }
            }
        }

        console.log("Notification check completed.");
    } catch (error) {
        console.error("Notification scheduler error:", error);
    }
};

const startNotificationScheduler = (io) => {
    // Check once when the server starts.
    checkAndCreateNotifications(io);

    // Then check every day at midnight.
    cron.schedule("0 0 * * *", () => checkAndCreateNotifications(io));

    console.log("Notification scheduler started.");
};

module.exports = startNotificationScheduler;
module.exports.checkAndCreateNotifications = checkAndCreateNotifications;
