import { useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import { request } from "../../api/api";
import "./EventDetails.css";

type Attendee = {
  id: string;
  first_name: string;
  last_name: string;
  email?: string;
};

type EventDetailsType = {
  id: string;
  title: string;
  description: string;
  datetime: string;
  location: string;
  capacity: number;
  registered_count: number;
  attendees: Attendee[];
};

export default function EventDetails() {

  const { id } = useParams();

  const [event, setEvent] = useState<EventDetailsType | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {

    async function loadEvent() {

      if (!id) return;

      try {

        const res = await request(`events/${id}/`);

        if (!res.ok) {
          throw new Error("Failed to load event");
        }

        const data = await res.json();

        setEvent(data);

      } catch (err) {

        console.error(err);
        setError("Could not load event.");

      } finally {

        setLoading(false);

      }
    }

    loadEvent();

  }, [id]);

  if (loading) {
    return (
      <div className="details-page">
        <div className="details-card">
          <h2>Loading event...</h2>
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

  const remainingSpots = event.capacity - event.registered_count;

  const googleQuery = encodeURIComponent(event.location);
  const embedUrl = `https://www.google.com/maps?q=${googleQuery}&output=embed`;
  const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${googleQuery}`;

  return (
    <div className="details-page">

      <div className="details-card">

        <h1>{event.title}</h1>

        <p className="details-description">
          {event.description}
        </p>

        <div className="details-info">

          <div className="details-box">
            <span className="label">Date</span>
            <span className="value">{event.datetime}</span>
          </div>

          <div className="details-box">
            <span className="label">Location</span>
            <span className="value">{event.location}</span>
          </div>

          <div className="details-box">
            <span className="label">Capacity</span>
            <span className="value">{event.capacity}</span>
          </div>

          <div className="details-box">
            <span className="label">Registered</span>
            <span className="value">{event.registered_count}</span>
          </div>

          <div className="details-box">
            <span className="label">Remaining Spots</span>
            <span className="value">{remainingSpots}</span>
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

      </div>

    </div>
  );
}