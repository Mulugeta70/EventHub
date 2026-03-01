import { useEffect, useMemo, useState } from "react";
import { useAuth } from "../../context/useAuth";
import type { EventItem } from "../../types/types";
import "./MyTickets.css";

const LS_EVENTS = "eh_events_v1";

function readEvents(): EventItem[] {
  return JSON.parse(localStorage.getItem(LS_EVENTS) || "[]");
}

export default function MyTickets() {
  const { currentUser } = useAuth();
  const [events, setEvents] = useState<EventItem[]>([]);

  useEffect(() => {
    setEvents(readEvents());
  }, []);

  const registeredEvents = useMemo(() => {
    if (!currentUser) return [];
    return events.filter((e) => e.registeredUsers.includes(currentUser.id));
  }, [events, currentUser]);

  const createdEvents = useMemo(() => {
    if (!currentUser) return [];
    return events.filter((e) => e.organizerId === currentUser.id);
  }, [events, currentUser]);

  if (!currentUser) return null;

  return (
    <div className="tickets-page">
      <div className="tickets-header">
        <div>
          <h2 className="page-title">My Tickets</h2>
          <p className="page-subtitle">
            Your registrations and organizer event management in one place.
          </p>
        </div>
        <div className="role-chip">
          Signed in as <strong>{currentUser.role}</strong>
        </div>
      </div>

      {currentUser.role === "organizer" && (
        <section className="section">
          <div className="section-top">
            <h3>My Created Events</h3>
            <span className="count">{createdEvents.length}</span>
          </div>

          {createdEvents.length === 0 ? (
            <div className="empty">
              <h4>No created events yet</h4>
              <p>Create an event to start getting registrations.</p>
            </div>
          ) : (
            <div className="tickets-grid">
              {createdEvents.map((e) => (
                <div className="ticket-card" key={e.id}>
                  <div className="ticket-top">
                    <span className="tag organizer">Organizer</span>
                    <span className="date">{e.date}</span>
                  </div>
                  <h4 className="title">{e.title}</h4>
                  <p className="desc">{e.description}</p>
                  <div className="meta">
                    <div>
                      <span className="meta-label">Location</span>
                      <span className="meta-value">{e.location}</span>
                    </div>
                    <div>
                      <span className="meta-label">Registered</span>
                      <span className="meta-value">
                        {e.registeredUsers.length}/{e.capacity}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      <section className="section">
        <div className="section-top">
          <h3>My Registered Events</h3>
          <span className="count">{registeredEvents.length}</span>
        </div>

        {registeredEvents.length === 0 ? (
          <div className="empty">
            <h4>No tickets yet</h4>
            <p>Go to Explore and register for an event.</p>
          </div>
        ) : (
          <div className="tickets-grid">
            {registeredEvents.map((e) => (
              <div className="ticket-card" key={e.id}>
                <div className="ticket-top">
                  <span className="tag ticket">Ticket</span>
                  <span className="date">{e.date}</span>
                </div>
                <h4 className="title">{e.title}</h4>
                <p className="desc">{e.description}</p>
                <div className="meta">
                  <div>
                    <span className="meta-label">Location</span>
                    <span className="meta-value">{e.location}</span>
                  </div>
                  <div>
                    <span className="meta-label">Status</span>
                    <span className="meta-value">Registered</span>
                  </div>
                </div>

                <div className="ticket-footer">
                  <span className="mini">Show this as your ticket</span>
                  <span className="code">EH-{e.id.slice(0, 6).toUpperCase()}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}