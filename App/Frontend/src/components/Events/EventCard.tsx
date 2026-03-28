import { useAuth } from "../../context/useAuth";
import type { EventItem } from "../../types/types";
import { request } from "../../api/api";
import "./EventCard.css";

type Props = {
  event: EventItem;
  onChanged: () => void;
};

function formatLocation(loc: EventItem["location_detail"]): string {
  if (!loc) return "";
  const parts = [loc.title, loc.address, loc.city, loc.state, loc.zipcode].filter(
    (p) => p && p.trim() !== ""
  );
  return parts.join(", ");
}

export default function EventCard({ event, onChanged }: Props) {
  const { currentUser } = useAuth();

  async function register() {
    if (!currentUser) {
      alert("Please login first.");
      return;
    }
    try {
      const res = await request("/tickets/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          event_id: event.id
        })
      });
      if (!res.ok) {
        throw new Error("Registration failed");
      }
      alert("Registered successfully!");
      onChanged();
    } catch (err) {
      console.error(err);
      alert("Registration failed");
    }
  }

  const locationStr = formatLocation(event.location_detail);

  return (
    <div className="event-card">
      <h3>{event.title}</h3>
      <p>{event.description}</p>
      <div className="event-meta">
        <span>{new Date(event.datetime).toLocaleString()}</span>
        <span>{locationStr || "TBD"}</span>
      </div>
      <div className="event-footer">
        <span>
          Capacity: {event.capacity}
        </span>
        <button
          onClick={register}
          className="btn primary"
        >
          Register
        </button>
      </div>
    </div>
  );
}