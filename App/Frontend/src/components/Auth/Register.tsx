




import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/useAuth";
import "./Auth.css";

/* -------------------------
   VALIDATION HELPERS
--------------------------*/

function isValidEmail(email: string) {
  return /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[A-Za-z]{2,}$/.test(email.trim());
}

function isValidName(name: string) {
  return /^[A-Za-z]{2,50}$/.test(name.trim());
}

function passwordChecks(password: string) {
  return {
    length: password.length >= 8,
    upper: /[A-Z]/.test(password),
    lower: /[a-z]/.test(password),
    number: /[0-9]/.test(password),
    special: /[!@#$%^&*(),.?":{}|<>]/.test(password)
  };
}

function isValidWebsite(url: string) {
  if (!url.trim()) return true;
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
}

/* -------------------------
   COMPONENT
--------------------------*/

export default function Register() {

  const { register } = useAuth();
  const nav = useNavigate();

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [userType, setUserType] = useState<"attendee" | "organizer">("attendee");

  const [company, setCompany] = useState("");
  const [website, setWebsite] = useState("");

  const [formError, setFormError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const [showPasswordRules, setShowPasswordRules] = useState(false);

  /* PASSWORD RULES */

  const pass = passwordChecks(password);

  const passwordsMatch =
    password.length > 0 && password === confirmPassword;

  async function onSubmit(e: React.FormEvent) {

    e.preventDefault();
    setFormError(null);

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

  const passwordStrength = Object.values(pass).filter(Boolean).length;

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

              {/* FIRST NAME */}

              <label className="label">First Name</label>
              <input
                className="input"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
              />

              {firstName && !isValidName(firstName) && (
                <div className="error">
                  Only letters allowed (2–50 characters)
                </div>
              )}

              {/* LAST NAME */}

              <label className="label" style={{ marginTop: 12 }}>
                Last Name
              </label>

              <input
                className="input"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
              />

              {lastName && !isValidName(lastName) && (
                <div className="error">
                  Only letters allowed (2–50 characters)
                </div>
              )}

              {/* EMAIL */}

              <label className="label" style={{ marginTop: 12 }}>
                Email
              </label>

              <input
                className="input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />

              {email && !isValidEmail(email) && (
                <div className="error">
                  Enter a valid email address
                </div>
              )}

              {/* PASSWORD */}

              <label className="label" style={{ marginTop: 12 }}>
                Password
              </label>

              <input
                type="password"
                className="input"
                value={password}
                onFocus={() => setShowPasswordRules(true)}
                onBlur={() => setShowPasswordRules(false)}
                onChange={(e) => setPassword(e.target.value)}
              />

              {/* SHOW RULES ONLY WHILE TYPING */}

              {showPasswordRules && (
                <>
                  <div className="password-strength">
                    <div
                      className="password-bar"
                      style={{ width: `${passwordStrength * 20}%` }}
                    />
                  </div>

                  <ul className="password-rules">
                    <li className={pass.length ? "valid" : ""}>8+ characters</li>
                    <li className={pass.upper ? "valid" : ""}>Uppercase letter</li>
                    <li className={pass.lower ? "valid" : ""}>Lowercase letter</li>
                    <li className={pass.number ? "valid" : ""}>Number</li>
                    <li className={pass.special ? "valid" : ""}>Special character</li>
                  </ul>
                </>
              )}

              {/* CONFIRM PASSWORD */}

              <label className="label" style={{ marginTop: 12 }}>
                Confirm Password
              </label>

              <input
                type="password"
                className="input"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />

              {confirmPassword && !passwordsMatch && (
                <div className="error">
                  Passwords do not match
                </div>
              )}

              {confirmPassword && passwordsMatch && (
                <div className="success">
                  Passwords match ✓
                </div>
              )}

              {/* ACCOUNT TYPE */}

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

              {/* ORGANIZER FIELDS */}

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

                  {website && !isValidWebsite(website) && (
                    <div className="error">
                      Enter a valid website URL
                    </div>
                  )}
                </>
              )}

              {formError && <div className="error">{formError}</div>}

              {/* SUBMIT */}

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