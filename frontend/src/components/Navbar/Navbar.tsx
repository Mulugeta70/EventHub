import { Link } from "react-router-dom";
import { useAuth } from "../../context/useAuth";
import "./Navbar.css";

export default function Navbar() {
  const { currentUser, logout } = useAuth();

  return (
    <nav className="navbar">
      <div className="nav-left">
        <Link to="/" className="logo">
          EventHub
        </Link>

        <Link to="/explore">Explore</Link>

        {currentUser && <Link to="/tickets">My Tickets</Link>}

        {currentUser?.user_type=== "organizer" && <Link to="/create">Create Event</Link>}
      </div>

      <div className="nav-right">
        {!currentUser ? (
          <>
            <Link to="/login" className="btn light">
              Login
            </Link>
            <Link to="/register" className="btn primary">
              Sign Up
            </Link>
          </>
        ) : (
          <button onClick={logout} className="btn light">
            Logout
          </button>
        )}
      </div>
    </nav>
  );
}