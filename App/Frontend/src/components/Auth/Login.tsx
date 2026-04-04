import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../../context/useAuth";
import "./Auth.css";

function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export default function Login() {
  const { login } = useAuth();
  const nav = useNavigate();
  const location = useLocation();
  const isNewUser = (location.state as any)?.newUser === true;
  

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);

    if (!email.trim()) return setFormError("Email is required.");
    if (!isValidEmail(email)) return setFormError("Enter a valid email.");
    if (!password.trim()) return setFormError("Password is required.");

    try {
      setLoading(true);
      const result = await login(email.trim(), password);

      if (!result.ok) {
        throw new Error(result.message);
      }

      if (isNewUser) {
        nav("/explore", { state: { showTour: true } });
      } else {
        nav("/");
      }
    } catch (err: any) {
      setFormError(err.message || "Login failed");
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
              {isNewUser ? "Account created!" : "Welcome back"}
            </div>
            <h1 className="auth-title">
              {isNewUser ? "Now log in to get started" : "Log in to EventHub"}
            </h1>
            <p className="p">
              {isNewUser
                ? "Your account is ready. Log in to start exploring events."
                : "Manage tickets, discover events, and stay organized."}
            </p>
          </div>

          <div className="auth-right">
            <form onSubmit={onSubmit}>

              <label className="label">Email</label>
              <input
                className="input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />

              <label className="label" style={{ marginTop: 12 }}>
                Password
              </label>
              <input
                type="password"
                className="input"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />

              {formError && <div className="error">{formError}</div>}

              <button
                className="btn btn-primary"
                type="submit"
                style={{ width: "100%", marginTop: 14 }}
                disabled={loading}
              >
                {loading ? "Logging in..." : "Login"}
              </button>

              <div className="auth-links">
                New here? <Link to="/register">Create an account</Link>
              </div>

            </form>
          </div>

        </div>
      </div>
    </div>
  );
}