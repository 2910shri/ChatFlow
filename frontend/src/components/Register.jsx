import { useState } from "react";
import api from "../services/api";
import "../App.css";

function Register({ onBack }) {

    const [username, setUsername] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] =
        useState(false);

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState(false);


    // Password strength calculation
    const getPasswordStrength = () => {

        let score = 0;

        if (password.length >= 8) score++;

        if (password.length >= 12) score++;

        if (/[A-Z]/.test(password) &&
            /[a-z]/.test(password)) score++;

        if (/[0-9]/.test(password) &&
            /[^A-Za-z0-9]/.test(password)) score++;

        return score;
    };

    const strength = getPasswordStrength();

    const strengthLabels = [
        "Very weak",
        "Weak",
        "Fair",
        "Good",
        "Strong"
    ];

    const strengthColors = [
        "#ef4444",
        "#ef4444",
        "#f59e0b",
        "#84cc16",
        "#25d366"
    ];


    // Register user
    const handleRegister = async (e) => {

        e.preventDefault();

        setError("");

        if (!username.trim()) {

            setError("Please enter your username");

            return;
        }

        if (password.length < 8) {

            setError(
                "Password must contain at least 8 characters"
            );

            return;
        }

        if (password !== confirmPassword) {

            setError("Passwords do not match");

            return;
        }

        setLoading(true);

        try {

            await api.post("/auth/register", {

                username: username.trim(),

                email: email.trim(),

                password

            });

            setSuccess(true);

        } catch (err) {

            const status = err.response?.status;

            if (status === 409) {

                setError(
                    "Username or email already exists"
                );

            } else if (status === 400) {

                setError(
                    "Please enter valid registration details"
                );

            } else {

                setError(
                    "Registration failed. Please try again."
                );
            }

        } finally {

            setLoading(false);
        }
    };


    // Registration success screen
    if (success) {

        return (

            <div className="auth-card register-card">

                <div className="registration-success">

                    <div className="success-icon">

                        ✓

                    </div>

                    <h2>Account created!</h2>

                    <p>
                        Welcome to ChatFlow, {username.trim()}.
                        Your account has been created successfully.
                    </p>

                    <button
                        className="auth-submit"
                        onClick={onBack}
                    >

                        Continue to Sign In →

                    </button>

                </div>

            </div>
        );
    }


    // Registration interface
    return (

        <div className="auth-card register-card">

            <div className="auth-brand">

                <div className="auth-logo">💬</div>

                <h1>ChatFlow</h1>

                <p>Connect. Chat. Stay together.</p>

            </div>


            <div className="auth-heading">

                <h2>Create your account</h2>

                <p>
                    Join ChatFlow and start connecting.
                </p>

            </div>


            {error && (

                <div className="auth-error" role="alert">

                    {error}

                </div>
            )}


            <form
                className="auth-form"
                onSubmit={handleRegister}
            >

                {/* Username */}

                <label htmlFor="register-username">

                    Username

                </label>

                <input

                    id="register-username"

                    type="text"

                    placeholder="Enter your username"

                    value={username}

                    autoComplete="username"

                    onChange={e =>
                        setUsername(e.target.value)
                    }

                    required

                />


                {/* Email */}

                <label htmlFor="register-email">

                    Email address

                </label>

                <input

                    id="register-email"

                    type="email"

                    placeholder="Enter your email"

                    value={email}

                    autoComplete="email"

                    onChange={e =>
                        setEmail(e.target.value)
                    }

                    required

                />


                {/* Password */}

                <label htmlFor="register-password">

                    Password

                </label>

                <div className="password-wrapper">

                    <input

                        id="register-password"

                        type={
                            showPassword
                                ? "text"
                                : "password"
                        }

                        placeholder="Create a password"

                        value={password}

                        autoComplete="new-password"

                        minLength={8}

                        maxLength={72}

                        onChange={e =>
                            setPassword(e.target.value)
                        }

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


                {/* Password strength */}

                {password && (

                    <div className="password-strength">

                        <div className="strength-bars">

                            {[1, 2, 3, 4].map(level => (

                                <span

                                    key={level}

                                    style={{

                                        background:
                                            level <= strength

                                                ? strengthColors[strength]

                                                : "#394952"
                                    }}

                                />

                            ))}

                        </div>

                        <small

                            style={{
                                color: strengthColors[strength]
                            }}

                        >

                            Password strength: {
                                strengthLabels[strength]
                            }

                        </small>

                    </div>
                )}


                {/* Confirm password */}

                <label htmlFor="confirm-password">

                    Confirm password

                </label>

                <div className="password-wrapper">

                    <input

                        id="confirm-password"

                        type={
                            showConfirmPassword
                                ? "text"
                                : "password"
                        }

                        placeholder="Confirm your password"

                        value={confirmPassword}

                        autoComplete="new-password"

                        maxLength={72}

                        onChange={e =>
                            setConfirmPassword(e.target.value)
                        }

                        className={

                            confirmPassword

                                ? password === confirmPassword

                                    ? "password-match"

                                    : "password-mismatch"

                                : ""
                        }

                        required

                    />

                    <button

                        type="button"

                        className="password-toggle"

                        onClick={() =>
                            setShowConfirmPassword(
                                !showConfirmPassword
                            )
                        }

                    >

                        {showConfirmPassword ? "Hide" : "Show"}

                    </button>

                </div>


                {/* Password matching message */}

                {confirmPassword && (

                    <small className={

                        password === confirmPassword

                            ? "match-text"

                            : "mismatch-text"

                    }>

                        {password === confirmPassword

                            ? "✓ Passwords match"

                            : "Passwords do not match"}

                    </small>
                )}


                <button

                    type="submit"

                    className="auth-submit"

                    disabled={loading}

                >

                    {loading ? (

                        <span className="loading-content">

                            <span className="button-spinner" />

                            Creating account...

                        </span>

                    ) : (

                        "Create Account →"

                    )}

                </button>

            </form>


            <div className="auth-switch">

                <span>Already have an account?</span>

                <button
                    type="button"
                    onClick={onBack}
                >

                    Sign in

                </button>

            </div>


            <div className="auth-footer">

                🔒 Your privacy matters

            </div>

        </div>
    );
}

export default Register;