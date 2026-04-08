import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { resetPassword } from "../../api/api";
import "./Auth.css";

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token") || "";
  const uid = searchParams.get("uid") || "";

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  // If no token/uid in URL, show an error state
  const invalidLink = !token || !uid;

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);

    if (!password.trim()) return setFormError("Password is required.");
    if (password.length < 8) return setFormError("Password must be at least 8 characters.");
    if (password !== confirmPassword) return setFormError("Passwords don't match.");

    try {
      setLoading(true);
      await resetPassword(uid, token, password);
      setDone(true);
    } catch (err: any) {
      setFormError(err.message || "Reset failed. The link may have expired.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="page-wrap">
      <div className="container">
        <div className="auth-shell card">

          <div className="auth-left">
            <div className="auth-badge">
              {done ? "All set!" : invalidLink ? "Invalid link" : "New password"}
            </div>
            <h1 className="auth-title">
              {done
                ? "Password updated"
                : invalidLink
                ? "This link isn't valid"
                : "Choose a new password"}
            </h1>
            <p className="p">
              {done
                ? "Your password has been reset. You can now log in with your new password."
                : invalidLink
                ? "This reset link is missing or expired. Request a new one."
                : "Enter your new password below. Make it at least 8 characters."}
            </p>
          </div>

          <div className="auth-right">
            {done ? (
              <div className="auth-success-state">
                <div className="auth-success-icon">✓</div>
                <Link
                  to="/login"
                  className="btn btn-primary"
                  style={{ width: "100%", marginTop: 18, textAlign: "center" }}
                >
                  Go to Login
                </Link>
              </div>
            ) : invalidLink ? (
              <div className="auth-success-state">
                <div className="auth-success-icon" style={{ background: "rgba(239,68,68,0.12)", color: "#fca5a5" }}>!</div>
                <Link
                  to="/forgot-password"
                  className="btn btn-primary"
                  style={{ width: "100%", marginTop: 18, textAlign: "center" }}
                >
                  Request new link
                </Link>
              </div>
            ) : (
              <form onSubmit={onSubmit}>

                <label className="label">New Password</label>
                <input
                  type="password"
                  className="input"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 8 characters"
                  autoFocus
                />

                <label className="label" style={{ marginTop: 12 }}>
                  Confirm Password
                </label>
                <input
                  type="password"
                  className="input"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter your password"
                />

                {formError && <div className="error">{formError}</div>}

                <button
                  className="btn btn-primary"
                  type="submit"
                  style={{ width: "100%", marginTop: 14 }}
                  disabled={loading}
                >
                  {loading ? "Resetting..." : "Reset password"}
                </button>

                <div className="auth-links">
                  <Link to="/login">Back to Login</Link>
                </div>

              </form>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}