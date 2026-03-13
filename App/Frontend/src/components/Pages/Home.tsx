import { Link } from "react-router-dom";
import "./Home.css";

export default function Home() {
  return (
    <div className="home">
      <section className="hero">
        <h1>
          Discover experiences that <span>inspire you.</span>
        </h1>

        <p>
          Join events, connect with communities, and manage everything in one place.
        </p>

        <div className="hero-buttons">
          <Link to="/explore" className="btn primary">
            Explore Events
          </Link>
          <Link to="/register" className="btn light">
            Get Started
          </Link>
        </div>
      </section>

      <section className="stats">
        <div className="stat">
          <h2>1K+</h2>
          <p>Active Events</p>
        </div>

        <div className="stat">
          <h2>20K+</h2>
          <p>Registered Users</p>
        </div>

        <div className="stat">
          <h2>98%</h2>
          <p>User Satisfaction</p>
        </div>
      </section>
    </div>
  );
}