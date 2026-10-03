import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../api/client.js";
import { useAuth } from "../context/useAuth.js";

function FieldIcon({ type }) {
  if (type === "user") {
    return (
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
        <circle
          cx="12"
          cy="8"
          r="3.25"
          stroke="currentColor"
          strokeWidth="1.7"
        />
        <path
          d="M5.5 19.5a6.5 6.5 0 0 1 13 0"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  if (type === "email") {
    return (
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
    );
  }

  return (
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
  );
}

function PasswordField({
  id,
  label,
  placeholder,
  value,
  onChange,
  type,
  minLength,
  showPassword,
  onToggle,
}) {
  return (
    <div className="register-field">
      <label htmlFor={id}>{label}</label>
      <div className="input-wrap">
        <FieldIcon type="password" />
        <input
          id={id}
          name={id}
          type={type}
          minLength={minLength}
          placeholder={placeholder}
          autoComplete="new-password"
          value={value}
          onChange={onChange}
        />
        <button
          className="password-toggle"
          type="button"
          aria-label={`${showPassword ? "Hide" : "Show"} ${label.toLowerCase()}`}
          title={`${showPassword ? "Hide" : "Show"} ${label.toLowerCase()}`}
          onClick={onToggle}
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
    </div>
  );
}

export default function RegisterPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState(null);
  const [toast, setToast] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  function showToast(message) {
    setToast({ message });
  }

  useEffect(() => {
    if (!toast) return undefined;
    const timeout = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timeout);
  }, [toast]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    const normalizedName = name.trim();
    const normalizedEmail = email.trim().toLowerCase();
    if (normalizedName.length < 2 || normalizedName.length > 100) {
      const message = "Name must be between 2 and 100 characters.";
      setError(message);
      showToast(message);
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      const message = "Please provide a valid email address.";
      setError(message);
      showToast(message);
      return;
    }
    if (password.length < 8) {
      const message = "Password must be at least 8 characters.";
      setError(message);
      showToast(message);
      return;
    }
    if (password !== confirmPassword) {
      const message = "Passwords do not match.";
      setError(message);
      showToast(message);
      return;
    }

    try {
      setIsSubmitting(true);
      const res = await api("/api/auth/register", {
        method: "POST",
        body: { name: normalizedName, email: normalizedEmail, password },
      });
      if (res.token) {
        login(res.token, res.user);
        navigate("/dashboard");
      } else {
        setError(
          "Registration succeeded, but no session token was returned. Please sign in.",
        );
      }
    } catch (err) {
      setError(err.message);
      showToast(err.message);
    } finally {
      setIsSubmitting(false);
    }
  }
  return (
    <main className="auth-page register-page">
      <section className="auth-showcase" aria-label="Job Tracker introduction">
        <div className="brand-mark" aria-hidden="true">
          <span>J</span>
        </div>

        <div className="showcase-copy">
          <p className="eyebrow">A clearer path forward</p>
          <h1>
            Make your next move <em>your best one.</em>
          </h1>
          <p className="showcase-description">
            Build a job search that feels organized, intentional, and a little
            more like you.
          </p>
        </div>

        <div className="showcase-footer">
          <div className="mini-stat" aria-hidden="true">
            <strong>01</strong>
            <span>workspace</span>
          </div>
          <p>Everything you need to move forward.</p>
        </div>
      </section>

      <section className="auth-panel">
        <div className="auth-card register-card">
          <div className="mobile-brand" aria-hidden="true">
            <div className="brand-mark">
              <span>J</span>
            </div>
            <span>
              job<span>tracker</span>
            </span>
          </div>

          <div className="form-heading">
            <p className="eyebrow">Start fresh</p>
            <h2>Create your workspace</h2>
            <p>Set up your account and take the next step.</p>
          </div>

          <form className="login-form register-form" onSubmit={handleSubmit}>
            <div className="register-field">
              <label htmlFor="name">Full name</label>
              <div className="input-wrap">
                <FieldIcon type="user" />
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  id="name"
                  name="name"
                  type="text"
                  placeholder="Alex Morgan"
                  maxLength={100}
                  autoComplete="name"
                />
              </div>
            </div>

            <div className="register-field">
              <label htmlFor="register-email">Email address</label>
              <div className="input-wrap">
                <FieldIcon type="email" />
                <input
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  id="register-email"
                  name="email"
                  type="email"
                  placeholder="you@example.com"
                  maxLength={255}
                  autoComplete="email"
                />
              </div>
            </div>

            <PasswordField
              id="register-password"
              label="Password"
              placeholder="Create a password"
              value={password}
              type={showPassword ? "text" : "password"}
              minLength={8}
              showPassword={showPassword}
              onToggle={() => setShowPassword((prev) => !prev)}
              onChange={(e) => setPassword(e.target.value)}
            />
            <PasswordField
              id="confirm-password"
              label="Confirm password"
              placeholder="Repeat your password"
              value={confirmPassword}
              type={showConfirmPassword ? "text" : "password"}
              minLength={8}
              showPassword={showConfirmPassword}
              onToggle={() => setShowConfirmPassword((prev) => !prev)}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />

            <label className="terms-check">
              <input type="checkbox" required />
              <span>
                I agree to the <a href="#terms">Terms of Service</a> and{" "}
                <a href="#privacy">Privacy Policy</a>.
              </span>
            </label>

            {error && (
              <p className="form-error" role="alert">
                {error}
              </p>
            )}

            <button
              className="submit-button"
              type="submit"
              disabled={isSubmitting}
            >
              {isSubmitting ? "Creating account..." : "Create account"}
              {!isSubmitting && <span aria-hidden="true">→</span>}
            </button>
          </form>

          <p className="signup-prompt">
            Already have an account? <Link to="/login">Sign in</Link>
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
      {toast && <div className="toast toast-error" role="status"><span>!</span>{toast.message}<button onClick={() => setToast(null)} aria-label="Dismiss notification">×</button></div>}
    </main>
  );
}
