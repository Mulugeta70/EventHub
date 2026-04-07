import { useEffect, useMemo, useState } from "react";
import { useAuth } from "../../context/useAuth";
import { request } from "../../api/api";
import type { EventItem, Ticket } from "../../types/types";
import "./MyTickets.css";


function formatLocation(loc: EventItem["location_detail"]): string {
  if (!loc) return "";
  const parts = [loc.title, loc.address, loc.city, loc.state, loc.zipcode].filter(
    (p) => p && p.trim() !== ""
  );
  return parts.join(", ");
}


type Attendee = {
  ticket_id: number;
  user_id: string;
  first_name: string;
  last_name: string;
  email: string;
  created_at: string;
};


type EditModalProps = {
  event: EventItem;
  onClose: () => void;
  onSaved: () => void;
};

function EditEventModal({ event, onClose, onSaved }: EditModalProps) {
  const loc = event.location_detail;

  const [title, setTitle] = useState(event.title);
  const [description, setDescription] = useState(event.description);
  const [datetime, setDatetime] = useState(event.datetime.slice(0, 16));
  const [locationName, setLocationName] = useState(loc?.title ?? "");
  const [address, setAddress] = useState(loc?.address ?? "");
  const [city, setCity] = useState(loc?.city ?? "");
  const [state, setState] = useState(loc?.state ?? "");
  const [zipcode, setZipcode] = useState(loc?.zipcode ?? "");
  const [capacity, setCapacity] = useState(event.capacity);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSave() {
    setSaving(true);
    setError(null);

    try {
      const res = await request(`/event/update/${event.id}/`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim(),
          datetime,
          location_name: locationName.trim(),
          address: address.trim(),
          city: city.trim(),
          state: state.trim(),
          zipcode: zipcode.trim(),
          capacity,
        }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => null);
        throw new Error(data?.detail || "Failed to update event");
      }

      onSaved();
      onClose();
    } catch (err: any) {
      setError(err.message || "Update failed");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>Edit Event</h3>
          <button className="modal-close" onClick={onClose}>&times;</button>
        </div>

        {error && <div className="modal-error">{error}</div>}

        <div className="modal-body">
          <label className="modal-field">
            <span>Title</span>
            <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} />
          </label>

          <label className="modal-field">
            <span>Description</span>
            <textarea rows={4} value={description} onChange={(e) => setDescription(e.target.value)} />
          </label>

          <div className="modal-row">
            <label className="modal-field">
              <span>Date & Time</span>
              <input type="datetime-local" value={datetime} onChange={(e) => setDatetime(e.target.value)} />
            </label>
            <label className="modal-field">
              <span>Capacity</span>
              <input type="number" min={1} value={capacity} onChange={(e) => setCapacity(Number(e.target.value))} />
            </label>
          </div>

          <label className="modal-field">
            <span>Location Name</span>
            <input type="text" value={locationName} onChange={(e) => setLocationName(e.target.value)} />
          </label>

          <label className="modal-field">
            <span>Address</span>
            <input type="text" value={address} onChange={(e) => setAddress(e.target.value)} />
          </label>

          <div className="modal-row modal-row-3">
            <label className="modal-field">
              <span>City</span>
              <input type="text" value={city} onChange={(e) => setCity(e.target.value)} />
            </label>
            <label className="modal-field">
              <span>State</span>
              <input type="text" value={state} onChange={(e) => setState(e.target.value)} />
            </label>
            <label className="modal-field">
              <span>Zip Code</span>
              <input type="text" value={zipcode} onChange={(e) => setZipcode(e.target.value)} />
            </label>
          </div>
        </div>

        <div className="modal-footer">
          <button className="btn secondary" onClick={onClose}>Cancel</button>
          <button className="btn primary" onClick={handleSave} disabled={saving}>
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </div>
    </div>
  );
}

function TicketSkeletonCard() {
  return (
    <div className="ticket-card skeleton-ticket">
      <div className="ticket-top">
        <div className="skeleton-line skeleton-tag shimmer"></div>
        <div className="skeleton-line skeleton-date shimmer"></div>
      </div>
      <div className="skeleton-line skeleton-t-title shimmer"></div>
      <div className="skeleton-line skeleton-t-desc shimmer"></div>
      <div className="skeleton-line skeleton-t-desc-short shimmer"></div>
      <div className="skeleton-t-meta">
        <div className="skeleton-line skeleton-t-meta-item shimmer"></div>
        <div className="skeleton-line skeleton-t-meta-item shimmer"></div>
      </div>
      <div className="skeleton-line skeleton-t-btn shimmer"></div>
    </div>
  );
}

// Ticket now includes nested event_detail from the backend
type TicketWithEvent = Ticket & { event_detail: EventItem };

