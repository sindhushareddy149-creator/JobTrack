
const mongoose = require("mongoose");

const applicationSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        company: {
            type: String,
            required: [true, "Company name is required"],
            trim: true,
            validate: {
                validator: function (value) {
                    return value.length > 0;
                },
                message: "Company name cannot be empty"
            }
        },

        role: {
            type: String,
            required: [true, "Job role is required"],
            trim: true,
            validate: {
                validator: function (value) {
                    return value.length > 0;
                },
                message: "Job role cannot be empty"
            }
        },

        jobType: {
            type: String,
            enum: ["Internship", "Full-time", "Part-time", "Contract"],
            default: "Full-time"
        },

        location: {
            type: String,
            trim: true,
            default: "Not specified"
        },

        applicationDate: {
            type: Date,
            required: [true, "Application date is required"],
            default: Date.now
        },

        jobLink: {
            type: String,
            trim: true,
            validate: {
                validator: function (value) {
                    if (!value) return true;

                    try {
                        const url = new URL(value);
                        return ["http:", "https:"].includes(url.protocol);
                    } catch {
                        return false;
                    }
                },
                message: "Please enter a valid HTTP or HTTPS job link"
            }
        },

        status: {
            type: String,
            enum: [
                "Applied",
                "Assessment",
                "Interview",
                "Offer",
                "Rejected"
            ],
            default: "Applied"
        },

        notes: {
            type: String,
            trim: true
        },

        // Assessment date
        assessmentDate: {
            type: Date,
            default: null
        },

        // Interview date
        interviewDate: {
            type: Date,
            default: null,
            validate: {
                validator: function (value) {
                    if (this.status === "Interview") {
                        return value != null;
                    }
                    return true;
                },
                message: "Interview date is required when status is Interview"
            }
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("Application", applicationSchema);
