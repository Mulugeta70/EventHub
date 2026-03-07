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

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [userType, setUserType] = useState<"attendee" | "organizer">("attendee");

  const [company, setCompany] = useState("");
  const [website, setWebsite] = useState("");

  const [formError, setFormError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {

    e.preventDefault();
    setFormError(null);

    if (!firstName.trim()) return setFormError("First name is required.");
    if (!lastName.trim()) return setFormError("Last name is required.");
    if (!email.trim()) return setFormError("Email is required.");
    if (!isValidEmail(email)) return setFormError("Enter a valid email.");
    if (password.length < 4) return setFormError("Password must be at least 4 characters.");

    try {

      setLoading(true);

      const result = await register({
        first_name: firstName.trim(),
        last_name: lastName.trim(),
        email: email.trim(),
        password,
        user_type: userType,
        company: company.trim() || undefined,
        website: website.trim() || undefined
      });

      if (!result.ok) {
        throw new Error(result.message);
      }

      nav("/login");

    } catch (err: any) {

      setFormError(err.message || "Registration failed");

    } finally {

      setLoading(false);

    }
  }

  return (
    <div className="page-wrap">
      <div className="container">
        <div className="auth-shell card">

          <div className="auth-left">
            <div className="auth-badge">Create your account</div>
            <h1 className="auth-title">Join EventHub</h1>
            <p className="p">
              Discover events, register for tickets, or organize your own.
            </p>
          </div>

          <div className="auth-right">

            <form onSubmit={onSubmit}>

              <label className="label">First Name</label>
              <input
                className="input"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
              />

              <label className="label" style={{ marginTop: 12 }}>
                Last Name
              </label>
              <input
                className="input"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
              />

              <label className="label" style={{ marginTop: 12 }}>
                Email
              </label>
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

              <label className="label" style={{ marginTop: 12 }}>
                Account Type
              </label>

              <select
                className="input"
                value={userType}
                onChange={(e) =>
                  setUserType(e.target.value as "attendee" | "organizer")
                }
              >
                <option value="attendee">Attendee</option>
                <option value="organizer">Organizer</option>
              </select>

              {userType === "organizer" && (
                <>
                  <label className="label" style={{ marginTop: 12 }}>
                    Company
                  </label>
                  <input
                    className="input"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                  />

                  <label className="label" style={{ marginTop: 12 }}>
                    Website
                  </label>
                  <input
                    className="input"
                    value={website}
                    onChange={(e) => setWebsite(e.target.value)}
                  />
                </>
              )}

              {formError && <div className="error">{formError}</div>}

              <button
                className="btn btn-primary"
                type="submit"
                style={{ width: "100%", marginTop: 14 }}
                disabled={loading}
              >
                {loading ? "Creating account..." : "Create account"}
              </button>

              <div className="auth-links">
                Already have an account? <Link to="/login">Login</Link>
              </div>

            </form>

          </div>

        </div>
      </div>
    </div>
  );
}
