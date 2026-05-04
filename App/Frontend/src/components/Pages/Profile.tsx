import { useAuth } from "../../context/useAuth";
import { Link } from "react-router-dom";
import "./Profile.css";

export default function Profile() {
  const { currentUser } = useAuth();

  if (!currentUser) return null;

  const initials = `${currentUser.first_name.charAt(0)}${currentUser.last_name.charAt(0)}`.toUpperCase();
  const role = currentUser.user_type;

  return (
    <div className="profile-page">
      <div className="profile-card">

        <div className="profile-header">
          <div className="profile-avatar">
            {initials}
          </div>
          <div className="profile-name-section">
            <h1 className="profile-name">
              {currentUser.first_name} {currentUser.last_name}
            </h1>
            <span className={`profile-role ${role}`}>
              {role === "organizer" ? "Organizer" : role === "admin" ? "Admin" : "Attendee"}
            </span>
          </div>
        </div>

        <div className="profile-info">
          <div className="profile-row">
            <span className="profile-label">Email</span>
            <span className="profile-value">{currentUser.email}</span>
          </div>

          <div className="profile-row">
            <span className="profile-label">First Name</span>
            <span className="profile-value">{currentUser.first_name}</span>
          </div>

          <div className="profile-row">
            <span className="profile-label">Last Name</span>
            <span className="profile-value">{currentUser.last_name}</span>
          </div>

          <div className="profile-row">
            <span className="profile-label">Account Type</span>
            <span className="profile-value" style={{ textTransform: "capitalize" }}>{role}</span>
          </div>

          {currentUser.company && (
            <div className="profile-row">
              <span className="profile-label">Company</span>
              <span className="profile-value">{currentUser.company}</span>
            </div>
          )}

          {currentUser.website && (
            <div className="profile-row">
              <span className="profile-label">Website</span>
              <a
                href={currentUser.website.startsWith("http") ? currentUser.website : `https://${currentUser.website}`}
                target="_blank"
                rel="noopener noreferrer"
                className="profile-value profile-link"
              >
                {currentUser.website}
              </a>
            </div>
          )}
        </div>

        <div className="profile-actions">
          <Link to="/tickets" className="profile-btn">
            My Tickets
          </Link>
          {role === "organizer" && (
            <Link to="/create" className="profile-btn primary">
              Create Event
            </Link>
          )}
          <Link to="/explore" className="profile-btn">
            Explore Events
          </Link>
        </div>

      </div>
    </div>
  );
}