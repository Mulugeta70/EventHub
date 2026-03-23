import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/useAuth";
import type { EventItem } from "../../types/types";
import { request } from "../../api/api";
import "./EventList.css";

function formatLocation(loc: EventItem["location_detail"]): string {
  if (!loc) return "";
  const parts = [loc.title, loc.address, loc.city, loc.state, loc.zipcode].filter(
    (p) => p && p.trim() !== ""
  );
  return parts.join(", ");
}

export default function EventList() {
  const { currentUser } = useAuth();
  const navigate = useNavigate();

  const [events, setEvents] = useState<EventItem[]>([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadEvents() {
      try {
        const res = await request("event/all/");
        if (!res.ok) {
          throw new Error("Failed to load events");
        }
        const data = await res.json();
        setEvents(data);
      } catch (err) {
        console.error("Error loading events:", err);
      } finally {
        setLoading(false);
      }
    }
    loadEvents();
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return events;
    return events.filter((e) => {
      const locationStr = formatLocation(e.location_detail);
      return (
        e.title.toLowerCase().includes(q) ||
        e.description.toLowerCase().includes(q) ||
        locationStr.toLowerCase().includes(q)
      );
    });
  }, [events, query]);

  async function register(eventId: string) {
    if (!currentUser) {
      navigate("/login");
      return;
    }
    try {
      const res = await request(`event/register/${eventId}/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          event_id: eventId
        })
      });
      if (!res.ok) {
        throw new Error("Registration failed");
      }
      alert("Successfully registered!");
    } catch (err) {
      console.error("Registration error:", err);
      alert("Registration failed");
    }
  }

  if (loading) {
    return (
      <div className="event-page">
        <h2>Loading events...</h2>
      </div>
    );
  }

  return (
    <div className="event-page">

      <div className="page-header">
        <h2>Explore Events</h2>
        <input
          className="search"
          placeholder="Search events..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      <div className="grid">
        {filtered.map((event) => {
          const seatsLeft = event.capacity;
          const locationStr = formatLocation(event.location_detail);

          return (
            <div key={event.id} className="event-card">

              <div className="event-top">
                <span className="badge">
                  {seatsLeft > 0 ? `${seatsLeft} seats left` : "Full"}
                </span>
                <span>
                  {new Date(event.datetime).toLocaleDateString()}
                </span>
              </div>

              <h3>{event.title}</h3>
              <p>{event.description}</p>

              <div className="meta">
                <div>
                  <strong>Location:</strong> {locationStr || "TBD"}
                </div>
                <div>
                  <strong>Capacity:</strong> {event.capacity}
                </div>
              </div>

              <div className="event-actions">
                <button
                  className="btn-action primary"
                  onClick={() => register(event.id)}
                >
                  Register
                </button>
                <Link
                  to={`/event/${event.id}`}
                  className="btn-action secondary"
                >
                  View Details
                </Link>
              </div>

            </div>
          );
        })}
      </div>

    </div>
  );
}