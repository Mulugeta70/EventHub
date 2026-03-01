import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/useAuth";
import "./Auth.css";

function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export default function Register() {
  const { register } = useAuth();
  const nav = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"user" | "organizer">("user");

  const [formError, setFormError] = useState<string | null>(null);

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);

    if (!name.trim()) return setFormError("Full name is required.");
    if (!email.trim()) return setFormError("Email is required.");
    if (!isValidEmail(email)) return setFormError("Enter a valid email address.");
    if (password.length < 4) return setFormError("Password must be at least 4 characters.");

    const res = register({
      id: crypto.randomUUID(),
      name,
      email,
      password,
      role,
    });

    if (!res.ok) return setFormError(res.message || "Could not create account.");

    nav("/login");
  }

  return (
    <div className="page-wrap">
      <div className="container">
        <div className="auth-shell card">
          <div className="auth-left">
            <div className="auth-badge">Create your account</div>
            <h1 className="auth-title">Join events in seconds</h1>
            <p className="p">Sign up to register, publish events, and explore what’s next.</p>
          </div>

          <div className="auth-right">
            <form onSubmit={onSubmit}>
              <label className="label">Full name</label>
              <input className="input" value={name} onChange={(e) => setName(e.target.value)} />

              <label className="label" style={{ marginTop: 12 }}>Email</label>
              <input className="input" value={email} onChange={(e) => setEmail(e.target.value)} />

              <label className="label" style={{ marginTop: 12 }}>Password</label>
              <input
                className="input"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />

              <label className="label" style={{ marginTop: 12 }}>Account Type</label>
              <select
                className="input"
                value={role}
                onChange={(e) => setRole(e.target.value as "user" | "organizer")}
              >
                <option value="user">User</option>
                <option value="organizer">Organizer</option>
              </select>

              {formError && <div className="error">{formError}</div>}

              <button className="btn btn-primary" style={{ width: "100%", marginTop: 14 }} type="submit">
                Create account
              </button>

              <div className="auth-links">
                By signing up you agree to our <Link to="/terms">Terms</Link> and{" "}
                <Link to="/privacy">Privacy Policy</Link>.
              </div>

              <div className="auth-links" style={{ marginTop: 10 }}>
                Already have an account? <Link to="/login">Login</Link>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}