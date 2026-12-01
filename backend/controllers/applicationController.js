
const mongoose = require("mongoose");
const Application = require("../models/Application");

// Helper to return Mongoose validation errors
const handleValidationError = (error, res) => {
    if (error.name === "ValidationError") {
        const messages = Object.values(error.errors).map(
            (err) => err.message
        );

        return res.status(400).json({
            message: messages.join(", ")
        });
    }

    if (error.name === "CastError") {
        return res.status(400).json({
            message: "Invalid application data"
        });
    }

    return res.status(500).json({
        message: "Server error"
    });
};


// Add a new job application
const addApplication = async (req, res) => {
    try {
        const {
            company,
            role,
            jobType,
            location,
            applicationDate,
            jobLink,
            status,
            notes,
            interviewDate
        } = req.body;

        // Validate required fields
        if (
            !company ||
            !company.trim() ||
            !role ||
            !role.trim()
        ) {
            return res.status(400).json({
                message: "Company and role are required"
            });
        }

        // Validate interview date
        if (status === "Interview" && !interviewDate) {
            return res.status(400).json({
                message: "Interview date is required"
            });
        }

        const application = await Application.create({
            userId: req.user.id,
            company,
            role,
            jobType,
            location,
            applicationDate,
            jobLink,
            status,
            notes,
            interviewDate
        });

        res.status(201).json({
            message: "Application added successfully",
            application
        });

    } catch (error) {
        return handleValidationError(error, res);
    }
};


// Get applications with search, filter, sorting and pagination
const getApplications = async (req, res) => {
    try {
        const {
            search,
            status,
            sort,
            page = 1,
            limit = 5
        } = req.query;

        // Validate pagination values
        const currentPage = Math.max(1, parseInt(page, 10) || 1);
        const pageSize = Math.min(
            50,
            Math.max(1, parseInt(limit, 10) || 5)
        );

        const skip = (currentPage - 1) * pageSize;

        // Always restrict results to the logged-in user
        const filter = {
            userId: req.user.id
        };

        // Filter by application status
        if (status && status !== "All") {
            filter.status = status;
        }

        // Search by company name or job role
        if (search && search.trim()) {
            const escapedSearch = search.trim().replace(
                /[.*+?^${}()|[\]\\]/g,
                "\\$&"
            );

            filter.$or = [
                {
                    company: {
                        $regex: escapedSearch,
                        $options: "i"
                    }
                },
                {
                    role: {
                        $regex: escapedSearch,
                        $options: "i"
                    }
                }
            ];
        }

        // Sort applications
        let sortOption = { createdAt: -1 };

        if (sort === "oldest") {
            sortOption = { applicationDate: 1 };
        } else if (sort === "newest") {
            sortOption = { applicationDate: -1 };
        } else if (sort === "company-asc") {
            sortOption = { company: 1 };
        } else if (sort === "company-desc") {
            sortOption = { company: -1 };
        }

        // Get total number of matching applications
        const totalApplications = await Application.countDocuments(filter);

        // Get only applications for the requested page
        const applications = await Application.find(filter)
            .sort(sortOption)
            .skip(skip)
            .limit(pageSize);

        const totalPages = Math.ceil(totalApplications / pageSize);

        res.status(200).json({
            count: totalApplications,
            currentPage,
            totalPages,
            pageSize,
            applications
        });

    } catch (error) {
        return handleValidationError(error, res);
    }
};


// Get a single application by ID
const getApplicationById = async (req, res) => {
    try {
        const { id } = req.params;

        // Validate MongoDB ID
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                message: "Invalid application ID"
            });
        }

        // Find application belonging to the logged-in user
        const application = await Application.findOne({
            _id: id,
            userId: req.user.id
        });

        if (!application) {
            return res.status(404).json({
                message: "Application not found"
            });
        }

        res.status(200).json({
            application
        });

    } catch (error) {
        return handleValidationError(error, res);
    }
};


