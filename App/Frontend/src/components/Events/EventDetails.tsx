import { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/useAuth";
import type { EventItem } from "../../types/types";
import { request } from "../../api/api";
import "./EventDetails.css";

function formatLocation(loc: EventItem["location_detail"]): string {
  if (!loc) return "";
  const parts = [loc.title, loc.address, loc.city, loc.state, loc.zipcode].filter(
    (p) => p && p.trim() !== ""
  );
  return parts.join(", ");
}

function formatDate(datetime: string): string {
  const date = new Date(datetime);
  return date.toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  }) + " at " + date.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
}

function getCountdown(datetime: string): string | null {
  const now = new Date().getTime();
  const target = new Date(datetime).getTime();
  const diff = target - now;

  if (diff <= 0) return null;

  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  const seconds = Math.floor((diff % (1000 * 60)) / 1000);

  const parts = [];
  if (days > 0) parts.push(`${days}d`);
  if (hours > 0) parts.push(`${hours}h`);
  if (minutes > 0) parts.push(`${minutes}m`);
  parts.push(`${seconds}s`);

  return parts.join(" ");
}

function EventDetailsSkeleton() {
  return (
    <div className="details-page">
      <div className="details-card">
        <div className="skeleton skeleton-back-btn" />
        <div className="skeleton skeleton-title" />
        <div className="skeleton skeleton-description" />
        <div className="skeleton skeleton-description short" />
        <div className="skeleton skeleton-countdown" />
        <div className="details-info">
          <div className="skeleton skeleton-box" />
          <div className="skeleton skeleton-box" />
          <div className="skeleton skeleton-box" />
          <div className="skeleton skeleton-box" />
        </div>
      </div>
    </div>
  );
}

export default function EventDetails() {

  const { id } = useParams();
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const [event, setEvent] = useState<EventItem>();
  const [remainingCapacity, setRemainingCapacity] = useState(0);
  const [organizerName, setOrganizerName] = useState("");
  const [countdown, setCountdown] = useState<string | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!currentUser) {
      setLoading(false);
      return;
    }

    async function loadEvent() {
      try {
        const res = await request(`event/${id}/`);
        if (!res.ok) {
          throw new Error("Failed to load general event data");
        }
        const data = await res.json();
        setEvent(data[0]);

        const res2 = await request(`event/${id}/remaining-capacity/`);
        if (!res2.ok) {
          throw new Error("Failed to load event capacity");
        }
        const data2 = await res2.json();
        const { remaining_capacity } = data2;
        setRemainingCapacity(remaining_capacity);

        try {
          const res3 = await request(`event/get/${id}/attendees/`);
          if (res3.ok) {
            setOrganizerName("You");
          }
        } catch {
        }

      } catch (err) {
        setError("Error loading event:");
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadEvent();
  }, [id, currentUser]);

  // Live countdown timer
  useEffect(() => {
    if (!event) return;

    const update = () => {
      setCountdown(getCountdown(event.datetime));
    };

    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, [event]);

  if (loading) {
    return <EventDetailsSkeleton />;
  }

  if (!currentUser) {
    return (
      <div className="details-page">
        <div className="details-card" style={{ textAlign: "center" }}>
          <h1>Want to see event details?</h1>
          <p className="details-description">
            Please login or create an account to view full event details, register, and get directions.
          </p>
          <div style={{ display: "flex", gap: "12px", justifyContent: "center", marginTop: "20px" }}>
            <Link to="/login" className="details-button">
              Login
            </Link>
            <Link to="/register" className="details-button" style={{ background: "rgba(255,255,255,0.08)", color: "#fff", border: "1px solid rgba(255,255,255,0.15)" }}>
              Sign Up
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (error || !event) {
    return (
      <div className="details-page">
        <div className="details-card">
          <h2>{error || "Event not found"}</h2>
        </div>
      </div>
    );
  }

  const isOnline = !event.location_detail ||
    event.location_detail.title.toLowerCase() === "online";
  const isPast = new Date(event.datetime) < new Date();

  const googleQuery = encodeURIComponent(formatLocation(event.location_detail));
  const embedUrl = `https://www.google.com/maps?q=${googleQuery}&output=embed`;
  const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${googleQuery}`;

  return (
    <div className="details-page">
      <div className="details-card">

        <button className="back-btn" onClick={() => navigate("/explore")}>
          ← Back to Explore
        </button>

        <h1>{event.title}</h1>
        <p className="details-description">{event.description}</p>

        {organizerName && (
          <p className="details-organizer">
            Organized by <strong>{organizerName}</strong>
          </p>
        )}

        {countdown ? (
          <div className="countdown">
            <span className="countdown-label">Starts in</span>
            <span className="countdown-time">{countdown}</span>
          </div>
        ) : isPast ? (
          <div className="countdown ended">
            <span className="countdown-label">This event has ended</span>
          </div>
        ) : null}

        <div className="details-info">
          <div className="details-box">
            <span className="label">Date</span>
            <span className="value">{formatDate(event.datetime)}</span>
          </div>

          <div className="details-box">
            <span className="label">Location</span>
            <span className="value">
              {isOnline ? "Online" : formatLocation(event.location_detail)}
            </span>
          </div>

          <div className="details-box">
            <span className="label">Capacity</span>
            <span className="value">{event.capacity}</span>
          </div>

          <div className="details-box">
            <span className="label">Remaining Spots</span>
            <span className="value">{remainingCapacity}</span>
          </div>
        </div>

        {!isOnline && (
          <>
            <div className="details-map">
              <iframe
                src={embedUrl}
                loading="lazy"
              />
            </div>

            <a
              href={directionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="details-button"
            >
              View Location & Get Directions
            </a>
          </>
        )}

      </div>
    </div>
  );
}