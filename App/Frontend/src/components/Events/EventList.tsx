import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/useAuth";
import type { EventItem, Ticket } from "../../types/types";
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
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);
  const [remaining, setRemaining] = useState<Record<string, number>>({});
  const [deletingEvent, setDeletingEvent] = useState<EventItem | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  function showToast(message: string, type: "success" | "error" = "success") {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  }

  async function fetchRemaining(eventId: string) {
    try {
      const res = await request(`/event/${eventId}/remaining-capacity/`);
      if (res.ok) {
        const data = await res.json();
        setRemaining(prev => ({ ...prev, [String(eventId)]: data.remaining_capacity }));
      }
    } catch (err) {
      console.error("Failed to fetch remaining capacity:", err);
    }
  }

  useEffect(() => {
    async function loadEvents() {
      try {
        const res = await request("event/all/");
        if (!res.ok) {
          throw new Error("Failed to load events");
        }
        const data = await res.json();
        setEvents(data);

        data.forEach((event: EventItem) => {
          fetchRemaining(String(event.id));
        });

        if (currentUser) {
          const ticketsRes = await request("/event/my-tickets/");
          if (ticketsRes.ok) {
            const ticketsData = await ticketsRes.json();
            setTickets(ticketsData);
          }
        } else {
          setTickets([]);
        }
      } catch (err) {
        console.error("Error loading events:", err);
      } finally {
        setLoading(false);
      }
    }
    loadEvents();
  }, [currentUser]);

  const registeredEventIds = useMemo(() => {
    return new Set(tickets.map(t => String(t.event)));
  }, [tickets]);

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
        const data = await res.json().catch(() => null);
        if (res.status === 409) {
          showToast(data?.detail || "You are already registered for this event.", "error");
        } else {
          showToast("Registration failed", "error");
        }
        return;
      }
      showToast("Successfully registered!");
      const newTicket = await res.json().catch(() => null);
      if (newTicket) {
        setTickets(prev => [...prev, newTicket]);
      } else {
        const ticketsRes = await request("/event/my-tickets/");
        if (ticketsRes.ok) {
          setTickets(await ticketsRes.json());
        }
      }
      fetchRemaining(eventId);
    } catch (err) {
      console.error("Registration error:", err);
      showToast("Registration failed", "error");
    }
  }

  async function unregister(eventId: string) {
    try {
      const res = await request(`/event/unregister/${eventId}/`, {
        method: "POST",
      });
      if (!res.ok) {
        showToast("Failed to unregister", "error");
        return;
      }
      showToast("Successfully unregistered!");
      setTickets(prev => prev.filter(t => String(t.event) !== String(eventId)));
      fetchRemaining(eventId);
    } catch (err) {
      console.error("Unregister error:", err);
      showToast("Failed to unregister", "error");
    }
  }

  async function confirmDelete() {
    if (!deletingEvent) return;
    setDeleteLoading(true);

    try {
      const res = await request(`/event/delete/${deletingEvent.id}/`, {
        method: "DELETE",
      });

      if (!res.ok) {
        const data = await res.json().catch(() => null);
        throw new Error(data?.detail || "Failed to delete event");
      }

      setEvents(prev => prev.filter(e => String(e.id) !== String(deletingEvent.id)));
      showToast("Event deleted successfully!");
    } catch (error: any) {
      console.error("Failed to delete event", error);
      showToast(error.message || "Could not delete event.", "error");
    } finally {
      setDeleteLoading(false);
      setDeletingEvent(null);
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

      {toast && (
        <div className={`toast ${toast.type}`}>
          <span className="toast-icon">{toast.type === "success" ? "✓" : "✕"}</span>
          <span>{toast.message}</span>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deletingEvent && (
        <div className="delete-overlay" onClick={() => setDeletingEvent(null)}>
          <div className="delete-modal" onClick={(e) => e.stopPropagation()}>
            <div className="delete-modal-icon">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none"
                stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 6h18" />
                <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
                <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
                <line x1="10" y1="11" x2="10" y2="17" />
                <line x1="14" y1="11" x2="14" y2="17" />
              </svg>
            </div>
            <h3 className="delete-modal-title">Delete Event</h3>
            <p className="delete-modal-text">
              Are you sure you want to delete <strong>"{deletingEvent.title}"</strong>? All attendee registrations will be permanently removed.
            </p>
            <div className="delete-modal-actions">
              <button
                className="delete-modal-btn cancel"
                onClick={() => setDeletingEvent(null)}
              >
                Cancel
              </button>
              <button
                className="delete-modal-btn confirm"
                onClick={confirmDelete}
                disabled={deleteLoading}
              >
                {deleteLoading ? "Deleting..." : "Delete Event"}
              </button>
            </div>
          </div>
        </div>
      )}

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
          const locationStr = formatLocation(event.location_detail);
          const isRegistered = registeredEventIds.has(String(event.id));
          const seatsLeft = remaining[String(event.id)] ?? event.capacity;
          const isFull = seatsLeft <= 0;
          const isOwner = currentUser && String(currentUser.id) === String(event.organizer_id);

          return (
            <div key={event.id} className="event-card">
              <div className="event-top">
                <span className={`badge ${isFull ? "badge-full" : ""}`}>
                  {isFull ? "Full" : `${seatsLeft} seats left`}
                </span>
                <div className="event-top-right">
                  <span>
                    {new Date(event.datetime).toLocaleDateString()}
                  </span>
                  {isOwner && (
                    <button
                      className="delete-btn-explore"
                      title="Delete event"
                      onClick={() => setDeletingEvent(event)}
                    >
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none"
                        stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M3 6h18" />
                        <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
                        <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
                      </svg>
                      Delete
                    </button>
                  )}
                </div>
              </div>
              <h3 className="event-title">{event.title}</h3>
              <p className="event-desc">{event.description}</p>
              <div className="meta">
                <div>
                  <strong>Location:</strong> {locationStr || "TBD"}
                </div>
                <div>
                  <strong>Capacity:</strong> {event.capacity}
                </div>
              </div>
              <div className="event-actions">
                {!currentUser ? (
                  <button
                    className="btn-action primary"
                    onClick={() => showToast("Please login or sign up to register for this event.", "error")}
                  >
                    Register
                  </button>
                ) : isRegistered ? (
                  <button
                    className="btn-action secondary"
                    onClick={() => unregister(String(event.id))}
                  >
                    Unregister
                  </button>
                ) : (
                  <button
                    className="btn-action primary"
                    onClick={() => register(String(event.id))}
                    disabled={isFull}
                  >
                    {isFull ? "Event Full" : "Register"}
                  </button>
                )}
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