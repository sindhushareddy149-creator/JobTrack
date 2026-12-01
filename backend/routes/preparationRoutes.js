
const express = require("express");

const router = express.Router();

const {
    addPreparationTask,
    getPreparationTasks,
    updatePreparationTask,
    deletePreparationTask
} = require("../controllers/preparationController");

const protect = require("../middleware/authMiddleware");

// Add a task to an application
router.post(
    "/:applicationId",
    protect,
    addPreparationTask
);

// Get all tasks for an application
router.get(
    "/:applicationId",
    protect,
    getPreparationTasks
);

// Update task completion status
router.patch(
    "/task/:taskId",
    protect,
    updatePreparationTask
);

// Delete a preparation task
router.delete(
    "/task/:taskId",
    protect,
    deletePreparationTask
);

module.exports = router;
