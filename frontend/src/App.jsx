
import { BrowserRouter, Routes, Route, Navigate, Outlet } from "react-router-dom";

import Notifications from "./pages/Notifications";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Applications from "./pages/Applications";
import Calendar from "./pages/Calendar";
import Navbar from "./components/Navbar";

import { AuthProvider, useAuth } from "./context/AuthContext";
import { SocketProvider } from "./context/SocketContext";

function ProtectedRoute() {
    const { user } = useAuth();

    return user ? <Outlet /> : <Navigate to="/login" replace />;
}

// Shared layout for all authenticated pages
function MainLayout() {
    return (
        <div className="app-layout">
            <Navbar />

            <main className="main-content">
                <Outlet />
            </main>
        </div>
    );
}

function AppRoutes() {
    const { user } = useAuth();

    return (
        <Routes>
            <Route
                path="/"
                element={<Navigate to={user ? "/dashboard" : "/login"} replace />}
            />

            <Route
                path="/login"
                element={user ? <Navigate to="/dashboard" replace /> : <Login />}
            />

            <Route
                path="/register"
                element={user ? <Navigate to="/dashboard" replace /> : <Register />}
            />

            {/* Protected routes with one shared sidebar */}
            <Route element={<ProtectedRoute />}>
                <Route element={<MainLayout />}>
                    <Route path="/dashboard" element={<Dashboard />} />
                    <Route path="/applications" element={<Applications />} />
                    <Route path="/calendar" element={<Calendar />} />
                    <Route path="/notifications" element={<Notifications />} />
                </Route>
            </Route>
        </Routes>
    );
}

function App() {
    return (
        <AuthProvider>
            <SocketProvider>
                <BrowserRouter>
                    <AppRoutes />
                </BrowserRouter>
            </SocketProvider>
        </AuthProvider>
    );
}

export default App;
