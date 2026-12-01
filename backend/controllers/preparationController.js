
const mongoose = require("mongoose");

const PreparationTask = require("../models/PreparationTask");
const Application = require("../models/Application");

// Add a preparation task
const addPreparationTask = async (req, res) => {
    try {
        const { applicationId } = req.params;
        const { title } = req.body;

        // Validate application ID
        if (!mongoose.Types.ObjectId.isValid(applicationId)) {
            return res.status(400).json({
                message: "Invalid application ID"
            });
        }

        // Validate task title
        if (!title || !title.trim()) {
            return res.status(400).json({
                message: "Task title is required"
            });
        }

        // Check that the application belongs to the logged-in user
        const application = await Application.findOne({
            _id: applicationId,
            userId: req.user.id
        });

        if (!application) {
            return res.status(404).json({
                message: "Application not found"
            });
        }

        const task = await PreparationTask.create({
            userId: req.user.id,
            applicationId,
            title: title.trim()
        });

        res.status(201).json({
            message: "Preparation task added successfully",
            task
        });

    } catch (error) {
        console.error("Add preparation task error:", error);

        res.status(500).json({
            message: "Server error"
        });
    }
};


// Get preparation tasks for one application
const getPreparationTasks = async (req, res) => {
    try {
        const { applicationId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(applicationId)) {
            return res.status(400).json({
                message: "Invalid application ID"
            });
        }

        // Verify application ownership
        const application = await Application.findOne({
            _id: applicationId,
            userId: req.user.id
        });

        if (!application) {
            return res.status(404).json({
                message: "Application not found"
            });
        }

        const tasks = await PreparationTask.find({
            applicationId,
            userId: req.user.id
        }).sort({ createdAt: 1 });

        res.status(200).json({
            count: tasks.length,
            tasks
        });

    } catch (error) {
        console.error("Get preparation tasks error:", error);

        res.status(500).json({
            message: "Server error"
        });
    }
};


// Update task completion status
const updatePreparationTask = async (req, res) => {
    try {
        const { taskId } = req.params;
        const { isCompleted } = req.body;

        if (!mongoose.Types.ObjectId.isValid(taskId)) {
            return res.status(400).json({
                message: "Invalid task ID"
            });
        }

        if (typeof isCompleted !== "boolean") {
            return res.status(400).json({
                message: "isCompleted must be true or false"
            });
        }

        const task = await PreparationTask.findOneAndUpdate(
            {
                _id: taskId,
                userId: req.user.id
            },
            {
                isCompleted
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!task) {
            return res.status(404).json({
                message: "Preparation task not found"
            });
        }

        res.status(200).json({
            message: "Preparation task updated successfully",
            task
        });

    } catch (error) {
        console.error("Update preparation task error:", error);

        res.status(500).json({
            message: "Server error"
        });
    }
};


// Delete a preparation task
const deletePreparationTask = async (req, res) => {
    try {
        const { taskId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(taskId)) {
            return res.status(400).json({
                message: "Invalid task ID"
            });
        }

        const task = await PreparationTask.findOneAndDelete({
            _id: taskId,
            userId: req.user.id
        });

        if (!task) {
            return res.status(404).json({
                message: "Preparation task not found"
            });
        }

        res.status(200).json({
            message: "Preparation task deleted successfully"
        });

    } catch (error) {
        console.error("Delete preparation task error:", error);

        res.status(500).json({
            message: "Server error"
        });
    }
};


module.exports = {
    addPreparationTask,
    getPreparationTasks,
    updatePreparationTask,
    deletePreparationTask
};
