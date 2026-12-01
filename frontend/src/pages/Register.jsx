
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
    BriefcaseBusiness,
    User,
    Mail,
    LockKeyhole,
    ShieldCheck
} from "lucide-react";
import API from "../services/api";
import { useAuth } from "../context/AuthContext";

function Register() {
    const navigate = useNavigate();
    const { login } = useAuth();

    const [formData, setFormData] = useState({
        name: "",
        email: "",
        password: "",
        confirmPassword: ""
    });

    const [errors, setErrors] = useState({});
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const validate = () => {
        const newErrors = {};

        if (formData.name.trim().length < 3) {
            newErrors.name = "Name must contain at least 3 characters";
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailRegex.test(formData.email.trim())) {
            newErrors.email = "Enter a valid email address";
        }

        const passwordRegex =
            /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#])[A-Za-z\d@$!%*?&#]{8,}$/;

        if (!passwordRegex.test(formData.password)) {
            newErrors.password =
                "Password must have 8 characters, uppercase, lowercase, number and special character";
        }

        if (formData.password !== formData.confirmPassword) {
            newErrors.confirmPassword = "Passwords do not match";
        }

        setErrors(newErrors);

        return Object.keys(newErrors).length === 0;
    };

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });

        setErrors({
            ...errors,
            [e.target.name]: ""
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        if (!validate()) return;

        setLoading(true);

        try {
            await API.post("/auth/register", {
                name: formData.name.trim(),
                email: formData.email.trim().toLowerCase(),
                password: formData.password
            });

            const response = await API.post("/auth/login", {
                email: formData.email.trim().toLowerCase(),
                password: formData.password
            });

            login(response.data.user, response.data.token);
            navigate("/dashboard");

        } catch (err) {
            setError(
                err.response?.data?.message || "Registration failed"
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-container">
            <div className="auth-card">
                <div className="auth-brand">
                    <div className="auth-brand-icon">
                        <BriefcaseBusiness size={25} />
                    </div>
                    <h1>JobTrack</h1>
                </div>

                <h2 className="auth-heading">Create Your Account</h2>

                <p className="auth-subtitle">
                    Start organizing and tracking your job applications.
                </p>

                {error && (
                    <div className="error-message">{error}</div>
                )}

                <form onSubmit={handleSubmit}>
                    <div className="auth-field">
                        <label>Full Name</label>

                        <div className="auth-input-wrapper">
                            <User size={18} />
                            <input
                                type="text"
                                name="name"
                                placeholder="Enter your name"
                                value={formData.name}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        {errors.name && (
                            <p className="field-error">{errors.name}</p>
                        )}
                    </div>

                    <div className="auth-field">
                        <label>Email Address</label>

                        <div className="auth-input-wrapper">
                            <Mail size={18} />
                            <input
                                type="email"
                                name="email"
                                placeholder="Enter your email"
                                value={formData.email}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        {errors.email && (
                            <p className="field-error">{errors.email}</p>
                        )}
                    </div>

                    <div className="auth-field">
                        <label>Password</label>

                        <div className="auth-input-wrapper">
                            <LockKeyhole size={18} />
                            <input
                                type="password"
                                name="password"
                                placeholder="Create a password"
                                value={formData.password}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        {errors.password && (
                            <p className="field-error">{errors.password}</p>
                        )}
                    </div>

                    <div className="auth-field">
                        <label>Confirm Password</label>

                        <div className="auth-input-wrapper">
                            <ShieldCheck size={18} />
                            <input
                                type="password"
                                name="confirmPassword"
                                placeholder="Confirm your password"
                                value={formData.confirmPassword}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        {errors.confirmPassword && (
                            <p className="field-error">
                                {errors.confirmPassword}
                            </p>
                        )}
                    </div>

                    <button
                        type="submit"
                        className="auth-submit-btn"
                        disabled={loading}
                    >
                        {loading ? "Creating Account..." : "Create Account"}
                    </button>
                </form>

                <p className="auth-footer">
                    Already have an account? <Link to="/login">Login</Link>
                </p>
            </div>
        </div>
    );
}

export default Register;
