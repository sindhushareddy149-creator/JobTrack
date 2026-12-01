
const express = require("express");
const router = express.Router();

const {
    addApplication,
    getApplications,
    getApplicationById,
    updateApplication,
    deleteApplication,
    exportApplicationsCSV
} = require("../controllers/applicationController");

const protect = require("../middleware/authMiddleware");

// Get all applications
router.get("/", protect, getApplications);

// Add a new application
router.post("/", protect, addApplication);

// Export applications as CSV
router.get("/export/csv", protect, exportApplicationsCSV);

// Get a single application by ID
router.get("/:id", protect, getApplicationById);

// Update an application
router.put("/:id", protect, updateApplication);

// Delete an application
router.delete("/:id", protect, deleteApplication);

module.exports = router;
