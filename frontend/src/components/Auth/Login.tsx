import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/useAuth";
import "./Auth.css";

function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export default function Login() {
  const { login } = useAuth();
  const nav = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [formError, setFormError] = useState<string | null>(null);

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);

    if (!email.trim()) return setFormError("Email is required.");
    if (!isValidEmail(email)) return setFormError("Enter a valid email address.");
    if (!password.trim()) return setFormError("Password is required.");

    const res = login(email, password);
    if (!res.ok) return setFormError(res.message || "Invalid credentials.");

    nav("/");
  }

  return (
    <div className="page-wrap">
      <div className="container">
        <div className="auth-shell card">
          <div className="auth-left">
            <div className="auth-badge">Welcome back</div>
            <h1 className="auth-title">Log in to EventHub</h1>
            <p className="p">Manage tickets, discover events, and stay organized.</p>
          </div>

          <div className="auth-right">
            <form onSubmit={onSubmit}>
              <label className="label">Email</label>
              <input className="input" value={email} onChange={(e) => setEmail(e.target.value)} />

              <label className="label" style={{ marginTop: 12 }}>Password</label>
              <input className="input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />

              {formError && <div className="error">{formError}</div>}

              <button className="btn btn-primary" style={{ width: "100%", marginTop: 14 }} type="submit">
                Login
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