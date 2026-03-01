import { useEffect, useMemo, useState } from "react";
import { useAuth } from "../../context/useAuth";
import type { EventItem } from "../../types/types";
import "./EventList.css";

const LS_EVENTS = "eh_events_v1";

function readEvents(): EventItem[] {
  return JSON.parse(localStorage.getItem(LS_EVENTS) || "[]");
}

function writeEvents(events: EventItem[]) {
  localStorage.setItem(LS_EVENTS, JSON.stringify(events));
}

export default function EventList() {
  const { currentUser } = useAuth();
  const [events, setEvents] = useState<EventItem[]>([]);
  const [query, setQuery] = useState("");

  useEffect(() => {
    setEvents(readEvents());
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return events;
    return events.filter((e) => {
      return (
        e.title.toLowerCase().includes(q) ||
        e.description.toLowerCase().includes(q) ||
        e.location.toLowerCase().includes(q)
      );
    });
  }, [events, query]);

  function register(eventId: string) {
    if (!currentUser) return;

    const updated = events.map((event) => {
      if (event.id !== eventId) return event;

      if (event.registeredUsers.includes(currentUser.id)) return event;

      if (event.registeredUsers.length >= event.capacity) return event;

      return {
        ...event,
        registeredUsers: [...event.registeredUsers, currentUser.id],
      };
    });

    writeEvents(updated);
    setEvents(updated);
  }

  function unregister(eventId: string) {
    if (!currentUser) return;

    const updated = events.map((event) => {
      if (event.id !== eventId) return event;

      return {
        ...event,
        registeredUsers: event.registeredUsers.filter((id) => id !== currentUser.id),
      };
    });

    writeEvents(updated);
    setEvents(updated);
  }

  function cancelEvent(eventId: string) {
    if (!currentUser) return;

    const target = events.find((e) => e.id === eventId);
    if (!target) return;

    // Organizer can ONLY cancel events they created
    const isOwner = target.organizerId === currentUser.id;
    if (!isOwner) return;

    const updated = events.filter((e) => e.id !== eventId);
    writeEvents(updated);
    setEvents(updated);
  }

  return (
    <div className="event-page">
      <div className="page-header">
        <div>
          <h2 className="page-title">Explore Events</h2>
          <p className="page-subtitle">
            Find events, book tickets, and manage your registrations.
          </p>
        </div>

        <div className="search-wrap">
          <input
            className="search"
            placeholder="Search by title, location, description..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
      </div>

      {!currentUser && (
        <div className="notice">
          <strong>Tip:</strong> Log in to register/unregister or manage your tickets.
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="empty">
          <h3>No events found</h3>
          <p>Try a different keyword or check back later.</p>
        </div>
      ) : (
        <div className="grid">
          {filtered.map((event) => {
            const seatsUsed = event.registeredUsers.length;
            const seatsLeft = Math.max(0, event.capacity - seatsUsed);
            const isFull = seatsUsed >= event.capacity;

            const isRegistered =
              !!currentUser && event.registeredUsers.includes(currentUser.id);

            const isOwner = !!currentUser && event.organizerId === currentUser.id;
            const canCancel = currentUser?.role === "organizer" && isOwner;

            return (
              <div key={event.id} className="event-card">
                <div className="event-top">
                  <div className="badge">{isFull ? "Full" : `${seatsLeft} seats left`}</div>
                  <div className="date">{event.date}</div>
                </div>

                <h3 className="event-title">{event.title}</h3>
                <p className="event-desc">{event.description}</p>

                <div className="meta">
                  <div className="meta-item">
                    <span className="meta-label">Location</span>
                    <span className="meta-value">{event.location}</span>
                  </div>
                  <div className="meta-item">
                    <span className="meta-label">Capacity</span>
                    <span className="meta-value">
                      {seatsUsed}/{event.capacity}
                    </span>
                  </div>
                </div>

                <div className="progress">
                  <div
                    className="bar"
                    style={{
                      width: `${Math.min(100, (seatsUsed / Math.max(1, event.capacity)) * 100)}%`,
                    }}
                  />
                </div>

                {currentUser && (
                  <div className="event-actions">
                    {isRegistered ? (
                      <button className="btn-action ghost" onClick={() => unregister(event.id)}>
                        Unregister
                      </button>
                    ) : (
                      <button
                        className="btn-action primary"
                        onClick={() => register(event.id)}
                        disabled={isFull}
                        title={isFull ? "This event is full" : "Register for this event"}
                      >
                        {isFull ? "Full" : "Register"}
                      </button>
                    )}

                    {canCancel && (
                      <button className="btn-action danger" onClick={() => cancelEvent(event.id)}>
                        Cancel Event
                      </button>
                    )}
                  </div>
                )}

                {!currentUser && (
                  <div className="locked">
                    Log in to register and get your ticket.
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}