import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../../context/useAuth";
import type { EventItem, Ticket } from "../../types/types";
import { request } from "../../api/api";
import "./EventList.css";
import Tour from "../Tour/Tour";

function formatLocation(loc: EventItem["location_detail"]): string {
  if (!loc) return "";
  const parts = [loc.title, loc.address, loc.city, loc.state, loc.zipcode].filter(
    (p) => p && p.trim() !== ""
  );
  return parts.join(", ");
}

/** Generate a unique gradient from event title */
function titleToGradient(title: string): string {
  let hash = 0;
  for (let i = 0; i < title.length; i++) {
    hash = title.charCodeAt(i) + ((hash << 5) - hash);
  }
  const h1 = Math.abs(hash) % 360;
  const h2 = (h1 + 40 + (Math.abs(hash >> 8) % 60)) % 360;
  return `linear-gradient(135deg, hsl(${h1}, 70%, 25%), hsl(${h2}, 60%, 18%))`;
}

/** Get an emoji icon based on event title keywords */
function titleToIcon(title: string): string {
  const t = title.toLowerCase();
  if (t.includes("network")) return "🤝";
  if (t.includes("ai") || t.includes("tech") || t.includes("hack")) return "💻";
  if (t.includes("music") || t.includes("concert")) return "🎵";
  if (t.includes("sport") || t.includes("game") || t.includes("play")) return "🏆";
  if (t.includes("food") || t.includes("cook") || t.includes("dinner")) return "🍽️";
  if (t.includes("art") || t.includes("design") || t.includes("creative")) return "🎨";
  if (t.includes("birthday") || t.includes("party") || t.includes("celebration")) return "🎉";
  if (t.includes("workshop") || t.includes("class") || t.includes("learn")) return "📚";
  if (t.includes("meeting") || t.includes("conference")) return "📋";
  if (t.includes("cyber") || t.includes("security")) return "🔒";
  return "📅";
}

function SkeletonCard() {
  return (
    <div className="event-card skeleton-card">
      <div className="skeleton-banner shimmer"></div>
      <div className="event-body">
        <div className="skeleton-line skeleton-badge shimmer"></div>
        <div className="skeleton-line skeleton-title shimmer"></div>
        <div className="skeleton-line skeleton-desc shimmer"></div>
        <div className="skeleton-line skeleton-desc-short shimmer"></div>
        <div className="skeleton-meta">
          <div className="skeleton-line skeleton-meta-item shimmer"></div>
          <div className="skeleton-line skeleton-meta-item shimmer"></div>
        </div>
        <div className="skeleton-actions">
          <div className="skeleton-line skeleton-btn shimmer"></div>
          <div className="skeleton-line skeleton-btn shimmer"></div>
        </div>
      </div>
    </div>
  );
}

type FilterType = "all" | "this_week" | "this_month" | "online" | "in_person" | 
"Social" | "Education" | "Professional" | "Arts" | "Health" | "Entertainment" | 
"Outdoor" | "Volunteering" | "Markets" | "Family" | "Other" | "AllCat";

/*
Social & Community => social
Education & Learning => education
Professional & Business => professional
Arts & Creativity => arts
Health & Wellness => health
Entertainment & Hobbies => entertainment
Outdoor & Adventure => outdoor
Volunteering & Causes => volunteering
Markets & Food => markets
Family & Kids => family
Other => other
*/

