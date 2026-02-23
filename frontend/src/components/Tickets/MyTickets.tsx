import { useMemo } from "react";
import { useAuth } from "../../context/useAuth";
import type { EventItem } from "../../types/types";
import "./MyTickets.css";

const LS_EVENTS = "eh_events_v1";

function readEvents(): EventItem[] {
  return JSON.parse(localStorage.getItem(LS_EVENTS) || "[]");
}

export default function MyTickets() {
  const { currentUser } = useAuth();

  const mine = useMemo(() => {
    if (!currentUser) return [];
    const all = readEvents();
    return all.filter(e =>
      e.registeredUsers.includes(currentUser.id)
    );
  }, [currentUser]);

  return (
    <div className="page card">
      <h2 className="title">My Tickets</h2>
      <p className="subtitle">Events you are registered for.</p>

      <div className="grid tickets">
        {mine.map(e => (
          <div className="ticket card" key={e.id}>
            <div className="row">
              <span className="badge">{e.date}</span>
              <span className="badge">{e.location}</span>
            </div>
            <h3 className="t-title">{e.title}</h3>
            <p className="t-desc">{e.description || "No description."}</p>
          </div>
        ))}

        {mine.length === 0 && (
          <div className="empty">
            No tickets yet. Register for an event on the Events page.
          </div>
        )}
      </div>
    </div>
  );
}