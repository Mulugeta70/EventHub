// import { useState } from "react";
// import { Link } from "react-router-dom";
// import { requestPasswordReset } from "../../api/api";
// import "./Auth.css";

// function isValidEmail(email: string) {
//   return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
// }

// export default function ForgotPassword() {
//   const [email, setEmail] = useState("");
//   const [formError, setFormError] = useState<string | null>(null);
//   const [loading, setLoading] = useState(false);
//   const [sent, setSent] = useState(false);

//   async function onSubmit(e: React.FormEvent) {
//     e.preventDefault();
//     setFormError(null);

//     if (!email.trim()) return setFormError("Email is required.");
//     if (!isValidEmail(email)) return setFormError("Enter a valid email.");

//     try {
//       setLoading(true);
//       await requestPasswordReset(email.trim());
//       setSent(true);
//     } catch (err: any) {
//       setFormError(err.message || "Something went wrong. Try again.");
//     } finally {
//       setLoading(false);
//     }
//   }

//   return (
//     <div className="page-wrap">
//       <div className="container">
//         <div className="auth-shell card">

//           <div className="auth-left">
//             <div className="auth-badge">
//               {sent ? "Check your inbox" : "Forgot password?"}
//             </div>
//             <h1 className="auth-title">
//               {sent ? "Reset link sent" : "Reset your password"}
//             </h1>
//             <p className="p">
//               {sent
//                 ? "We sent a password reset link to your email. Check your inbox and follow the instructions."
//                 : "Enter the email you signed up with and we'll send you a link to reset your password."}
//             </p>
//           </div>

//           <div className="auth-right">
//             {sent ? (
//               <div className="auth-success-state">
//                 <div className="auth-success-icon">✓</div>
//                 <p style={{ color: "var(--muted)", fontSize: 14, lineHeight: 1.6 }}>
//                   Didn't get the email? Check your spam folder or{" "}
//                   <button
//                     type="button"
//                     className="link-btn"
//                     onClick={() => setSent(false)}
//                   >
//                     try again
//                   </button>.
//                 </p>
//                 <Link
//                   to="/login"
//                   className="btn btn-primary"
//                   style={{ width: "100%", marginTop: 18, textAlign: "center" }}
//                 >
//                   Back to Login
//                 </Link>
//               </div>
//             ) : (
//               <form onSubmit={onSubmit}>

//                 <label className="label">Email</label>
//                 <input
//                   className="input"
//                   type="email"
//                   value={email}
//                   onChange={(e) => setEmail(e.target.value)}
//                   placeholder="you@example.com"
//                   autoFocus
//                 />

//                 {formError && <div className="error">{formError}</div>}

//                 <button
//                   className="btn btn-primary"
//                   type="submit"
//                   style={{ width: "100%", marginTop: 14 }}
//                   disabled={loading}
//                 >
//                   {loading ? "Sending..." : "Send reset link"}
//                 </button>

//                 <div className="auth-links">
//                   Remember your password? <Link to="/login">Login</Link>
//                 </div>

//               </form>
//             )}
//           </div>

//         </div>
//       </div>
//     </div>
//   );
// }



import { useState } from "react";
import { Link } from "react-router-dom";
import { requestPasswordReset } from "../../api/api";
import "./Auth.css";

function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);
    if (!email.trim()) return setFormError("Email is required.");
    if (!isValidEmail(email)) return setFormError("Enter a valid email.");
    try {
      setLoading(true);
      console.log("[ForgotPassword] Sending reset request for:", email.trim());
      await requestPasswordReset(email.trim());
      console.log("[ForgotPassword] Request succeeded");
      setSent(true);
    } catch (err: any) {
      console.error("[ForgotPassword] Request failed:", err);
      setFormError(err.message || "Something went wrong. Try again.");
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
              {sent ? "Check your inbox" : "Forgot password?"}
            </div>
            <h1 className="auth-title">
              {sent ? "Reset link sent" : "Reset your password"}
            </h1>
            <p className="p">
              {sent
                ? "We sent a password reset link to your email. Check your inbox and follow the instructions."
                : "Enter the email you signed up with and we'll send you a link to reset your password."}
            </p>
          </div>
          <div className="auth-right">
            {sent ? (
              <div className="auth-success-state">
                <div className="auth-success-icon">✓</div>
                <p style={{ color: "var(--muted)", fontSize: 14, lineHeight: 1.6 }}>
                  Didn't get the email? Check your spam folder or{" "}
                  <button
                    type="button"
                    className="link-btn"
                    onClick={() => setSent(false)}
                  >
                    try again
                  </button>.
                </p>
                <Link
                  to="/login"
                  className="btn btn-primary"
                  style={{ width: "100%", marginTop: 18, textAlign: "center" }}
                >
                  Back to Login
                </Link>
              </div>
            ) : (
              <form onSubmit={onSubmit}>
                <label className="label">Email</label>
                <input
                  className="input"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  autoFocus
                />
                {formError && <div className="error">{formError}</div>}
                <button
                  className="btn btn-primary"
                  type="submit"
                  style={{ width: "100%", marginTop: 14 }}
                  disabled={loading}
                >
                  {loading ? "Sending..." : "Send reset link"}
                </button>
                <div className="auth-links">
                  Remember your password? <Link to="/login">Login</Link>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}


