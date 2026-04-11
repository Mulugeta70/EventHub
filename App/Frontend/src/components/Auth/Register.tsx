import { useState, useRef, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/useAuth";
import "./Auth.css";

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

const ACCOUNT_TYPES = [
  { value: "attendee", label: "Attendee" },
  { value: "organizer", label: "Organizer" },
] as const;

export default function Register() {

  const { register } = useAuth();
  const nav = useNavigate();

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [userType, setUserType] = useState<"" | "attendee" | "organizer">("");
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const [company, setCompany] = useState("");
  const [website, setWebsite] = useState("");

  const [formError, setFormError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [showPasswordRules, setShowPasswordRules] = useState(false);
  const [touched, setTouched] = useState(false);

  const pass = passwordChecks(password);

  const passwordsMatch =
    password.length > 0 && password === confirmPassword;

  // Close dropdown on outside click
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  async function onSubmit(e: React.FormEvent) {

    e.preventDefault();
    setFormError(null);
    setTouched(true);

    const valid =
      isValidName(firstName) &&
      isValidName(lastName) &&
      isValidEmail(email) &&
      pass.length && pass.upper && pass.lower && pass.number && pass.special &&
      passwordsMatch &&
      !!userType &&
      (userType !== "organizer" || !!company.trim()) &&
      isValidWebsite(website);

    if (!valid) return;

    try {

      setLoading(true);

      const result = await register({
        first_name: firstName.trim(),
        last_name: lastName.trim(),
        email: email.trim(),
        password,
        user_type: userType as "attendee" | "organizer",
        company: company.trim() || undefined,
        website: website.trim() || undefined
      });

      if (!result.ok) {
        throw new Error(result.message);
      }

      nav("/login", { state: { newUser: true } });

    } catch (err: any) {

      setFormError(err.message || "Registration failed");

    } finally {

      setLoading(false);

    }
  }

  const passwordStrength = Object.values(pass).filter(Boolean).length;
  const selectedType = ACCOUNT_TYPES.find((t) => t.value === userType);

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

              {touched && !isValidName(firstName) && (
                <div className="error">
                  First name is required
                </div>
              )}

              <label className="label" style={{ marginTop: 12 }}>
                Last Name
              </label>

              <input
                className="input"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
              />

              {touched && !isValidName(lastName) && (
                <div className="error">
                  Last name is required
                </div>
              )}

              <label className="label" style={{ marginTop: 12 }}>
                Email
              </label>

              <input
                className="input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />

              {(email || touched) && !isValidEmail(email) && (
                <div className="error">
                  Enter a valid email address
                </div>
              )}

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

              {(showPasswordRules || (touched && !password)) && (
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

              <label className="label" style={{ marginTop: 12 }}>
                Confirm Password
              </label>

              <input
                type="password"
                className="input"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />

              {(confirmPassword || touched) && !passwordsMatch && (
                <div className="error">
                  Passwords do not match
                </div>
              )}

              {confirmPassword && passwordsMatch && (
                <div className="success">
                  Passwords match ✓
                </div>
              )}

              <label className="label" style={{ marginTop: 12 }}>
                Account Type
              </label>

              {/* Custom dropdown */}
              <div className="type-dropdown" ref={dropdownRef}>
                <button
                  type="button"
                  className={`type-dropdown-trigger${dropdownOpen ? " open" : ""}`}
                  onClick={() => setDropdownOpen((v) => !v)}
                >
                  <span className="type-dropdown-value">
                    {selectedType ? (
                      selectedType.label
                    ) : (
                      <span className="type-dropdown-placeholder">Select account type</span>
                    )}
                  </span>

                  <svg
                    className={`type-dropdown-chevron${dropdownOpen ? " rotated" : ""}`}
                    width="16"
                    height="16"
                    viewBox="0 0 16 16"
                    fill="none"
                  >
                    <path
                      d="M4 6l4 4 4-4"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </button>

                {dropdownOpen && (
                  <div className="type-dropdown-menu">
                    {ACCOUNT_TYPES.map((t) => (
                      <button
                        key={t.value}
                        type="button"
                        className={`type-dropdown-item${userType === t.value ? " selected" : ""}`}
                        onClick={() => {
                          setUserType(t.value);
                          setDropdownOpen(false);
                        }}
                      >
                        <span className="type-dropdown-item-label">{t.label}</span>
                        {userType === t.value && (
                          <svg className="type-dropdown-check" width="14" height="14" viewBox="0 0 16 16" fill="none">
                            <path d="M3 8.5l3.5 3.5 6.5-7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                        )}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {touched && !userType && (
                <div className="error">
                  Please select an account type
                </div>
              )}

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

                  {touched && userType === "organizer" && !company.trim() && (
                    <div className="error">
                      Company name is required for organizers
                    </div>
                  )}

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