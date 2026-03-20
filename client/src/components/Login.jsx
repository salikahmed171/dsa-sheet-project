import { useState } from "react";
import { useNavigate } from "react-router-dom";
import AuthLayout from "./AuthLayout";
import { loginUser, setAuthToken } from "../services/authApi";

function Login({ onAuthSuccess }) {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        email: "",
        password: "",
    });
    const [errorMessage, setErrorMessage] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);

    function handleInputChange(event) {
        const { name, value } = event.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    }

    async function handleSubmit(event) {
        event.preventDefault();
        setErrorMessage("");
        setIsSubmitting(true);

        try {
            const data = await loginUser(formData);
            setAuthToken(data.token);
            onAuthSuccess(data.user, data.token);
            navigate("/dashboard", { replace: true });
        } catch (error) {
            const message = error?.response?.data?.message || "Login failed. Please try again.";
            setErrorMessage(message);
        } finally {
            setIsSubmitting(false);
        }
    }

    return (
        <AuthLayout
            title="Welcome Back"
            subtitle="Login to continue your DSA progress"
            footerText="New here?"
            footerLink="/register"
            footerLinkLabel="Create account"
        >
            <form className="auth-form" onSubmit={handleSubmit}>
                <label className="field-label" htmlFor="email">
                    Email
                </label>
                <input
                    id="email"
                    name="email"
                    type="email"
                    placeholder="you@example.com"
                    value={formData.email}
                    onChange={handleInputChange}
                    required
                />

                <label className="field-label" htmlFor="password">
                    Password
                </label>
                <input
                    id="password"
                    name="password"
                    type="password"
                    placeholder="Enter password"
                    value={formData.password}
                    onChange={handleInputChange}
                    required
                />

                {errorMessage ? <p className="error-message">{errorMessage}</p> : null}

                <button className="primary-btn" type="submit" disabled={isSubmitting}>
                    {isSubmitting ? "Logging in..." : "Login"}
                </button>
            </form>
        </AuthLayout>
    );
}

export default Login;
