import { useState } from "react";
import { api } from "../api/client.js";
import { useAuth } from "../context/useAuth.js";
import { useNavigate, Link } from "react-router-dom";
export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const { login } = useAuth();

  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    if (!email.trim() || !password.trim()) {
      setError("Please enter your email and password.");
      return;
    }

    try {
      setSubmitting(true);
      const res = await api("/api/auth/login", {
        method: "POST",
        body: { email: email.trim(), password },
      });
      login(res.token, res.user);
      navigate("/dashboard");
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }
  return (
    <main className="auth-page">
      <section className="auth-showcase" aria-label="Job Tracker introduction">
        <div className="brand-mark" aria-hidden="true">
          <span>J</span>
        </div>

        <div className="showcase-copy">
          <p className="eyebrow">Your next chapter starts here</p>
          <h1>
            Turn your job search into <em>momentum.</em>
          </h1>
          <p className="showcase-description">
            Keep every application, interview, and opportunity moving forward—in
            one calm, focused workspace.
          </p>
        </div>

        <div className="showcase-footer">
          <div className="avatar-stack" aria-hidden="true">
            <span>ML</span>
            <span>AS</span>
            <span>JW</span>
          </div>
          <p>Join thousands building what’s next.</p>
        </div>
      </section>

      <section className="auth-panel">
        <div className="auth-card">
          <div className="mobile-brand" aria-hidden="true">
            <div className="brand-mark">
              <span>J</span>
            </div>
            <span>
              job<span>tracker</span>
            </span>
          </div>

          <div className="form-heading">
            <p className="eyebrow">Welcome back</p>
            <h2>Sign in to your workspace</h2>
            <p>Pick up right where you left off.</p>
          </div>

          <form className="login-form" onSubmit={handleSubmit}>
            <label htmlFor="email">Email address</label>
            <div className="input-wrap">
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
                <path
                  d="M4 6.5h16v11H4z"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinejoin="round"
                />
                <path
                  d="m4.5 7 7.5 6 7.5-6"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <input
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                id="email"
                name="email"
                type="email"
                placeholder="you@example.com"
                autoComplete="email"
              />
            </div>

            <div className="label-row">
              <label htmlFor="password">Password</label>
              <a href="#forgot-password">Forgot password?</a>
            </div>
            <div className="input-wrap">
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
                <rect
                  x="5"
                  y="10"
                  width="14"
                  height="10"
                  rx="2"
                  stroke="currentColor"
                  strokeWidth="1.7"
                />
                <path
                  d="M8 10V7.5a4 4 0 0 1 8 0V10"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                />
              </svg>
              <input
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                autoComplete="current-password"
              />
              <button
                className="password-toggle"
                type="button"
                aria-label="Show password"
                title={showPassword ? "hide password" : "show password"}
                onClick={() => setShowPassword((prev) => !prev)}
              >
                <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
                  <path
                    d="M3.5 12s3.1-5 8.5-5 8.5 5 8.5 5-3.1 5-8.5 5-8.5-5-8.5-5Z"
                    stroke="currentColor"
                    strokeWidth="1.7"
                  />
                  <circle
                    cx="12"
                    cy="12"
                    r="2"
                    stroke="currentColor"
                    strokeWidth="1.7"
                  />
                </svg>
              </button>
            </div>

            {error && (
              <p className="form-error" role="alert">
                {error}
              </p>
            )}

            <button
              className="submit-button"
              type="submit"
              disabled={submitting}
            >
              Sign in <span aria-hidden="true">→</span>
            </button>
          </form>

          <p className="signup-prompt">
            New to Job Tracker? <Link to="/register">Create an account</Link>
          </p>

          <div className="secure-note">
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
              <path
                d="M12 3.5 19 6v5.4c0 4.4-3 7.7-7 9.1-4-1.4-7-4.7-7-9.1V6l7-2.5Z"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinejoin="round"
              />
              <path
                d="m9 12 2 2 4-4"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span>Your data is private and secure</span>
          </div>
        </div>
      </section>
    </main>
  );
}
