import { useAuth } from "../../context/useAuth";
import { Link } from "react-router-dom";
import "./Home.css";

export default function Home() {
  const { currentUser } = useAuth();

  return (
    <div className="home-container">
      {!currentUser ? (
        <section className="hero-section">
          <div className="hero-content">
            <h1>Discover experiences that inspire you.</h1>
            <p>
              Join events, connect with communities, and manage everything in one place.
            </p>
            <Link to="/register" className="hero-button">
              Get Started
            </Link>
          </div>
        </section>
      ) : (
        <section className="dashboard-section">
          <h2>Welcome back, {currentUser.name} 👋</h2>
          <p>Explore events or create your own below.</p>
        </section>
      )}

      
    </div>
  );
}