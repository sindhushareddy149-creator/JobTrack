
import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
    Pencil,
    Trash2,
    Plus,
    X,
    Search,
    ClipboardCheck,
    Download
} from "lucide-react";
import API from "../services/api";

const initialForm = {
    company: "",
    role: "",
    jobType: "Full-time",
    location: "",
    applicationDate: new Date().toISOString().split("T")[0],
    jobLink: "",
    status: "Applied",
    notes: "",
    assessmentDate: "",
    interviewDate: ""
};

const validStatuses = [
    "All",
    "Applied",
    "Assessment",
    "Interview",
    "Offer",
    "Rejected"
];

const pageSizeOptions = [5, 10, 15, 20];

function Applications() {
    const [applications, setApplications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [showForm, setShowForm] = useState(false);
    const [formData, setFormData] = useState(initialForm);
    const [saving, setSaving] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [errors, setErrors] = useState({});

    // Search, filter and sorting
    const [search, setSearch] = useState("");
    const [searchParams, setSearchParams] = useSearchParams();
    const [sortOrder, setSortOrder] = useState("newest");

    // Pagination
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(5);
    const [totalPages, setTotalPages] = useState(1);
    const [totalApplications, setTotalApplications] = useState(0);
    const [refreshKey, setRefreshKey] = useState(0);

    // Preparation checklist states
    const [showChecklist, setShowChecklist] = useState(false);
    const [selectedApplication, setSelectedApplication] = useState(null);
    const [preparationTasks, setPreparationTasks] = useState([]);
    const [taskTitle, setTaskTitle] = useState("");
    const [loadingTasks, setLoadingTasks] = useState(false);
    const [savingTask, setSavingTask] = useState(false);
    const [checklistError, setChecklistError] = useState("");
    const [updatingTaskId, setUpdatingTaskId] = useState(null);
    const [deletingTaskId, setDeletingTaskId] = useState(null);

    // CSV export state
    const [exportingCSV, setExportingCSV] = useState(false);

    const requestedStatus = searchParams.get("status");
    const editId = searchParams.get("edit");

    const statusFilter = validStatuses.includes(requestedStatus)
        ? requestedStatus
        : "All";

    // Fetch applications from backend
    const fetchApplications = useCallback(async () => {
        try {
            setError("");
            setLoading(true);

            const response = await API.get("/applications", {
                params: {
                    search: search.trim(),
                    status: statusFilter,
                    sort: sortOrder,
                    page: currentPage,
                    limit: pageSize
                }
            });

            setApplications(response.data.applications || []);
            setTotalPages(response.data.totalPages || 1);
            setTotalApplications(response.data.count || 0);

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Failed to load applications"
            );
        } finally {
            setLoading(false);
        }
    }, [search, statusFilter, sortOrder, currentPage, pageSize]);

    // Fetch whenever search, filter, sort, page or page size changes
    useEffect(() => {
        const timer = setTimeout(() => {
            fetchApplications();
        }, 400);

        return () => clearTimeout(timer);
    }, [fetchApplications, refreshKey]);

    // Reset to page 1 when search, filter, sorting or page size changes
    useEffect(() => {
        setCurrentPage(1);
    }, [search, statusFilter, sortOrder, pageSize]);

    // Handle form input changes
    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value
        }));

        setErrors((prev) => ({
            ...prev,
            [name]: ""
        }));
    };

    // Validate application form
    const validateForm = () => {
        const newErrors = {};

        if (!formData.company.trim()) {
            newErrors.company = "Company name is required";
        }

        if (!formData.role.trim()) {
            newErrors.role = "Job role is required";
        }

        if (!formData.applicationDate) {
            newErrors.applicationDate = "Application date is required";
        }

        if (formData.jobLink.trim()) {
            try {
                const url = new URL(formData.jobLink.trim());

                if (!["http:", "https:"].includes(url.protocol)) {
                    newErrors.jobLink =
                        "Enter a valid HTTP or HTTPS URL";
                }
            } catch {
                newErrors.jobLink = "Enter a valid URL";
            }
        }

        if (
            formData.status === "Interview" &&
            !formData.interviewDate
        ) {
            newErrors.interviewDate = "Interview date is required";
        }

        setErrors(newErrors);

        return Object.keys(newErrors).length === 0;
    };

    // Add or update application
    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        if (!validateForm()) return;

        setSaving(true);

        try {
            const cleanedFormData = {
                ...formData,
                company: formData.company.trim(),
                role: formData.role.trim(),
                jobLink: formData.jobLink.trim(),
                location: formData.location.trim(),
                notes: formData.notes.trim()
            };

            if (editingId) {
                await API.put(
                    `/applications/${editingId}`,
                    cleanedFormData
                );
            } else {
                await API.post("/applications", cleanedFormData);
            }

            setShowForm(false);
            setFormData(initialForm);
            setEditingId(null);
            setErrors({});

            if (!editingId) {
                setCurrentPage(1);
            }

            setRefreshKey((prev) => prev + 1);

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Failed to save application"
            );
        } finally {
            setSaving(false);
        }
    };

    // Edit application
    const handleEdit = (application) => {
        setFormData({
            company: application.company || "",
            role: application.role || "",
            jobType: application.jobType || "Full-time",
            location: application.location || "",
            applicationDate: application.applicationDate
                ? new Date(application.applicationDate)
                    .toISOString()
                    .split("T")[0]
                : "",
            jobLink: application.jobLink || "",
            status: application.status || "Applied",
            notes: application.notes || "",
            assessmentDate: application.assessmentDate
                ? new Date(application.assessmentDate)
                    .toISOString()
                    .split("T")[0]
                : "",
            interviewDate: application.interviewDate
                ? new Date(application.interviewDate)
                    .toISOString()
                    .split("T")[0]
                : ""
        });

        setEditingId(application._id);
        setErrors({});
        setError("");
        setShowForm(true);
    };

    // Open edit popup from calendar URL
    useEffect(() => {
        if (!editId) return;

        let cancelled = false;

        const openApplication = async () => {
            try {
                setError("");

                const response = await API.get(
                    `/applications/${editId}`
                );

                if (cancelled) return;

                const application =
                    response.data.application || response.data;

                handleEdit(application);

            } catch (err) {
                if (!cancelled) {
                    setError(
                        err.response?.data?.message ||
                        "Unable to open the selected application"
                    );
                }
            } finally {
                if (!cancelled) {
                    const updatedParams = new URLSearchParams(searchParams);
                    updatedParams.delete("edit");

                    setSearchParams(updatedParams, { replace: true });
                }
            }
        };

        openApplication();

        return () => {
            cancelled = true;
        };
    }, [editId]);

    // Delete application
    const handleDelete = async (id) => {
        if (
            !window.confirm(
                "Are you sure you want to delete this application?"
            )
        ) {
            return;
        }

        try {
            await API.delete(`/applications/${id}`);

            if (applications.length === 1 && currentPage > 1) {
                setCurrentPage((prev) => prev - 1);
            } else {
                setRefreshKey((prev) => prev + 1);
            }

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Failed to delete application"
            );
        }
    };

    // Open add application form
    const openAddForm = () => {
        setFormData({
            ...initialForm,
            applicationDate: new Date().toISOString().split("T")[0]
        });

        setEditingId(null);
        setErrors({});
        setError("");
        setShowForm(true);
    };

    // Handle status filter
    const handleStatusFilterChange = (e) => {
        const value = e.target.value;

        if (value === "All") {
            setSearchParams({});
        } else {
            setSearchParams({ status: value });
        }
    };

    // Pagination controls
    const handlePreviousPage = () => {
        setCurrentPage((prev) => Math.max(prev - 1, 1));
    };

    const handleNextPage = () => {
        setCurrentPage((prev) => Math.min(prev + 1, totalPages));
    };

    // Export applications as CSV based on selected status
    const handleExportCSV = async () => {
        try {
            setExportingCSV(true);
            setError("");

            const response = await API.get("/applications/export/csv", {
                params: {
                    status: statusFilter
                },
                responseType: "blob"
            });

            const blob = new Blob(
                [response.data],
                { type: "text/csv;charset=utf-8;" }
            );

            const downloadUrl = window.URL.createObjectURL(blob);

            const link = document.createElement("a");
            link.href = downloadUrl;

            const filename = statusFilter === "All"
                ? "jobtrack_applications.csv"
                : `${statusFilter.toLowerCase()}_applications.csv`;

            link.setAttribute("download", filename);

            document.body.appendChild(link);
            link.click();
            link.remove();

            window.URL.revokeObjectURL(downloadUrl);

        } catch (err) {
            setError(
                "Failed to export CSV. Please try again."
            );
        } finally {
            setExportingCSV(false);
        }
    };

    // Open checklist for a specific application
    const openChecklist = async (application) => {
        setSelectedApplication(application);
        setShowChecklist(true);
        setPreparationTasks([]);
        setTaskTitle("");
        setChecklistError("");
        setLoadingTasks(true);

        try {
            const response = await API.get(
                `/preparation/${application._id}`
            );

            setPreparationTasks(response.data.tasks || []);
        } catch (err) {
            setChecklistError(
                err.response?.data?.message ||
                "Failed to load checklist"
            );
        } finally {
            setLoadingTasks(false);
        }
    };

    // Close checklist
    const closeChecklist = () => {
        setShowChecklist(false);
        setSelectedApplication(null);
        setPreparationTasks([]);
        setTaskTitle("");
        setChecklistError("");
    };

    // Add a preparation task
    const handleAddPreparationTask = async (e) => {
        e.preventDefault();

        const trimmedTitle = taskTitle.trim();

        if (!trimmedTitle || !selectedApplication) return;

        setSavingTask(true);
        setChecklistError("");

        try {
            const response = await API.post(
                `/preparation/${selectedApplication._id}`,
                { title: trimmedTitle }
            );

            setPreparationTasks((previousTasks) => [
                ...previousTasks,
                response.data.task
            ]);

            setTaskTitle("");
        } catch (err) {
            setChecklistError(
                err.response?.data?.message ||
                "Failed to add task"
            );
        } finally {
            setSavingTask(false);
        }
    };

    // Mark a task completed or incomplete
    const handleTogglePreparationTask = async (task) => {
        setUpdatingTaskId(task._id);
        setChecklistError("");

        try {
            const response = await API.patch(
                `/preparation/task/${task._id}`,
                { isCompleted: !task.isCompleted }
            );

            setPreparationTasks((previousTasks) =>
                previousTasks.map((item) =>
                    item._id === task._id ? response.data.task : item
                )
            );
        } catch (err) {
            setChecklistError(
                err.response?.data?.message ||
                "Failed to update task"
            );
        } finally {
            setUpdatingTaskId(null);
        }
    };

    // Delete a preparation task
    const handleDeletePreparationTask = async (taskId) => {
        setDeletingTaskId(taskId);
        setChecklistError("");

        try {
            await API.delete(`/preparation/task/${taskId}`);

            setPreparationTasks((previousTasks) =>
                previousTasks.filter((task) => task._id !== taskId)
            );
        } catch (err) {
            setChecklistError(
                err.response?.data?.message ||
                "Failed to delete task"
            );
        } finally {
            setDeletingTaskId(null);
        }
    };

    const completedTasks = preparationTasks.filter(
        (task) => task.isCompleted
    ).length;

    const totalTasks = preparationTasks.length;

    const completionPercentage = totalTasks > 0
        ? (completedTasks / totalTasks) * 100
        : 0;

    return (
        <>
            <div className="applications-header">
                <div>
                    <h1>My Applications</h1>
                    <p>
                        Manage and track all your job applications.
                    </p>
                </div>

                <div className="applications-header-actions">
                    <button
                        className="export-btn"
                        onClick={handleExportCSV}
                        disabled={exportingCSV}
                        type="button"
                    >
                        <Download size={18} />
                        {exportingCSV ? "Exporting..." : "Export CSV"}
                    </button>

                    <button
                        className="add-btn"
                        onClick={openAddForm}
                        type="button"
                    >
                        <Plus size={18} />
                        Add Application
                    </button>
                </div>
            </div>

            {error && (
                <p className="error-message">{error}</p>
            )}

            {/* Search and Filter Controls */}
            <div className="filter-bar">
                <div className="search-box">
                    <Search size={18} />

                    <input
                        type="text"
                        placeholder="Search company or role..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>

                <select
                    value={statusFilter}
                    onChange={handleStatusFilterChange}
                >
                    <option value="All">All Statuses</option>
                    <option value="Applied">Applied</option>
                    <option value="Assessment">Assessment</option>
                    <option value="Interview">Interview</option>
                    <option value="Offer">Offer</option>
                    <option value="Rejected">Rejected</option>
                </select>

                <select
                    value={sortOrder}
                    onChange={(e) => setSortOrder(e.target.value)}
                >
                    <option value="newest">Newest First</option>
                    <option value="oldest">Oldest First</option>
                </select>
            </div>

            {/* Add/Edit Application Form */}
            {showForm && (
                <div className="modal-overlay">
                    <div className="application-form-card">
                        <div className="form-heading">
                            <h2>
                                {editingId
                                    ? "Edit Application"
                                    : "Add Application"}
                            </h2>

                            <button
                                className="close-btn"
                                onClick={() => {
                                    setShowForm(false);
                                    setEditingId(null);
                                }}
                                type="button"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit}>
                            <div className="form-grid">
                                <div className="form-group">
                                    <label>Company *</label>
                                    <input
                                        name="company"
                                        value={formData.company}
                                        onChange={handleChange}
                                        placeholder="Company name"
                                        required
                                    />
                                    {errors.company && (
                                        <p className="field-error">
                                            {errors.company}
                                        </p>
                                    )}
                                </div>

                                <div className="form-group">
                                    <label>Job Role *</label>
                                    <input
                                        name="role"
                                        value={formData.role}
                                        onChange={handleChange}
                                        placeholder="e.g. Software Engineer"
                                        required
                                    />
                                    {errors.role && (
                                        <p className="field-error">
                                            {errors.role}
                                        </p>
                                    )}
                                </div>

                                <div className="form-group">
                                    <label>Job Type</label>
                                    <select
                                        name="jobType"
                                        value={formData.jobType}
                                        onChange={handleChange}
                                    >
                                        <option>Full-time</option>
                                        <option>Internship</option>
                                        <option>Part-time</option>
                                        <option>Contract</option>
                                    </select>
                                </div>

                                <div className="form-group">
                                    <label>Location</label>
                                    <input
                                        name="location"
                                        value={formData.location}
                                        onChange={handleChange}
                                        placeholder="e.g. Hyderabad"
                                    />
                                </div>

                                <div className="form-group">
                                    <label>Application Date *</label>
                                    <input
                                        type="date"
                                        name="applicationDate"
                                        value={formData.applicationDate}
                                        onChange={handleChange}
                                        required
                                    />
                                    {errors.applicationDate && (
                                        <p className="field-error">
                                            {errors.applicationDate}
                                        </p>
                                    )}
                                </div>

                                <div className="form-group">
                                    <label>Status</label>
                                    <select
                                        name="status"
                                        value={formData.status}
                                        onChange={handleChange}
                                    >
                                        <option>Applied</option>
                                        <option>Assessment</option>
                                        <option>Interview</option>
                                        <option>Offer</option>
                                        <option>Rejected</option>
                                    </select>
                                </div>

                                <div className="form-group">
                                    <label>Job Link</label>
                                    <input
                                        type="url"
                                        name="jobLink"
                                        value={formData.jobLink}
                                        onChange={handleChange}
                                        placeholder="https://..."
                                    />
                                    {errors.jobLink && (
                                        <p className="field-error">
                                            {errors.jobLink}
                                        </p>
                                    )}
                                </div>

                                <div className="form-group">
                                    <label>Assessment Date</label>
                                    <input
                                        type="date"
                                        name="assessmentDate"
                                        value={formData.assessmentDate}
                                        onChange={handleChange}
                                    />
                                </div>

                                <div className="form-group">
                                    <label>Interview Date</label>
                                    <input
                                        type="date"
                                        name="interviewDate"
                                        value={formData.interviewDate}
                                        onChange={handleChange}
                                    />
                                    {errors.interviewDate && (
                                        <p className="field-error">
                                            {errors.interviewDate}
                                        </p>
                                    )}
                                </div>

                                <div className="form-group full-width">
                                    <label>Notes</label>
                                    <textarea
                                        name="notes"
                                        value={formData.notes}
                                        onChange={handleChange}
                                        placeholder="Add notes..."
                                        rows="3"
                                    />
                                </div>
                            </div>

                            <div className="form-actions">
                                <button
                                    type="button"
                                    className="cancel-btn"
                                    onClick={() => {
                                        setShowForm(false);
                                        setErrors({});
                                        setEditingId(null);
                                    }}
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="save-btn"
                                    disabled={saving}
                                >
                                    {saving
                                        ? "Saving..."
                                        : editingId
                                            ? "Update Application"
                                            : "Save Application"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Preparation Checklist Modal */}
            {showChecklist && selectedApplication && (
                <div className="modal-overlay">
                    <div
                        className="checklist-modal-card"
                        style={{
                            background: "#fff",
                            padding: "25px",
                            borderRadius: "12px",
                            width: "100%",
                            maxWidth: "550px",
                            maxHeight: "85vh",
                            overflowY: "auto"
                        }}
                    >
                        <div className="checklist-heading">
                            <div>
                                <h2>Preparation Checklist</h2>
                                <p>
                                    {selectedApplication.company} –{" "}
                                    {selectedApplication.role}
                                </p>
                            </div>

                            <button
                                className="close-btn"
                                type="button"
                                onClick={closeChecklist}
                                title="Close checklist"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        {/* Completion progress */}
                        <div className="checklist-progress">
                            <div className="checklist-progress-info">
                                <strong>Progress</strong>
                                <span>
                                    {completedTasks} / {totalTasks} completed
                                </span>
                            </div>

                            <div className="checklist-progress-track">
                                <div
                                    className="checklist-progress-fill"
                                    style={{
                                        width: `${completionPercentage}%`
                                    }}
                                />
                            </div>
                        </div>

                        {/* Add task form */}
                        <form
                            className="checklist-add-form"
                            onSubmit={handleAddPreparationTask}
                        >
                            <input
                                type="text"
                                value={taskTitle}
                                onChange={(e) =>
                                    setTaskTitle(e.target.value)
                                }
                                placeholder="Enter a preparation task..."
                                maxLength={150}
                                required
                            />

                            <button
                                type="submit"
                                className="save-btn"
                                disabled={savingTask || !taskTitle.trim()}
                            >
                                <Plus size={17} />
                                {savingTask ? "Adding..." : "Add"}
                            </button>
                        </form>

                        {checklistError && (
                            <p className="error-message">
                                {checklistError}
                            </p>
                        )}

                        {/* Task list */}
                        {loadingTasks ? (
                            <p>Loading tasks...</p>
                        ) : preparationTasks.length === 0 ? (
                            <div className="checklist-empty">
                                <ClipboardCheck size={32} />
                                <p>No preparation tasks yet.</p>
                                <span>
                                    Add your first task above!
                                </span>
                            </div>
                        ) : (
                            <div className="checklist-task-list">
                                {preparationTasks.map((task) => (
                                    <div
                                        className="checklist-task"
                                        key={task._id}
                                    >
                                        <label className="checklist-task-label">
                                            <input
                                                type="checkbox"
                                                checked={task.isCompleted}
                                                disabled={
                                                    updatingTaskId === task._id
                                                }
                                                onChange={() =>
                                                    handleTogglePreparationTask(
                                                        task
                                                    )
                                                }
                                            />

                                            <span
                                                className={
                                                    task.isCompleted
                                                        ? "completed-task"
                                                        : ""
                                                }
                                            >
                                                {task.title}
                                            </span>
                                        </label>

                                        <button
                                            type="button"
                                            className="delete-btn"
                                            title="Delete task"
                                            disabled={
                                                deletingTaskId === task._id
                                            }
                                            onClick={() =>
                                                handleDeletePreparationTask(
                                                    task._id
                                                )
                                            }
                                        >
                                            <Trash2 size={17} />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* Applications Table */}
            {loading ? (
                <p>Loading applications...</p>
            ) : applications.length === 0 ? (
                <div className="empty-state">
                    <h2>
                        {search || statusFilter !== "All"
                            ? "No matching applications"
                            : "No applications yet"}
                    </h2>

                    <p>
                        {search || statusFilter !== "All"
                            ? "Try changing your search or filter."
                            : "Your job applications will appear here."}
                    </p>
                </div>
            ) : (
                <>
                    <div className="table-container">
                        <table className="applications-table">
                            <thead>
                                <tr>
                                    <th>Company</th>
                                    <th>Role</th>
                                    <th>Job Type</th>
                                    <th>Location</th>
                                    <th>Applied Date</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>

                            <tbody>
                                {applications.map((application) => (
                                    <tr key={application._id}>
                                        <td>{application.company}</td>
                                        <td>{application.role}</td>
                                        <td>{application.jobType || "-"}</td>
                                        <td>{application.location || "-"}</td>
                                        <td>
                                            {application.applicationDate
                                                ? new Date(
                                                    application.applicationDate
                                                ).toLocaleDateString()
                                                : "-"}
                                        </td>
                                        <td>
                                            <span
                                                className={`status-badge ${application.status?.toLowerCase()}`}
                                            >
                                                {application.status}
                                            </span>
                                        </td>
                                        <td>
                                            <div className="action-buttons">
                                                <button
                                                    className="checklist-btn"
                                                    title="Preparation Checklist"
                                                    onClick={() =>
                                                        openChecklist(application)
                                                    }
                                                >
                                                    <ClipboardCheck size={17} />
                                                    <span>Checklist</span>
                                                </button>

                                                <button
                                                    className="edit-btn"
                                                    title="Edit"
                                                    onClick={() =>
                                                        handleEdit(application)
                                                    }
                                                >
                                                    <Pencil size={17} />
                                                </button>

                                                <button
                                                    className="delete-btn"
                                                    title="Delete"
                                                    onClick={() =>
                                                        handleDelete(application._id)
                                                    }
                                                >
                                                    <Trash2 size={17} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination */}
                    <div className="pagination">
                        <div className="page-size-selector">
                            <label htmlFor="pageSize">
                                Rows per page:
                            </label>

                            <select
                                id="pageSize"
                                value={pageSize}
                                onChange={(e) =>
                                    setPageSize(Number(e.target.value))
                                }
                            >
                                {pageSizeOptions.map((size) => (
                                    <option key={size} value={size}>
                                        {size}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <p>
                            Showing{" "}
                            {totalApplications === 0
                                ? 0
                                : (currentPage - 1) * pageSize + 1}
                            {"–"}
                            {Math.min(
                                currentPage * pageSize,
                                totalApplications
                            )}
                            {" "}of {totalApplications} applications
                        </p>

                        <div className="pagination-controls">
                            <button
                                onClick={handlePreviousPage}
                                disabled={currentPage === 1 || loading}
                            >
                                Previous
                            </button>

                            <span>
                                Page {currentPage} of {totalPages}
                            </span>

                            <button
                                onClick={handleNextPage}
                                disabled={
                                    currentPage === totalPages || loading
                                }
                            >
                                Next
                            </button>
                        </div>
                    </div>
                </>
            )}
        </>
    );
}

export default Applications;
