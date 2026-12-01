
import {
    createContext,
    useContext,
    useEffect,
    useState,
    useCallback
} from "react";

import { io } from "socket.io-client";
import { useAuth } from "./AuthContext";
import API from "../services/api";

const SocketContext = createContext(null);

export const SocketProvider = ({ children }) => {
    const { user } = useAuth();

    const [socket, setSocket] = useState(null);
    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);

    // Fetch existing notifications and unread count
    const fetchNotifications = useCallback(async () => {
        try {
            const [notificationsResponse, unreadResponse] =
                await Promise.all([
                    API.get("/notifications"),
                    API.get("/notifications/unread-count")
                ]);

            setNotifications(
                notificationsResponse.data.notifications || []
            );

            setUnreadCount(unreadResponse.data.count || 0);
        } catch (error) {
            console.error(
                "Error fetching notifications:",
                error.response?.data || error.message
            );
        }
    }, []);

    // Connect to Socket.IO and load notifications
    useEffect(() => {
        if (!user) {
            setSocket(null);
            setNotifications([]);
            setUnreadCount(0);
            return;
        }

        const token = localStorage.getItem("token");

        if (!token) {
            setSocket(null);
            return;
        }

        fetchNotifications();

        const newSocket = io("http://localhost:5000", {
            auth: {
                token
            }
        });

        setSocket(newSocket);

        newSocket.on("connect", () => {
            console.log("Connected to notification server");
        });

        // Receive new notifications instantly
        newSocket.on("newNotification", (notification) => {
            console.log("New notification received:", notification);

            setNotifications((previousNotifications) => {
                const alreadyExists = previousNotifications.some(
                    (item) => item._id === notification._id
                );

                if (alreadyExists) {
                    return previousNotifications;
                }

                return [notification, ...previousNotifications];
            });

            setUnreadCount((previousCount) => previousCount + 1);
        });

        newSocket.on("connect_error", (error) => {
            console.error("Socket connection error:", error.message);
        });

        return () => {
            newSocket.disconnect();
            setSocket(null);
        };
    }, [user, fetchNotifications]);

    // Mark one notification as read
    const markAsRead = async (notificationId) => {
        try {
            await API.put(`/notifications/${notificationId}/read`);

            setNotifications((previousNotifications) =>
                previousNotifications.map((notification) =>
                    notification._id === notificationId
                        ? { ...notification, isRead: true }
                        : notification
                )
            );

            setUnreadCount((previousCount) =>
                Math.max(0, previousCount - 1)
            );
        } catch (error) {
            console.error(
                "Error marking notification as read:",
                error.response?.data || error.message
            );
        }
    };

    // Mark all notifications as read
    const markAllAsRead = async () => {
        try {
            await API.put("/notifications/read-all");

            setNotifications((previousNotifications) =>
                previousNotifications.map((notification) => ({
                    ...notification,
                    isRead: true
                }))
            );

            setUnreadCount(0);
        } catch (error) {
            console.error(
                "Error marking all notifications as read:",
                error.response?.data || error.message
            );
        }
    };

    // Delete one notification
    const deleteNotification = async (notificationId) => {
        try {
            await API.delete(`/notifications/${notificationId}`);

            const notificationToDelete = notifications.find(
                (notification) => notification._id === notificationId
            );

            setNotifications((previousNotifications) =>
                previousNotifications.filter(
                    (notification) => notification._id !== notificationId
                )
            );

            if (notificationToDelete && !notificationToDelete.isRead) {
                setUnreadCount((previousCount) =>
                    Math.max(0, previousCount - 1)
                );
            }
        } catch (error) {
            console.error(
                "Error deleting notification:",
                error.response?.data || error.message
            );
        }
    };

    return (
        <SocketContext.Provider
            value={{
                socket,
                notifications,
                unreadCount,
                fetchNotifications,
                markAsRead,
                markAllAsRead,
                deleteNotification
            }}
        >
            {children}
        </SocketContext.Provider>
    );
};

export const useSocket = () => useContext(SocketContext);