// Update an application
const updateApplication = async (req, res) => {
    try {
        const updates = { ...req.body };

        // Do not allow changing ownership
        delete updates.userId;

        if (
            updates.company !== undefined &&
            !String(updates.company).trim()
        ) {
            return res.status(400).json({
                message: "Company name cannot be empty"
            });
        }

        if (
            updates.role !== undefined &&
            !String(updates.role).trim()
        ) {
            return res.status(400).json({
                message: "Job role cannot be empty"
            });
        }

        // Check existing application belongs to logged-in user
        const existingApplication = await Application.findOne({
            _id: req.params.id,
            userId: req.user.id
        });

        if (!existingApplication) {
            return res.status(404).json({
                message: "Application not found"
            });
        }

        const finalStatus = updates.status ?? existingApplication.status;

        const finalInterviewDate =
            updates.interviewDate !== undefined
                ? updates.interviewDate
                : existingApplication.interviewDate;

        if (finalStatus === "Interview" && !finalInterviewDate) {
            return res.status(400).json({
                message: "Interview date is required"
            });
        }

        const application = await Application.findOneAndUpdate(
            {
                _id: req.params.id,
                userId: req.user.id
            },
            updates,
            {
                new: true,
                runValidators: true
            }
        );

        res.status(200).json({
            message: "Application updated successfully",
            application
        });

    } catch (error) {
        return handleValidationError(error, res);
    }
};


// Delete an application
const deleteApplication = async (req, res) => {
    try {
        const application = await Application.findOneAndDelete({
            _id: req.params.id,
            userId: req.user.id
        });

        if (!application) {
            return res.status(404).json({
                message: "Application not found"
            });
        }

        res.status(200).json({
            message: "Application deleted successfully"
        });

    } catch (error) {
        return handleValidationError(error, res);
    }
};


// Export logged-in user's applications as CSV, optionally filtered by status
const exportApplicationsCSV = async (req, res) => {
    try {
        const { status } = req.query;

        // Allowed application statuses
        const allowedStatuses = [
            "Applied",
            "Assessment",
            "Interview",
            "Offer",
            "Rejected"
        ];

        // Validate selected status
        if (
            status &&
            status !== "All" &&
            !allowedStatuses.includes(status)
        ) {
            return res.status(400).json({
                message: "Invalid application status"
            });
        }

        // Fetch only applications belonging to the logged-in user
        const filter = {
            userId: req.user.id
        };

        // Apply status filter if a specific status is selected
        if (status && status !== "All") {
            filter.status = status;
        }

        const applications = await Application.find(filter)
            .sort({ applicationDate: -1 });

        // CSV columns
        const headers = [
            "Company",
            "Role",
            "Job Type",
            "Location",
            "Application Date",
            "Job Link",
            "Status",
            "Notes",
            "Assessment Date",
            "Interview Date"
        ];

        // Escape CSV values safely
        const escapeCSV = (value) => {
            if (value === null || value === undefined) {
                return '""';
            }

            const text = value instanceof Date
                ? value.toISOString().split("T")[0]
                : String(value);

            return `"${text.replace(/"/g, '""')}"`;
        };

        // Convert application records into CSV rows
        const rows = applications.map((application) => [
            application.company,
            application.role,
            application.jobType,
            application.location,
            application.applicationDate,
            application.jobLink,
            application.status,
            application.notes,
            application.assessmentDate,
            application.interviewDate
        ].map(escapeCSV).join(","));

        const csvContent = [
            headers.join(","),
            ...rows
        ].join("\n");

        // Generate filename based on selected status
        const filename = status && status !== "All"
            ? `${status.toLowerCase()}_applications.csv`
            : "jobtrack_applications.csv";

        // Send CSV file as a download
        res.setHeader("Content-Type", "text/csv; charset=utf-8");
        res.setHeader(
            "Content-Disposition",
            `attachment; filename="${filename}"`
        );

        // UTF-8 BOM helps Excel display characters correctly
        res.status(200).send("\uFEFF" + csvContent);

    } catch (error) {
        console.error("CSV export error:", error);

        res.status(500).json({
            message: "Unable to export applications"
        });
    }
};


module.exports = {
    addApplication,
    getApplications,
    getApplicationById,
    updateApplication,
    deleteApplication,
    exportApplicationsCSV
};
