import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/useAuth";
import type { EventItem } from "../../types/types";
import { request } from "../../api/api";
import { titleToHash, titleToBannerSvg, titleToIcon } from "../Utils/generativeBanner";
import "../Events/EventList.css";

function formatLocation(loc: EventItem["location_detail"]): string {
  if (!loc) return "";
  const parts = [loc.title, loc.address, loc.city, loc.state, loc.zipcode].filter(
    (p) => p && p.trim() !== ""
  );
  return parts.join(", ");
}

export default function SavedEvents() {
  const { currentUser } = useAuth();
  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [removingId, setRemovingId] = useState<string | null>(null);

  useEffect(() => {
    if (!currentUser) return;

    async function loadSaved() {
      try {
        const res = await request("event/api/favorites/");
        if (!res.ok) throw new Error();
        const data = await res.json();
        setEvents(data);
      } catch {
        setEvents([]);
      } finally {
        setLoading(false);
      }
    }

    loadSaved();
  }, [currentUser]);

  async function removeFavorite(eventId: string) {
    setRemovingId(eventId);
    try {
      await request(`event/api/favorites/${eventId}/`, { method: "DELETE" });
    } catch {
      // silently fail
    }
    setEvents(prev => prev.filter(e => String(e.id) !== eventId));
    setRemovingId(null);
  }

  if (!currentUser) {
    return (
      <div className="event-page" style={{ textAlign: "center", paddingTop: 80 }}>
        <h2>Saved Events</h2>
        <p style={{ color: "var(--muted)", marginTop: 12 }}>Please login to see your saved events.</p>
        <Link to="/login" className="btn btn-primary" style={{ marginTop: 20, display: "inline-block" }}>
          Login
        </Link>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="event-page">
        <div className="page-header">
          <h2>Saved Events</h2>
        </div>
        <p style={{ color: "var(--muted)" }}>Loading...</p>
      </div>
    );
  }

  return (
    <div className="event-page">
      <div className="page-header">
        <h2>Saved Events</h2>
      </div>

      {events.length === 0 ? (
        <div className="empty-events">
          <h3 className="empty-title">No saved events yet</h3>
          <p className="empty-subtitle">
            Tap the heart on any event to save it here for later.
          </p>
          <Link to="/explore" className="btn btn-primary" style={{ marginTop: 16, display: "inline-block" }}>
            Explore Events
          </Link>
        </div>
      ) : (
        <>
          <p className="event-count">
            {events.length} saved event{events.length !== 1 ? "s" : ""}
          </p>
          <div className="grid">
            {events.map((event) => {
              const locationStr = formatLocation(event.location_detail);
              const isPast = new Date(event.datetime) < new Date();
              const hash = titleToHash(event.title);
              const glowHue = hash % 360;
              const bannerSvg = titleToBannerSvg(event.title);

              return (
                <div
                  key={event.id}
                  className={`event-card ${isPast ? "event-card-past" : ""}`}
                  style={{ ["--glow-color" as any]: `hsla(${glowHue}, 70%, 55%, 0.18)` }}
                >
                  <div
                    className="event-banner"
                    style={{
                      backgroundImage: `url("${bannerSvg}")`,
                      backgroundSize: "cover",
                      backgroundPosition: "center",
                    }}
                  >
                    <span className="event-banner-icon">{titleToIcon(event.title)}</span>
                    <span className="event-banner-date">
                      {new Date(event.datetime).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                    </span>
                  </div>

                  <div className="event-body">
                    <div className="event-top">
                      <span className={`badge ${isPast ? "badge-past" : ""}`}>
                        {isPast ? "Ended" : "Saved"}
                      </span>
                      <div className="event-top-right">
                        <button
                          className="fav-btn fav-btn-active"
                          onClick={() => removeFavorite(String(event.id))}
                          disabled={removingId === String(event.id)}
                          title="Remove from saved"
                        >
                          <svg width="16" height="16" viewBox="0 0 24 24"
                            fill="currentColor" stroke="currentColor" strokeWidth="2"
                            strokeLinecap="round" strokeLinejoin="round"
                          >
                            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                          </svg>
                        </button>
                      </div>
                    </div>

                    <h3 className="event-title">{event.title}</h3>
                    <p className="event-desc">{event.description}</p>

                    <div className="meta">
                      <div><strong>Location:</strong> {locationStr || "TBD"}</div>
                      <div><strong>Capacity:</strong> {event.capacity}</div>
                    </div>

                    <div className="event-actions">
                      <Link to={`/event/api/${event.id}`} className="btn-action primary">
                        View Details
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}