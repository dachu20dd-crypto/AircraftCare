
import { useState, type FormEvent } from "react";
import axios from "axios";
import "./Login.css";

interface LoginProps {
  onLogin: (user: {
    id: string;
    username: string;
    email: string;
    role: string;
  }) => void;
}

// Production Node.js API Gateway
const API_URL = "https://aircraftcare-gateway.onrender.com";

function Login({ onLogin }: LoginProps) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await axios.post(
        `${API_URL}/api/auth/login`,
        {
          username: username.trim(),
          password
        },
        {
          headers: {
            "Content-Type": "application/json"
          },
          timeout: 30000
        }
      );

      onLogin(response.data);

    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        if (err.response?.status === 401) {
          setError("Invalid username or password.");
        } else if (!err.response) {
          setError(
            "Unable to connect to the server. Please try again."
          );
        } else {
          setError(
            `Login failed (${err.response.status}). Please try again.`
          );
        }
      } else {
        setError("Something went wrong. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="sunset-login-page">
      <div className="sunset-login-image">
        <div className="sunset-image-overlay" />

        <div className="sunset-brand">
          <div className="sunset-brand-icon">✈</div>
          <div>
            <h1>AIRCRAFTCARE</h1>
            <span>AVIATION MANAGEMENT SYSTEM</span>
          </div>
        </div>

        <div className="sunset-hero-content">
          <span className="sunset-eyebrow">
            PRECISION • SAFETY • RELIABILITY
          </span>

          <h2>
            Excellence in
            <br />
            Every Flight.
          </h2>

          <p>
            Intelligent aircraft maintenance management.
            Monitor your fleet, manage maintenance and
            keep every operation on track.
          </p>

          <div className="sunset-feature">
            <span>✦</span>
            Advanced Fleet Management
          </div>

          <div className="sunset-feature">
            <span>✦</span>
            Real-Time Maintenance Monitoring
          </div>

          <div className="sunset-feature">
            <span>✦</span>
            Inspection & Flight Readiness
          </div>
        </div>

        <div className="sunset-image-footer">
          © 2026 AircraftCare. All rights reserved.
        </div>
      </div>

      <section className="sunset-login-side">
        <div className="sunset-login-card">
          <div className="sunset-mobile-logo">
            ✈ AIRCRAFTCARE
          </div>

          <div className="sunset-login-icon">✈</div>

          <span className="sunset-welcome-label">
            WELCOME ABOARD
          </span>

          <h2>Welcome Back</h2>

          <p className="sunset-login-description">
            Sign in to access your aviation workspace.
          </p>

          <form onSubmit={handleLogin}>
            <label htmlFor="username">Username</label>

            <div className="sunset-input-group">
              <span>♙</span>

              <input
                id="username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter your username"
                autoComplete="username"
                required
              />
            </div>

            <label htmlFor="password">Password</label>

            <div className="sunset-input-group">
              <span>♙</span>

              <input
                id="password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                autoComplete="current-password"
                required
              />

              <button
                type="button"
                className="sunset-password-toggle"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={
                  showPassword ? "Hide password" : "Show password"
                }
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>

            {error && (
              <div className="sunset-login-error">
                {error}
              </div>
            )}

            <button
              type="submit"
              className="sunset-signin-button"
              disabled={loading}
            >
              {loading ? "Signing in..." : "Sign In"}
              <span>→</span>
            </button>
          </form>

          <div className="sunset-security-note">
            <span>🔒</span>
            Secure access to your workspace
          </div>

          <div className="sunset-login-bottom">
            AIRCRAFTCARE • FLIGHT OPERATIONS
          </div>
        </div>
      </section>
    </main>
  );
}

export default Login;