export default function MyTickets() {

  const { currentUser } = useAuth();

  const [tickets, setTickets] = useState<TicketWithEvent[]>([]);
  const [createdEvents, setCreatedEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingEvent, setEditingEvent] = useState<EventItem | null>(null);
  const [expandedEventId, setExpandedEventId] = useState<string | null>(null);
  const [attendeesMap, setAttendeesMap] = useState<Record<string, Attendee[]>>({});
  const [loadingAttendees, setLoadingAttendees] = useState<string | null>(null);
  const [deletingEvent, setDeletingEvent] = useState<EventItem | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [showPast, setShowPast] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      const ticketsRes = await request("/event/my-tickets/");
      const ticketsData = await ticketsRes.json();
      setTickets(ticketsData);

      if (currentUser?.user_type === "organizer") {
        const eventsRes = await request("/event/created/");
        const eventsData = await eventsRes.json();
        setCreatedEvents(eventsData);
      }
    } catch (error) {
      console.error("Failed to load data", error);
    } finally {
      setLoading(false);
    }
  }

  async function cancelTicket(eventId: string) {
    try {
      await request(`/event/unregister/${eventId}/`, { method: "POST" });
      setTickets(prev => prev.filter(t => String(t.event) !== String(eventId)));
    } catch (error) {
      console.error("Failed to cancel ticket", error);
      alert("Could not cancel ticket.");
    }
  }

  async function confirmDelete() {
    if (!deletingEvent) return;
    setDeleteLoading(true);
    try {
      const res = await request(`/event/delete/${deletingEvent.id}/`, { method: "DELETE" });
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        throw new Error(data?.detail || "Failed to delete event");
      }
      setCreatedEvents(prev => prev.filter(e => String(e.id) !== String(deletingEvent.id)));
    } catch (error: any) {
      console.error("Failed to delete event", error);
      alert(error.message || "Could not delete event.");
    } finally {
      setDeleteLoading(false);
      setDeletingEvent(null);
    }
  }

  async function toggleAttendees(eventId: string) {
    if (expandedEventId === eventId) {
      setExpandedEventId(null);
      return;
    }
    setExpandedEventId(eventId);
    if (attendeesMap[eventId]) return;
    setLoadingAttendees(eventId);
    try {
      const res = await request(`/event/get/${eventId}/attendees/`);
      if (res.ok) {
        const data = await res.json();
        setAttendeesMap(prev => ({ ...prev, [eventId]: data.attendees }));
      }
    } catch (err) {
      console.error("Failed to load attendees:", err);
    } finally {
      setLoadingAttendees(null);
    }
  }

  if (!currentUser) return null;

  const role = currentUser.user_type;

  const registeredEvents = tickets
    .map(t => t.event_detail)
    .filter(Boolean) as EventItem[];

  const now = new Date();

  const upcomingEvents = useMemo(
    () => registeredEvents.filter(e => new Date(e.datetime) >= now),
    [registeredEvents]
  );

  const pastEvents = useMemo(
    () => registeredEvents.filter(e => new Date(e.datetime) < now),
    [registeredEvents]
  );

  if (loading) {
    return (
      <div className="tickets-page">
        <div className="tickets-header">
          <div>
            <h2 className="page-title">My Tickets</h2>
            <p className="page-subtitle">
              Your registrations and organizer event management in one place.
            </p>
          </div>
          <div className="role-chip">Signed in as <strong>{role}</strong></div>
        </div>
        <section className="section">
          <div className="section-top">
            <div className="skeleton-line skeleton-section-title shimmer"></div>
          </div>
          <div className="tickets-grid">
            <TicketSkeletonCard />
            <TicketSkeletonCard />
          </div>
        </section>
        <section className="section">
          <div className="section-top">
            <div className="skeleton-line skeleton-section-title shimmer"></div>
          </div>
          <div className="tickets-grid">
            <TicketSkeletonCard />
            <TicketSkeletonCard />
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="tickets-page">

      {editingEvent && (
        <EditEventModal
          event={editingEvent}
          onClose={() => setEditingEvent(null)}
          onSaved={() => loadData()}
        />
      )}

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
              <button className="delete-modal-btn cancel" onClick={() => setDeletingEvent(null)}>Cancel</button>
              <button className="delete-modal-btn confirm" onClick={confirmDelete} disabled={deleteLoading}>
                {deleteLoading ? "Deleting..." : "Delete Event"}
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="tickets-header">
        <div>
          <h2 className="page-title">My Tickets</h2>
          <p className="page-subtitle">
            Your registrations and organizer event management in one place.
          </p>
        </div>
        <div className="role-chip">Signed in as <strong>{role}</strong></div>
      </div>

      {/* ── Organizer: Created Events ── */}
      {role === "organizer" && (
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
              {createdEvents.map(event => {
                const isExpanded = expandedEventId === String(event.id);
                const attendees = attendeesMap[String(event.id)];
                const isLoadingThis = loadingAttendees === String(event.id);

                return (
                  <div className="ticket-card" key={event.id}>
                    <div className="ticket-top">
                      <span className="tag organizer">Organizer</span>
                      <span className="date">{event.datetime}</span>
                    </div>

                    <div className="title-row">
                      <h4 className="title">{event.title}</h4>
                      <div className="title-actions">
                        <button className="edit-btn" title="Edit event" onClick={() => setEditingEvent(event)}>
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
                            stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M17 3a2.85 2.85 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
                            <path d="m15 5 4 4" />
                          </svg>
                        </button>
                        <button className="delete-btn" title="Delete event" onClick={() => setDeletingEvent(event)}>
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
                            stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M3 6h18" />
                            <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
                            <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
                          </svg>
                        </button>
                      </div>
                    </div>

                    <p className="desc">{event.description}</p>

                    <div className="meta">
                      <div>
                        <span className="meta-label">Location</span>
                        <span className="meta-value">{formatLocation(event.location_detail) || "TBD"}</span>
                      </div>
                      <div>
                        <span className="meta-label">Capacity</span>
                        <span className="meta-value">{event.capacity}</span>
                      </div>
                    </div>

                    <button className="attendees-toggle" onClick={() => toggleAttendees(String(event.id))}>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
                        stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                        <circle cx="9" cy="7" r="4" />
                        <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
                        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                      </svg>
                      <span>
                        {isExpanded ? "Hide Attendees" : "View Attendees"}
                        {attendees && ` (${attendees.length})`}
                      </span>
                      <svg
                        className={`chevron ${isExpanded ? "chevron-up" : ""}`}
                        width="12" height="12" viewBox="0 0 24 24" fill="none"
                        stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
                      >
                        <path d="m6 9 6 6 6-6" />
                      </svg>
                    </button>

                    {isExpanded && (
                      <div className="attendees-section">
                        {isLoadingThis ? (
                          <div className="attendees-loading">Loading attendees...</div>
                        ) : attendees && attendees.length > 0 ? (
                          <div className="attendees-list">
                            {attendees.map(a => (
                              <div className="attendee-row" key={a.ticket_id}>
                                <div className="attendee-avatar">
                                  {a.first_name.charAt(0)}{a.last_name.charAt(0)}
                                </div>
                                <div className="attendee-info">
                                  <span className="attendee-name">{a.first_name} {a.last_name}</span>
                                  <span className="attendee-email">{a.email}</span>
                                </div>
                                <span className="attendee-date">
                                  {new Date(a.created_at).toLocaleDateString()}
                                </span>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <div className="attendees-empty">No attendees yet</div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* ── Upcoming Registered Events ── */}
      <section className="section">
        <div className="section-top">
          <h3>Upcoming Events</h3>
          <span className="count">{upcomingEvents.length}</span>
        </div>

        {upcomingEvents.length === 0 ? (
          <div className="empty">
            <h4>No upcoming events</h4>
            <p>Go to Explore and register for an event.</p>
          </div>
        ) : (
          <div className="tickets-grid">
            {upcomingEvents.map(event => (
              <div className="ticket-card" key={event.id}>
                <div className="ticket-top">
                  <span className="tag ticket">Ticket</span>
                  <span className="date">
                    {new Date(event.datetime).toLocaleDateString("en-US", {
                      weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit"
                    })}
                  </span>
                </div>

                <h4 className="title">{event.title}</h4>
                <p className="desc">{event.description}</p>

                <div className="meta">
                  <div>
                    <span className="meta-label">Location</span>
                    <span className="meta-value">{formatLocation(event.location_detail) || "TBD"}</span>
                  </div>
                  <div>
                    <span className="meta-label">Status</span>
                    <span className="meta-value status-registered">Registered</span>
                  </div>
                </div>

                <div className="ticket-footer">
                  <button className="btn secondary" onClick={() => cancelTicket(String(event.id))}>
                    Cancel Ticket
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* ── Past Registered Events ── */}
      {pastEvents.length > 0 && (
        <section className="section">
          <div className="section-top">
            <h3>Past Events</h3>
            <span className="count">{pastEvents.length}</span>
            <button
              className="past-events-toggle"
              onClick={() => setShowPast(prev => !prev)}
            >
              {showPast ? "Hide" : "Show"}
            </button>
          </div>

          {showPast && (
            <div className="tickets-grid">
              {pastEvents.map(event => (
                <div className="ticket-card ticket-card-past" key={event.id}>
                  <div className="ticket-top">
                    <span className="tag past">Attended</span>
                    <span className="date">
                      {new Date(event.datetime).toLocaleDateString("en-US", {
                        weekday: "short", month: "short", day: "numeric", year: "numeric"
                      })}
                    </span>
                  </div>

                  <h4 className="title">{event.title}</h4>
                  <p className="desc">{event.description}</p>

                  <div className="meta">
                    <div>
                      <span className="meta-label">Location</span>
                      <span className="meta-value">{formatLocation(event.location_detail) || "TBD"}</span>
                    </div>
                    <div>
                      <span className="meta-label">Status</span>
                      <span className="meta-value status-attended">Attended</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

    </div>
  );
}