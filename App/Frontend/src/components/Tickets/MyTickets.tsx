import { useEffect, useState } from "react";
import { useAuth } from "../../context/useAuth";
import { request } from "../../api/api";
import type { EventItem, Ticket } from "../../types/types";
import "./MyTickets.css";

export default function MyTickets() {

  const { currentUser } = useAuth();

  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);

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

  async function cancelTicket(ticketId: string) {

    try {

      await request(`/event/unregister/${ticketId}/`, {
        method: "DELETE",
      });

      setTickets(prev => prev.filter(t => t.id !== ticketId));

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

                  <h4 className="title">{event.title}</h4>

                  <p className="desc">{event.description}</p>

                  <div className="meta">

                    <div>
                      <span className="meta-label">Location</span>
                      <span className="meta-value">{event.location}</span>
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
                    <span className="meta-value">{event.location}</span>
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
