
import { useState } from "react";
import {
    Bell,
    Check,
    CheckCheck,
    Trash2,
    ClipboardList
} from "lucide-react";

import { useSocket } from "../context/SocketContext";

function Notifications() {
    const {
        notifications,
        unreadCount,
        markAsRead,
        markAllAsRead,
        deleteNotification
    } = useSocket();

    const [filter, setFilter] = useState("All");

    const filteredNotifications = notifications.filter((notification) => {
        if (filter === "Unread") return !notification.isRead;
        if (filter === "Read") return notification.isRead;
        return true;
    });

    const readCount = notifications.length - unreadCount;

    const formatDate = (date) => {
        return new Date(date).toLocaleString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric",
            hour: "numeric",
            minute: "2-digit"
        });
    };

    return (
        <div className="notifications-page">
            <div className="notifications-page-header">
                <div>
                    <h1>Notifications</h1>
                    <p>Stay updated with your assessments and interviews.</p>
                </div>

                <div className="notifications-heading-icon">
                    <Bell size={25} />
                </div>
            </div>

            {/* Notification statistics */}
            <div className="notification-stats">
                <div className="notification-stat-card">
                    <span>Unread</span>
                    <h2>{unreadCount}</h2>
                </div>

                <div className="notification-stat-card">
                    <span>Read</span>
                    <h2>{readCount}</h2>
                </div>

                <div className="notification-stat-card">
                    <span>Total</span>
                    <h2>{notifications.length}</h2>
                </div>
            </div>

            {/* Notification list */}
            <div className="notifications-main-card">
                <div className="notifications-toolbar">
                    <div>
                        <h2>Your reminders</h2>
                        <p>Manage your application updates.</p>
                    </div>

                    {unreadCount > 0 && (
                        <button
                            className="mark-all-notifications"
                            onClick={markAllAsRead}
                        >
                            <CheckCheck size={17} />
                            Mark all as read
                        </button>
                    )}
                </div>

                {/* Filters */}
                <div className="notification-filters">
                    {["All", "Unread", "Read"].map((item) => (
                        <button
                            key={item}
                            className={
                                filter === item
                                    ? "notification-filter active"
                                    : "notification-filter"
                            }
                            onClick={() => setFilter(item)}
                        >
                            {item}
                        </button>
                    ))}
                </div>

                {/* Notifications */}
                <div className="notifications-page-list">
                    {filteredNotifications.length === 0 ? (
                        <div className="notifications-empty">
                            <ClipboardList size={42} />
                            <h3>No notifications found</h3>
                            <p>
                                {filter === "All"
                                    ? "You don't have any notifications yet."
                                    : `You don't have any ${filter.toLowerCase()} notifications.`}
                            </p>
                        </div>
                    ) : (
                        filteredNotifications.map((notification) => (
                            <div
                                key={notification._id}
                                className={`notification-card ${
                                    notification.isRead ? "read" : "unread"
                                }`}
                            >
                                <div className="notification-card-icon">
                                    <Bell size={21} />
                                </div>

                                <div className="notification-card-content">
                                    <div className="notification-card-title">
                                        <h3>{notification.title}</h3>

                                        <span
                                            className={
                                                notification.isRead
                                                    ? "notification-status read-status"
                                                    : "notification-status unread-status"
                                            }
                                        >
                                            {notification.isRead
                                                ? "Read"
                                                : "Unread"}
                                        </span>
                                    </div>

                                    <p>{notification.message}</p>

                                    {notification.applicationId && (
                                        <span className="notification-company">
                                            {notification.applicationId.company}
                                            {" · "}
                                            {notification.applicationId.role}
                                        </span>
                                    )}

                                    <small>
                                        {formatDate(notification.createdAt)}
                                    </small>
                                </div>

                                <div className="notification-card-actions">
                                    {!notification.isRead && (
                                        <button
                                            title="Mark as read"
                                            onClick={() =>
                                                markAsRead(notification._id)
                                            }
                                        >
                                            <Check size={18} />
                                        </button>
                                    )}

                                    <button
                                        title="Delete notification"
                                        onClick={() =>
                                            deleteNotification(notification._id)
                                        }
                                    >
                                        <Trash2 size={18} />
                                    </button>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
}

export default Notifications;
