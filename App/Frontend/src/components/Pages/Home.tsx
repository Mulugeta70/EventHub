import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { request } from "../../api/api";
import type { EventItem } from "../../types/types";
import { titleToBannerSvg, titleToIcon } from "../Utils/generativeBanner";
import "./Home.css";

function formatLocation(loc: EventItem["location_detail"]): string {
  if (!loc) return "TBD";
  const parts = [loc.title, loc.city].filter(
    (p) => p && p.trim() !== ""
  );
  return parts.join(", ") || "TBD";
}

export default function Home() {
  const [featured, setFeatured] = useState<EventItem[]>([]);

  useEffect(() => {
    async function loadFeatured() {
      try {
        const res = await request("event/api/all/");
        if (res.ok) {
          const data = await res.json();
          const upcoming = data
            .filter((e: EventItem) => new Date(e.datetime) > new Date())
            .slice(0, 3);
          setFeatured(upcoming);
        }
      } catch (err) {
        console.error("Failed to load featured events:", err);
      }
    }
    loadFeatured();
  }, []);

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
          <Link to="/register" className="btn ghost">
            Get Started
          </Link>
        </div>
      </section>

      {featured.length > 0 && (
        <section className="featured">
          <Link to="/explore" className="featured-title-link">
            <h2 className="featured-title">Upcoming Events →</h2>
          </Link>
          <div className="featured-grid">
            {featured.map(event => {
              const seatsLeft = event.remaining_capacity ?? event.capacity;
              const bannerSvg = titleToBannerSvg(event.title);

              return (
                <Link to="/explore" className="featured-card" key={event.id}>
                  <div
                    className="featured-banner"
                    style={{
                      backgroundImage: `url("${bannerSvg}")`,
                      backgroundSize: "cover",
                      backgroundPosition: "center",
                    }}
                  >
                    <span className="featured-banner-icon">{titleToIcon(event.title)}</span>
                    <span className="featured-banner-date">
                      {new Date(event.datetime).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                    </span>
                  </div>
                  <div className="featured-body">
                    <h3 className="featured-name">{event.title}</h3>
                    <p className="featured-loc">{formatLocation(event.location_detail)}</p>
                    <div className="featured-bottom">
                      <span className={`featured-seats ${seatsLeft <= 0 ? "full" : ""}`}>
                        {seatsLeft > 0 ? `${seatsLeft} spots open` : "Sold out"}
                      </span>
                      <span className="featured-time">
                        {new Date(event.datetime).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      <section className="how-it-works">
        <h2 className="how-title">How It Works</h2>
        <div className="how-grid">
          <div className="how-step">
            <div className="how-number">1</div>
            <h3>Browse</h3>
            <p>Explore events happening near you or online.</p>
          </div>
          <div className="how-step">
            <div className="how-number">2</div>
            <h3>Register</h3>
            <p>Sign up for events with one click.</p>
          </div>
          <div className="how-step">
            <div className="how-number">3</div>
            <h3>Attend</h3>
            <p>Show up, connect, and enjoy the experience.</p>
          </div>
        </div>
      </section>
    </div>
  );
}
