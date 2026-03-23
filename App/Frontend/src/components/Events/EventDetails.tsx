import { useEffect, useState } from "react";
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

export default function EventList() {

  const [event, setEvent] = useState<EventItem>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const pathParts = window.location.pathname.split('/');
  const pk = pathParts[pathParts.length - 1];

  useEffect(() => {
    async function loadEvent() {
      try {
        const res = await request(`event/${pk}/`);
        if (!res.ok) {
          throw new Error("Failed to load events");
        }
        const data = await res.json();
        setEvent(data[0]);
      } catch (err) {
        console.error("Error loading events:", err);
      } finally {
        setLoading(false);
      }
    }
    loadEvent();
  }, []);

  if (!event) {
    return (
      <div className="details-page">
        <div className="details-card">
          <h2>Event not found</h2>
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

  const remainingSpots = event.capacity - event.capacity;

  const googleQuery = encodeURIComponent(formatLocation(event.location_detail));
  const embedUrl = `https://www.google.com/maps?q=${googleQuery}&output=embed`;
  const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${googleQuery}`;

  return (
    <div className="details-page">
      <div className="details-card">
        <h1>{event.title}</h1>
        <p className="details-description">{event.description}</p>

        <div className="details-info">
          <div className="details-box">
            <span className="label">Date</span>
            <span className="value">{event.datetime}</span>
          </div>

          <div className="details-box">
            <span className="label">Location</span>
            <span className="value">{formatLocation(event.location_detail)}</span>
          </div>

          <div className="details-box">
            <span className="label">Capacity</span>
            <span className="value">{event.capacity}</span>
          </div>

          <div className="details-box">
            <span className="label">Registered</span>
            <span className="value">Temp</span>
          </div>

          <div className="details-box">
            <span className="label">Remaining Spots</span>
            <span className="value">Temp</span>
          </div>

        </div>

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

        {/*
        <div className="attendees-section">

          <h3>Registered Attendees</h3>

          {event.attendees.length === 0 ? (
            <p>No attendees yet.</p>
          ) : (
            <ul className="attendees-list">

              {event.attendees.map((a) => (
                <li key={a.id}>
                  {a.first_name} {a.last_name}
                </li>
              ))}

            </ul>
          )}

        </div>
        */}

      </div>
    </div>
  );
}
