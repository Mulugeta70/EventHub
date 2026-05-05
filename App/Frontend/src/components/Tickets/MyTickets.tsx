import { useEffect, useMemo, useState } from "react";
import { useAuth } from "../../context/useAuth";
import { request } from "../../api/api";
import type { EventItem, Ticket } from "../../types/types";
import "../Events/EventDetails.css";
import "./MyTickets.css";


function formatLocation(loc: EventItem["location_detail"]): string {
  if (!loc) return "";
  const parts = [loc.title, loc.address, loc.city, loc.state, loc.zipcode].filter(
    (p) => p && p.trim() !== ""
  );
  return parts.join(", ");
}

function formatDatetime(datetime: string): string {
  return new Date(datetime).toLocaleDateString("en-US", {
    weekday: "short", month: "short", day: "numeric",
    hour: "numeric", minute: "2-digit"
  });
}

function buildGoogleCalendarUrl(event: EventItem): string {
  const start = new Date(event.datetime);
  const end = new Date(start.getTime() + 2 * 60 * 60 * 1000);
  const fmt = (d: Date) =>
    d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const location = formatLocation(event.location_detail) || "Online";
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: event.title,
    dates: `${fmt(start)}/${fmt(end)}`,
    details: event.description,
    location,
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

function downloadIcsFile(event: EventItem) {
  const start = new Date(event.datetime);
  const end = new Date(start.getTime() + 2 * 60 * 60 * 1000);
  const fmt = (d: Date) =>
    d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const location = formatLocation(event.location_detail) || "Online";
  const ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//EventHub//EN",
    "BEGIN:VEVENT",
    `DTSTART:${fmt(start)}`,
    `DTEND:${fmt(end)}`,
    `SUMMARY:${event.title}`,
    `DESCRIPTION:${event.description.replace(/\n/g, "\\n")}`,
    `LOCATION:${location}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
  const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${event.title.replace(/[^a-zA-Z0-9]/g, "_")}.ics`;
  a.click();
  URL.revokeObjectURL(url);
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
      const res = await request(`event/api/update/${event.id}/`, {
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
        console.error("Update failed:", res.status, data);
        throw new Error(data?.detail || `Failed to update event (${res.status})`);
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

type TicketWithEvent = Ticket & { event_detail: EventItem };

function TicketActions({ event }: { event: EventItem }) {
  const [copied, setCopied] = useState(false);

  function handleCopyLink() {
    const url = `${window.location.origin}/event/api/${event.id}`;
    navigator.clipboard.writeText(url).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }

  return (
    <div className="details-action-bar">
      <a
        href={buildGoogleCalendarUrl(event)}
        target="_blank"
        rel="noopener noreferrer"
        className="details-action-btn calendar-btn"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
          stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
          <line x1="16" y1="2" x2="16" y2="6" />
          <line x1="8" y1="2" x2="8" y2="6" />
          <line x1="3" y1="10" x2="21" y2="10" />
        </svg>
        Add to Google Calendar
      </a>

      <button
        type="button"
        className="details-action-btn ics-btn"
        onClick={() => downloadIcsFile(event)}
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
          stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
          <polyline points="7 10 12 15 17 10" />
          <line x1="12" y1="15" x2="12" y2="3" />
        </svg>
        Download .ics
      </button>

      <button
        type="button"
        className="details-action-btn copy-btn"
        onClick={handleCopyLink}
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
          stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
          <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
        </svg>
        {copied ? "Copied!" : "Copy Link"}
      </button>
    </div>
  );
}

export default function MyTickets() {

  const { currentUser } = useAuth();

  const [tickets, setTickets] = useState<TicketWithEvent[]>([]);
  const [createdEvents, setCreatedEvents] = useState<EventItem[]>([]);
  const [allEvents, setAllEvents] = useState<EventItem[]>([]);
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
      const ticketsRes = await request("/event/api/my-tickets/");
      const ticketsData = await ticketsRes.json();
      setTickets(ticketsData);

      if (currentUser?.user_type === "organizer") {
        const eventsRes = await request("/event/api/created/");
        const eventsData = await eventsRes.json();
        setCreatedEvents(eventsData);
      }

      if (currentUser?.user_type === "admin") {
        const allRes = await request("/event/api/all/");
        const allData = await allRes.json();
        setAllEvents(allData);
      }
    } catch (error) {
      console.error("Failed to load data", error);
    } finally {
      setLoading(false);
    }
  }

  async function cancelTicket(eventId: string) {
    try {
      await request(`/event/api/unregister/${eventId}/`, { method: "POST" });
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
      const res = await request(`/event/api/delete/${deletingEvent.id}/`, { method: "DELETE" });
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        throw new Error(data?.detail || "Failed to delete event");
      }
      setCreatedEvents(prev => prev.filter(e => String(e.id) !== String(deletingEvent.id)));
      setAllEvents(prev => prev.filter(e => String(e.id) !== String(deletingEvent.id)));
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
      const res = await request(`/event/api/get/${eventId}/attendees/`);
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

      {/* ── Admin: All Events ── */}
      {role === "admin" && (
        <section className="section">
          <div className="section-top">
            <h3>All Events</h3>
            <span className="count">{allEvents.length}</span>
          </div>

          {allEvents.length === 0 ? (
            <div className="empty">
              <h4>No events found</h4>
              <p>There are no events in the system.</p>
            </div>
          ) : (
            <div className="tickets-grid">
              {allEvents.map(event => (
                <div className="ticket-card" key={event.id}>
                  <div className="ticket-top">
                    <span className="tag admin-tag">Admin</span>
                    <span className="date">{formatDatetime(event.datetime)}</span>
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
                </div>
              ))}
            </div>
          )}
        </section>
      )}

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
                      <span className="date">{formatDatetime(event.datetime)}</span>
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

                    <button
                      className="attendees-toggle"
                      onClick={() => toggleAttendees(String(event.id))}
                    >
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
                  <span className="date">{formatDatetime(event.datetime)}</span>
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

                <TicketActions event={event} />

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