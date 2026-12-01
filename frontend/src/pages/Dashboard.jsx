
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
    Briefcase,
    ClipboardCheck,
    Users,
    Trophy,
    XCircle,
    FileText,
    ArrowRight
} from "lucide-react";

import {
    PieChart,
    Pie,
    Cell,
    Tooltip,
    Legend,
    ResponsiveContainer,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid
} from "recharts";

import API from "../services/api";

const CHART_COLORS = [
    "#6366f1",
    "#f59e0b",
    "#10b981",
    "#22c55e",
    "#ef4444"
];

function Dashboard() {
    const navigate = useNavigate();

    const [stats, setStats] = useState({
        totalApplications: 0,
        applied: 0,
        assessment: 0,
        interview: 0,
        offers: 0,
        rejected: 0,
        statusBreakdown: [],
        monthlyApplications: []
    });

    const [recentApplications, setRecentApplications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [recentLoading, setRecentLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const response = await API.get("/dashboard/stats");
                setStats(response.data);
            } catch (error) {
                console.error(
                    "Failed to fetch dashboard statistics",
                    error
                );
            } finally {
                setLoading(false);
            }
        };

        const fetchRecentApplications = async () => {
            try {
                const response = await API.get("/applications");

                setRecentApplications(
                    response.data.applications.slice(0, 5)
                );
            } catch (error) {
                console.error(
                    "Failed to fetch recent applications",
                    error
                );
            } finally {
                setRecentLoading(false);
            }
        };

        fetchStats();
        fetchRecentApplications();
    }, []);

    const cards = [
        {
            title: "Total Applications",
            value: stats.totalApplications,
            icon: Briefcase,
            color: "blue",
            description: "All applications",
            status: ""
        },
        {
            title: "Applied",
            value: stats.applied,
            icon: ClipboardCheck,
            color: "purple",
            description: "Applications submitted",
            status: "Applied"
        },
        {
            title: "Assessment",
            value: stats.assessment,
            icon: FileText,
            color: "orange",
            description: "Assessment stage",
            status: "Assessment"
        },
        {
            title: "Interviews",
            value: stats.interview,
            icon: Users,
            color: "green",
            description: "Interview stage",
            status: "Interview"
        },
        {
            title: "Offers",
            value: stats.offers,
            icon: Trophy,
            color: "success",
            description: "Offers received",
            status: "Offer"
        },
        {
            title: "Rejected",
            value: stats.rejected,
            icon: XCircle,
            color: "red",
            description: "Unsuccessful applications",
            status: "Rejected"
        }
    ];

    const handleCardClick = (status) => {
        if (status) {
            navigate(`/applications?status=${status}`);
        } else {
            navigate("/applications");
        }
    };

    const formatDate = (date) => {
        return new Date(date).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric"
        });
    };

    const getStatusClass = (status) => {
        return `status-badge status-${status.toLowerCase()}`;
    };

    return (
        <>
            <header className="dashboard-header">
                <div>
                    <p className="dashboard-eyebrow">OVERVIEW</p>
                    <h1>Dashboard</h1>
                    <p className="dashboard-subtitle">
                        Track your progress and stay on top of your job search.
                    </p>
                </div>
            </header>

            <section className="dashboard-section">
                <div className="section-heading">
                    <div>
                        <h2>Application Overview</h2>
                        <p>Here's how your job search is going.</p>
                    </div>
                </div>

                {loading ? (
                    <p className="dashboard-loading">
                        Loading statistics...
                    </p>
                ) : (
                    <>
                        <div className="stats-grid">
                            {cards.map((card) => {
                                const Icon = card.icon;

                                return (
                                    <button
                                        type="button"
                                        className="stat-card stat-card-clickable"
                                        key={card.title}
                                        onClick={() =>
                                            handleCardClick(card.status)
                                        }
                                        aria-label={`View ${card.title}`}
                                    >
                                        <div className={`stat-icon ${card.color}`}>
                                            <Icon size={23} />
                                        </div>

                                        <div className="stat-details">
                                            <p>{card.title}</p>
                                            <h2>{card.value}</h2>
                                            <span>{card.description}</span>
                                        </div>
                                    </button>
                                );
                            })}
                        </div>

                        <div className="dashboard-charts">
                            <section className="chart-card">
                                <h2>Applications by Status</h2>
                                <p>Distribution of your applications</p>

                                {stats.statusBreakdown?.some(
                                    item => item.count > 0
                                ) ? (
                                    <ResponsiveContainer
                                        width="100%"
                                        height={300}
                                    >
                                        <PieChart>
                                            <Pie
                                                data={stats.statusBreakdown}
                                                dataKey="count"
                                                nameKey="status"
                                                cx="50%"
                                                cy="50%"
                                                outerRadius={100}
                                                innerRadius={60}
                                                paddingAngle={3}
                                            >
                                                {stats.statusBreakdown.map(
                                                    (entry, index) => (
                                                        <Cell
                                                            key={entry.status}
                                                            fill={CHART_COLORS[index]}
                                                        />
                                                    )
                                                )}
                                            </Pie>
                                            <Tooltip />
                                            <Legend />
                                        </PieChart>
                                    </ResponsiveContainer>
                                ) : (
                                    <p>No application data available yet.</p>
                                )}
                            </section>

                            <section className="chart-card">
                                <h2>Applications Over Time</h2>
                                <p>Applications submitted in the last six months</p>

                                <ResponsiveContainer
                                    width="100%"
                                    height={300}
                                >
                                    <BarChart
                                        data={stats.monthlyApplications}
                                        margin={{
                                            top: 10,
                                            right: 10,
                                            left: 0,
                                            bottom: 5
                                        }}
                                    >
                                        <CartesianGrid strokeDasharray="3 3" />
                                        <XAxis dataKey="month" />
                                        <YAxis allowDecimals={false} />
                                        <Tooltip />
                                        <Bar
                                            dataKey="applications"
                                            fill="#6366f1"
                                            radius={[6, 6, 0, 0]}
                                        />
                                    </BarChart>
                                </ResponsiveContainer>
                            </section>
                        </div>
                    </>
                )}
            </section>

            <section className="recent-applications-section">
                <div className="section-heading">
                    <div>
                        <h2>Recent Applications</h2>
                        <p>Your latest five job applications.</p>
                    </div>

                    <button
                        type="button"
                        onClick={() => navigate("/applications")}
                    >
                        View All <ArrowRight size={16} />
                    </button>
                </div>

                {recentLoading ? (
                    <p>Loading recent applications...</p>
                ) : recentApplications.length === 0 ? (
                    <p>No applications added yet.</p>
                ) : (
                    <div className="recent-applications-list">
                        {recentApplications.map((application) => (
                            <div
                                className="recent-application-card"
                                key={application._id}
                            >
                                <div>
                                    <h3>{application.company}</h3>
                                    <p>{application.role}</p>
                                </div>

                                <span className={getStatusClass(application.status)}>
                                    {application.status}
                                </span>

                                <p className="recent-application-date">
                                    {formatDate(application.applicationDate)}
                                </p>
                            </div>
                        ))}
                    </div>
                )}
            </section>
        </>
    );
}

export default Dashboard;
