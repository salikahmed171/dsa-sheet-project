import { useState } from "react";
import { useNavigate } from "react-router-dom";
import AuthLayout from "./AuthLayout";
import { registerUser } from "../services/authApi";

function Register({ onAuthSuccess }) {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        password: "",
        confirmPassword: "",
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

        if (formData.password !== formData.confirmPassword) {
            setErrorMessage("Password and confirm password must match.");
            return;
        }

        setIsSubmitting(true);

        try {
            const data = await registerUser({
                name: formData.name,
                email: formData.email,
                password: formData.password,
            });

            navigate("/login", { replace: true });
        } catch (error) {
            const message = error?.response?.data?.message || "Registration failed. Please try again.";
            setErrorMessage(message);
        } finally {
            setIsSubmitting(false);
        }
    }

    return (
        <AuthLayout
            title="Create Account"
            subtitle="Start tracking your DSA preparation"
            footerText="Already have an account?"
            footerLink="/login"
            footerLinkLabel="Login"
        >
            <form className="auth-form" onSubmit={handleSubmit}>
                <label className="field-label" htmlFor="name">
                    Name
                </label>
                <input
                    id="name"
                    name="name"
                    type="text"
                    placeholder="Your name"
                    value={formData.name}
                    onChange={handleInputChange}
                    required
                />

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
                    placeholder="Minimum 8 characters"
                    value={formData.password}
                    onChange={handleInputChange}
                    minLength={8}
                    required
                />

                <label className="field-label" htmlFor="confirmPassword">
                    Confirm Password
                </label>
                <input
                    id="confirmPassword"
                    name="confirmPassword"
                    type="password"
                    placeholder="Re-enter password"
                    value={formData.confirmPassword}
                    onChange={handleInputChange}
                    required
                />

                {errorMessage ? <p className="error-message">{errorMessage}</p> : null}

                <button className="primary-btn" type="submit" disabled={isSubmitting}>
                    {isSubmitting ? "Creating account..." : "Register"}
                </button>
            </form>
        </AuthLayout>
    );
}

export default Register;
