
const mongoose = require("mongoose");

const preparationTaskSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        applicationId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Application",
            required: true
        },

        title: {
            type: String,
            required: [true, "Task title is required"],
            trim: true
        },

        isCompleted: {
            type: Boolean,
            default: false
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model(
    "PreparationTask",
    preparationTaskSchema
);
