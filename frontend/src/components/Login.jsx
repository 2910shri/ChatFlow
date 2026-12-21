import { useState } from "react";
import api from "../services/api";
import "../App.css";

function Login({ onLogin, onRegister }) {

    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleLogin = async (e) => {

        e.preventDefault();
        setError("");
        setLoading(true);

        try {

            const response = await api.post("/auth/login", {
                username,
                password
            });

            onLogin(response.data);

        } catch (err) {

            setError(
                err.response?.status === 401
                    ? "Invalid username or password"
                    : "Unable to login. Please try again."
            );

        } finally {

            setLoading(false);
        }
    };

    return (

        <div className="auth-card">

            <div className="auth-brand">

                <div className="auth-logo">💬</div>

                <h1>ChatFlow</h1>

                <p>Connect. Chat. Stay together.</p>

            </div>

            <div className="auth-heading">

                <h2>Welcome back</h2>

                <p>Sign in to continue your conversations.</p>

            </div>

            {error && (
                <div className="auth-error" role="alert">
                    {error}
                </div>
            )}

            <form
                className="auth-form"
                onSubmit={handleLogin}
            >

                <label htmlFor="username">Username</label>

                <input
                    id="username"
                    type="text"
                    placeholder="Enter your username"
                    value={username}
                    autoComplete="username"
                    onChange={e => setUsername(e.target.value)}
                    required
                />

                <label htmlFor="password">Password</label>

                <div className="password-wrapper">

                    <input
                        id="password"
                        type={showPassword ? "text" : "password"}
                        placeholder="Enter your password"
                        value={password}
                        autoComplete="current-password"
                        onChange={e => setPassword(e.target.value)}
                        required
                    />

                    <button
                        type="button"
                        className="password-toggle"
                        onClick={() =>
                            setShowPassword(!showPassword)
                        }
                    >
                        {showPassword ? "Hide" : "Show"}
                    </button>

                </div>

                <button
                    className="auth-submit"
                    type="submit"
                    disabled={loading}
                >

                    {loading ? "Signing in..." : "Sign In →"}

                </button>

            </form>

            <div className="auth-switch">

                <span>Don't have an account?</span>

                <button onClick={onRegister}>
                    Create account
                </button>

            </div>

            <div className="auth-footer">

                🔒 Protected by JWT authentication

            </div>

        </div>
    );
}

export default Login;