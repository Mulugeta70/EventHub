import { useEffect, useState } from "react";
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

/* ── Main Page ── */

export default function MyTickets() {

  const { currentUser } = useAuth();

  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingEvent, setEditingEvent] = useState<EventItem | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {

    try {

      const ticketsRes = await request("/tickets/");
      const eventsRes = await request("/events/");

      const ticketsData = await ticketsRes.json();
      const eventsData = await eventsRes.json();

      setTickets(ticketsData);
      setEvents(eventsData);

    } catch (error) {

      console.error("Failed to load tickets", error);

    } finally {

      setLoading(false);

    }
  }

  async function cancelTicket(eventId: string) {

    try {

      const res = await request(`/event/unregister/${eventId}/`, {
        method: "POST",
      });

      if (!res.ok) throw new Error("Cancel failed");

      setTickets(prev => prev.filter(t => t.event_id !== eventId));

    } catch (error) {

      console.error("Failed to cancel ticket", error);
      alert("Could not cancel ticket.");

    }
  }

  if (!currentUser) {
    return null;
  }

  const role = currentUser.user_type;

  const createdEvents =
    role === "organizer"
      ? events.filter(e => e.organizer_id === currentUser.id)
      : [];

  const registeredEvents = tickets.map(ticket =>
    events.find(e => e.id === ticket.event_id)
  ).filter(Boolean) as EventItem[];

  if (loading) {
    return (
      <div className="tickets-page">
        <h2>Loading tickets...</h2>
      </div>
    );
  }

  return (
    <div className="tickets-page">

      {/* Edit Modal */}
      {editingEvent && (
        <EditEventModal
          event={editingEvent}
          onClose={() => setEditingEvent(null)}
          onSaved={() => loadData()}
        />
      )}

      <div className="tickets-header">
        <div>
          <h2 className="page-title">My Tickets</h2>
          <p className="page-subtitle">
            Your registrations and organizer event management in one place.
          </p>
        </div>

        <div className="role-chip">
          Signed in as <strong>{role}</strong>
        </div>
      </div>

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

              {createdEvents.map(event => (

                <div className="ticket-card" key={event.id}>

                  <div className="ticket-top">
                    <span className="tag organizer">Organizer</span>
                    <span className="date">{event.datetime}</span>
                  </div>

                  <div className="title-row">
                    <h4 className="title">{event.title}</h4>
                    <button
                      className="edit-btn"
                      title="Edit event"
                      onClick={() => setEditingEvent(event)}
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
                        stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M17 3a2.85 2.85 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
                        <path d="m15 5 4 4" />
                      </svg>
                    </button>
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

            {registeredEvents.map(event => (

              <div className="ticket-card" key={event.id}>

                <div className="ticket-top">
                  <span className="tag ticket">Ticket</span>
                  <span className="date">{event.datetime}</span>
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
                    <span className="meta-value">Registered</span>
                  </div>

                </div>

                <div className="ticket-footer">

                  <button
                    className="btn secondary"
                    onClick={() => cancelTicket(event.id)}
                  >
                    Cancel Ticket
                  </button>

                </div>

              </div>

            ))}

          </div>

        )}

      </section>

    </div>
  );
}