import { useAuth } from "../../context/useAuth";
import type { EventItem } from "../../types/types";
import "./EventCard.css";

type Props = {
  event: EventItem;
  onChanged: () => void;
};

const LS_EVENTS = "eh_events_v1";

export default function EventCard({ event, onChanged }: Props) {
  const { currentUser } = useAuth();

  function updateEvent(updated: EventItem) {
    const all = JSON.parse(localStorage.getItem(LS_EVENTS) || "[]");
    const newList = all.map((e: EventItem) =>
      e.id === updated.id ? updated : e
    );
    localStorage.setItem(LS_EVENTS, JSON.stringify(newList));
    onChanged();
  }

  function register() {
    if (!currentUser) {
      alert("Please login first.");
      return;
    }

    if (event.registeredUsers.includes(currentUser.id)) return;

    const updated = {
      ...event,
      registeredUsers: [...event.registeredUsers, currentUser.id],
    };

    updateEvent(updated);
  }

  function unregister() {
    if (!currentUser) return;

    const updated = {
      ...event,
      registeredUsers: event.registeredUsers.filter(
        (id) => id !== currentUser.id
      ),
    };

    updateEvent(updated);
  }

  const isRegistered =
    currentUser &&
    event.registeredUsers.includes(currentUser.id);

  return (
    <div className="event-card">
      <h3>{event.title}</h3>
      <p>{event.description}</p>

      <div className="event-meta">
        <span>{event.date}</span>
        <span>{event.location}</span>
      </div>

      <div className="event-footer">
        <span>
          {event.registeredUsers.length}/{event.capacity} registered
        </span>

        {isRegistered ? (
          <button onClick={unregister} className="btn secondary">
            Unregister
          </button>
        ) : (
          <button onClick={register} className="btn primary">
            Register
          </button>
        )}
      </div>
    </div>
  );
}