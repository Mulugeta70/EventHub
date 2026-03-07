import { useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import type { EventItem } from "../../types/types";
import "./EventDetails.css";

const LS_EVENTS = "eh_events_v1";

function readEvents(): EventItem[] {
  return JSON.parse(localStorage.getItem(LS_EVENTS) || "[]");
}

export default function EventDetails() {
  const { id } = useParams();
  const [event, setEvent] = useState<EventItem | null>(null);

  useEffect(() => {
    const events = readEvents();
    const found = events.find((e) => e.id === id);
    if (found) setEvent(found);
  }, [id]);

  if (!event) {
    return (
      <div className="details-page">
        <div className="details-card">
          <h2>Event not found</h2>
        </div>
      </div>
    );
  }

  const googleQuery = encodeURIComponent(event.location);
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
            <span className="value">{event.location}</span>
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
      </div>
    </div>
  );
}
