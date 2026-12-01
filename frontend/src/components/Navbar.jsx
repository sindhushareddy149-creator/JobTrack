
import { NavLink, useNavigate } from "react-router-dom";

import { useAuth } from "../context/AuthContext";
import { useSocket } from "../context/SocketContext";

import {
    LayoutDashboard,
    Briefcase,
    LogOut,
    BriefcaseBusiness,
    UserCircle,
    Bell,
    CalendarDays
} from "lucide-react";

function Navbar() {
    const { user, logout } = useAuth();
    const { unreadCount } = useSocket();

    const navigate = useNavigate();

    const handleLogout = () => {
        const confirmLogout = window.confirm(
            "Are you sure you want to logout?"
        );

        if (confirmLogout) {
            logout();
            navigate("/login");
        }
    };

    return (
        <aside className="sidebar">
            <div className="sidebar-brand">
                <div className="brand-icon">
                    <BriefcaseBusiness size={23} />
                </div>

                <h2 className="logo">JobTrack</h2>
            </div>

            <div className="sidebar-menu">
                <p className="menu-label">MENU</p>

                <nav>
                    <NavLink
                        to="/dashboard"
                        className={({ isActive }) =>
                            isActive ? "nav-link active" : "nav-link"
                        }
                    >
                        <LayoutDashboard size={20} />
                        <span>Dashboard</span>
                    </NavLink>

                    <NavLink
                        to="/applications"
                        className={({ isActive }) =>
                            isActive ? "nav-link active" : "nav-link"
                        }
                    >
                        <Briefcase size={20} />
                        <span>Applications</span>
                    </NavLink>

                    <NavLink
                        to="/calendar"
                        className={({ isActive }) =>
                            isActive ? "nav-link active" : "nav-link"
                        }
                    >
                        <CalendarDays size={20} />
                        <span>Calendar</span>
                    </NavLink>

                    <NavLink
                        to="/notifications"
                        className={({ isActive }) =>
                            isActive ? "nav-link active" : "nav-link"
                        }
                    >
                        <Bell size={20} />
                        <span>Notifications</span>

                        {unreadCount > 0 && (
                            <span className="sidebar-notification-badge">
                                {unreadCount > 99 ? "99+" : unreadCount}
                            </span>
                        )}
                    </NavLink>
                </nav>
            </div>

            <div className="sidebar-bottom">
                <div className="user-profile">
                    <div className="user-avatar">
                        <UserCircle size={25} />
                    </div>

                    <div className="user-details">
                        <p className="user-name">
                            {user?.name || "User"}
                        </p>

                        <span>JobTrack Account</span>
                    </div>
                </div>

                <button
                    onClick={handleLogout}
                    className="logout-btn"
                >
                    <LogOut size={18} />
                    <span>Logout</span>
                </button>
            </div>
        </aside>
    );
}

export default Navbar;
