
const Application = require("../models/Application");
const mongoose = require("mongoose");

// Get dashboard statistics and chart data
const getDashboardStats = async (req, res) => {
    try {
        const userId = new mongoose.Types.ObjectId(req.user.id);

        // Get current month and previous 5 months
        const now = new Date();

        const startMonth = new Date(
            Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 5, 1)
        );

        // Aggregate status counts and monthly application counts
        const result = await Application.aggregate([
            {
                $match: {
                    userId
                }
            },
            {
                $facet: {
                    statusCounts: [
                        {
                            $group: {
                                _id: "$status",
                                count: { $sum: 1 }
                            }
                        }
                    ],
                    monthlyCounts: [
                        {
                            $match: {
                                applicationDate: { $gte: startMonth }
                            }
                        },
                        {
                            $group: {
                                _id: {
                                    year: { $year: "$applicationDate" },
                                    month: { $month: "$applicationDate" }
                                },
                                count: { $sum: 1 }
                            }
                        },
                        {
                            $sort: {
                                "_id.year": 1,
                                "_id.month": 1
                            }
                        }
                    ]
                }
            }
        ]);

        const statusCounts = result[0].statusCounts;
        const monthlyCounts = result[0].monthlyCounts;

        const getStatusCount = (status) => {
            const item = statusCounts.find(
                (entry) => entry._id === status
            );

            return item ? item.count : 0;
        };

        const applied = getStatusCount("Applied");
        const assessment = getStatusCount("Assessment");
        const interview = getStatusCount("Interview");
        const offers = getStatusCount("Offer");
        const rejected = getStatusCount("Rejected");

        const totalApplications = statusCounts.reduce(
            (total, item) => total + item.count,
            0
        );

        // Create six monthly entries, including months with zero applications
        const monthlyApplications = [];

        for (let i = 5; i >= 0; i--) {
            const date = new Date(
                Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - i, 1)
            );

            const year = date.getUTCFullYear();
            const month = date.getUTCMonth() + 1;

            const entry = monthlyCounts.find(
                (item) =>
                    item._id.year === year &&
                    item._id.month === month
            );

            monthlyApplications.push({
                month: date.toLocaleString("en-US", {
                    month: "short",
                    timeZone: "UTC"
                }),
                applications: entry ? entry.count : 0
            });
        }

        res.status(200).json({
            totalApplications,
            applied,
            assessment,
            interview,
            offers,
            rejected,

            statusBreakdown: [
                { status: "Applied", count: applied },
                { status: "Assessment", count: assessment },
                { status: "Interview", count: interview },
                { status: "Offer", count: offers },
                { status: "Rejected", count: rejected }
            ],

            monthlyApplications
        });

    } catch (error) {
        console.error("Dashboard statistics error:", error);

        res.status(500).json({
            message: "Server error",
            error: error.message
        });
    }
};

module.exports = {
    getDashboardStats
};