export default function EventList() {
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [events, setEvents] = useState<EventItem[]>([]);
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);
  const [deletingEvent, setDeletingEvent] = useState<EventItem | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [activeFilter, setActiveFilter] = useState<FilterType>("all");
  const [showTour, setShowTour] = useState(
    (location.state as any)?.showTour === true
  );

  function showToast(message: string, type: "success" | "error" = "success") {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  }

  async function loadEvents() {
    try {
      const res = await request("event/all/");
      if (!res.ok) {
        throw new Error("Failed to load events");
      }
      const data = await res.json();
      setEvents(data);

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

  useEffect(() => {
    loadEvents();
  }, [currentUser]);

  const registeredEventIds = useMemo(() => {
    return new Set(tickets.map(t => String(t.event)));
  }, [tickets]);

  const now = new Date();

  const filtered = useMemo(() => {
    let list = events;

    const q = query.trim().toLowerCase();
    if (q) {
      list = list.filter((e) => {
        const locationStr = formatLocation(e.location_detail);
        return (
          e.title.toLowerCase().includes(q) ||
          e.description.toLowerCase().includes(q) ||
          locationStr.toLowerCase().includes(q)
        );
      });
    }

    if (category) {
      list = list.filter(e => {
        console.log("CATEGORY FILTER")
        if (category === "AllCat") {
          return list;
        }
        return e.category === category;
      });
    }

    if (activeFilter === "this_week") {
      const weekFromNow = new Date();
      weekFromNow.setDate(weekFromNow.getDate() + 7);
      list = list.filter(e => {
        const d = new Date(e.datetime);
        return d >= now && d <= weekFromNow;
      });
    } else if (activeFilter === "this_month") {
      const monthFromNow = new Date();
      monthFromNow.setMonth(monthFromNow.getMonth() + 1);
      list = list.filter(e => {
        const d = new Date(e.datetime);
        return d >= now && d <= monthFromNow;
      });
    } else if (activeFilter === "online") {
      list = list.filter(e =>
        !e.location_detail || e.location_detail.title.toLowerCase() === "online"
      );
    } else if (activeFilter === "in_person") {
      list = list.filter(e =>
        e.location_detail && e.location_detail.title.toLowerCase() !== "online"
      );
    }

    return list;
  }, [events, query, activeFilter]);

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
      loadEvents();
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
      loadEvents();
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
        <div className="page-header">
          <h2>Explore Events</h2>
          <div className="skeleton-line skeleton-search shimmer"></div>
        </div>
        <div className="grid">
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </div>
      </div>
    );
  }

  return (
    <div className="event-page">

      {showTour && <Tour onComplete={() => setShowTour(false)} />}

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

      <span className="field">Time</span>

      {/* Filter Buttons */}
      <div className="filters">
        <div className="filter-group">
          {[
            { key: "all", label: "All" },
            { key: "this_week", label: "This Week" },
            { key: "this_month", label: "This Month" },
            { key: "online", label: "Online" },
            { key: "in_person", label: "In Person" },
          ].map(f => (
            <button
              key={f.key}
              className={`filter-btn ${activeFilter === f.key ? "active" : ""}`}
              onClick={() => setActiveFilter(f.key as FilterType)}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>


        {/*
        Social & Community => Social
        Education & Learning => Education
        Professional & Business => Professional
        Arts & Creativity => Arts
        Health & Wellness => Health
        Entertainment & Hobbies => Entertainment
        Outdoor & Adventure => Outdoor
        Volunteering & Causes => Volunteering
        Markets & Food => Markets
        Family & Kids => Family
        Other => Other
        */}

      <span className="field">Category</span>

      {/* Category Selector */}
      <div className="categories">
        <label className="field">
          <select
            className="custom-drop"
            value={category}
            onChange={(e) => {
              console.log(e.target.value);
              setCategory(e.target.value);
              setActiveFilter(e.target.value as FilterType);
            }
            }
          >
            <option className="dropdown-item" value="AllCat">All Categories</option>
            <option className="dropdown-item" value="Social">Social & Community</option>
            <option className="dropdown-item" value="Education">Education & Learning</option>
            <option className="dropdown-item" value="Professional">Professional & Business</option>
            <option className="dropdown-item" value="Arts">Arts & Creativity</option>
            <option className="dropdown-item" value="Health">Health & Wellness</option>
            <option className="dropdown-item" value="Entertainment">Entertainment & Hobbies</option>
            <option className="dropdown-item" value="Outdoor">Outdoor & Adventure</option>
            <option className="dropdown-item" value="Volunteering">Volunteering & Causes</option>
            <option className="dropdown-item" value="Markets">Markets & Food</option>
            <option className="dropdown-item" value="Family">Family & Kids</option>
            <option className="dropdown-item" value="Other">Other</option>
        </select>
        </label>
      </div>

      {/* Event Count */}
      <p className="event-count">
        {filtered.length} event{filtered.length !== 1 ? "s" : ""}
      </p>

      <div className="grid">
        {filtered.length === 0 ? (
          <div className="empty-events">
            <h3>No events found</h3>
            <p>Check back soon or try a different filter.</p>
          </div>
        ) : (
          filtered.map((event) => {
            const locationStr = formatLocation(event.location_detail);
            const isRegistered = registeredEventIds.has(String(event.id));
            const seatsLeft = event.remaining_capacity ?? event.capacity;
            const isFull = seatsLeft <= 0;
            const isOwner = currentUser && String(currentUser.id) === String(event.organizer_id);
            const isPast = new Date(event.datetime) < now;

            return (
              <div key={event.id} className="event-card">

                {/* Gradient Banner */}
                <div
                  className="event-banner"
                  style={{ background: titleToGradient(event.title) }}
                >
                  <span className="event-banner-icon">{titleToIcon(event.title)}</span>
                  <span className="event-banner-date">
                    {new Date(event.datetime).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                  </span>
                </div>

                <div className="event-body">
                  <div className="event-top">
                    <span className={`badge ${isFull ? "badge-full" : ""}`}>
                      {isPast ? "Ended" : isFull ? "Full" : `${seatsLeft} seats left`}
                    </span>
                    <div className="event-top-right">
                      <span>
                        {new Date(event.datetime).toLocaleDateString()}
                      </span>
                      {isOwner && !isPast && (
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
                    {isPast ? (
                      <span className="event-ended-text">This event has ended</span>
                    ) : !currentUser ? (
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
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}