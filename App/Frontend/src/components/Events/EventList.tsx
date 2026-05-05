import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../../context/useAuth";
import type { EventItem, Ticket } from "../../types/types";
import { request } from "../../api/api";
import { titleToHash, titleToBannerSvg, titleToIcon } from "../Utils/generativeBanner";
import "./EventList.css";
import Tour from "../Tour/Tour";
import PaymentModal from "../Payment/PaymentModal";

function formatLocation(loc: EventItem["location_detail"]): string {
  if (!loc) return "";
  const parts = [loc.title, loc.address, loc.city, loc.state, loc.zipcode].filter(
    (p) => p && p.trim() !== ""
  );
  return parts.join(", ");
}

function AnimatedCount({ value }: { value: number }) {
  const [display, setDisplay] = useState(value);
  const [direction, setDirection] = useState<"up" | "down" | null>(null);
  const prevRef = useRef(value);
  const frameRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (value === prevRef.current) return;
    const dir = value < prevRef.current ? "down" : "up";
    setDirection(dir);
    const start = prevRef.current;
    const end = value;
    const steps = Math.min(Math.abs(end - start), 8);
    const stepTime = 400 / steps;
    let step = 0;

    function tick() {
      step++;
      setDisplay(start + Math.round((end - start) * (step / steps)));
      if (step < steps) {
        frameRef.current = setTimeout(tick, stepTime);
      } else {
        setDisplay(end);
        setTimeout(() => setDirection(null), 300);
      }
    }

    if (frameRef.current) clearTimeout(frameRef.current);
    frameRef.current = setTimeout(tick, stepTime);
    prevRef.current = value;
    return () => { if (frameRef.current) clearTimeout(frameRef.current); };
  }, [value]);

  return (
    <span className={`animated-count ${direction ? `count-${direction}` : ""}`}>
      {display}
    </span>
  );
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

type FilterType = "all" | "this_week" | "this_month" | "online" | "in_person";

const CATEGORIES = [
  { key: "", label: "All Categories" },
  { key: "Social", label: "Social & Community" },
  { key: "Education", label: "Education & Learning" },
  { key: "Professional", label: "Professional & Business" },
  { key: "Arts", label: "Arts & Creativity" },
  { key: "Health", label: "Health & Wellness" },
  { key: "Entertainment", label: "Entertainment & Hobbies" },
  { key: "Outdoor", label: "Outdoor & Adventure" },
  { key: "Volunteering", label: "Volunteering & Causes" },
  { key: "Markets", label: "Markets & Food" },
  { key: "Family", label: "Family & Kids" },
  { key: "Other", label: "Other" },
];

export default function EventList() {
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [events, setEvents] = useState<EventItem[]>([]);
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [catOpen, setCatOpen] = useState(false);
  const catRef = useRef<HTMLDivElement>(null);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);
  const [deletingEvent, setDeletingEvent] = useState<EventItem | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [activeFilter, setActiveFilter] = useState<FilterType>("all");
  const [showPast, setShowPast] = useState(false);
  const [showTour, setShowTour] = useState(
    (location.state as any)?.showTour === true
  );
  const [favoriteIds, setFavoriteIds] = useState<Set<string>>(new Set());
  const [togglingFav, setTogglingFav] = useState<Set<string>>(new Set());

  // Added for paid-event fake payment flow
  const [showPayment, setShowPayment] = useState(false);
  const [selectedPaidEvent, setSelectedPaidEvent] = useState<EventItem | null>(null);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (catRef.current && !catRef.current.contains(e.target as Node)) {
        setCatOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  function showToast(message: string, type: "success" | "error" = "success") {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  }

  function getEventPrice(event: EventItem): number {
    if (event.price !== undefined && event.price !== null) {
      return Number(event.price) || 0;
    }

    const savedDemoPrice = localStorage.getItem(`demo_price_${event.id}`);
    if (savedDemoPrice !== null) {
      const parsed = parseFloat(savedDemoPrice);
      return isNaN(parsed) ? 0 : parsed;
    }

    return 0;
  }

  function openPayment(event: EventItem) {
    setSelectedPaidEvent(event);
    setShowPayment(true);
  }

  async function loadEvents() {
    try {
      const res = await request("event/api/all/");
      if (!res.ok) throw new Error("Failed to load events");
      const data = await res.json();
      setEvents(data);
      if (currentUser) {
        const ticketsRes = await request("event/api/my-tickets/");
        if (ticketsRes.ok) setTickets(await ticketsRes.json());

        try {
          const favRes = await request("event/api/favorites/");
          if (favRes.ok) {
            const favData = await favRes.json();
            setFavoriteIds(new Set(favData.map((f: any) => String(f.event_id || f.event || f.id))));
          }
        } catch {
          setFavoriteIds(new Set());
        }
      } else {
        setTickets([]);
        setFavoriteIds(new Set());
      }
    } catch (err) {
      console.error("Error loading events:", err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadEvents(); }, [currentUser]);

  async function toggleFavorite(eventId: string) {
    if (!currentUser) {
      showToast("Please login to save events.", "error");
      return;
    }

    const isFav = favoriteIds.has(eventId);
    setTogglingFav(prev => new Set(prev).add(eventId));

    setFavoriteIds(prev => {
      const next = new Set(prev);
      if (isFav) next.delete(eventId);
      else next.add(eventId);
      return next;
    });

    try {
      if (isFav) {
        const res = await request(`event/api/favorites/${eventId}/`, { method: "DELETE" });
        if (!res.ok) throw new Error();
        showToast("Removed from favorites");
      } else {
        const res = await request(`event/api/favorites/${eventId}/`, { method: "POST" });
        if (!res.ok) throw new Error();
        showToast("Saved to favorites!");
      }
    } catch {
      setFavoriteIds(prev => {
        const next = new Set(prev);
        if (isFav) next.add(eventId);
        else next.delete(eventId);
        return next;
      });
      showToast("Failed to update favorite", "error");
    } finally {
      setTogglingFav(prev => {
        const next = new Set(prev);
        next.delete(eventId);
        return next;
      });
    }
  }

  const registeredEventIds = useMemo(() => {
    return new Set(tickets.map(t => String(t.event)));
  }, [tickets]);

  const now = new Date();

  const filtered = useMemo(() => {
    let list = events;
    if (!showPast) list = list.filter(e => new Date(e.datetime) >= now);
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
      list = list.filter(e => e.category === category);
    }

    if (activeFilter === "this_week") {
      const end = new Date(); end.setDate(end.getDate() + 7);
      list = list.filter(e => { const d = new Date(e.datetime); return d >= now && d <= end; });
    } else if (activeFilter === "this_month") {
      const end = new Date(); end.setMonth(end.getMonth() + 1);
      list = list.filter(e => { const d = new Date(e.datetime); return d >= now && d <= end; });
    } else if (activeFilter === "online") {
      list = list.filter(e => !e.location_detail || e.location_detail.title.toLowerCase() === "online");
    } else if (activeFilter === "in_person") {
      list = list.filter(e => e.location_detail && e.location_detail.title.toLowerCase() !== "online");
    }
    return list;
  }, [events, query, activeFilter, showPast, category]);

  const pastCount = useMemo(() => events.filter(e => new Date(e.datetime) < now).length, [events]);
  const activeCategory = CATEGORIES.find(c => c.key === category);

  async function register(eventId: string) {
    if (!currentUser) { navigate("/login"); return; }
    try {
      const res = await request(`event/api/register/${eventId}/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ event_id: eventId })
      });
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        showToast(res.status === 409
          ? data?.detail || "You are already registered for this event."
          : "Registration failed", "error");
        return;
      }
      showToast("Successfully registered!");
      await loadEvents();
    } catch (err) {
      console.error("Registration error:", err);
      showToast("Registration failed", "error");
    }
  }

  async function unregister(eventId: string) {
    try {
      const res = await request(`event/api/unregister/${eventId}/`, { method: "POST" });
      if (!res.ok) { showToast("Failed to unregister", "error"); return; }
      showToast("Successfully unregistered!");
      await loadEvents();
    } catch (err) {
      console.error("Unregister error:", err);
      showToast("Failed to unregister", "error");
    }
  }

  async function confirmDelete() {
    if (!deletingEvent) return;
    setDeleteLoading(true);
    try {
      const res = await request(`event/api/delete/${deletingEvent.id}/`, { method: "DELETE" });
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        throw new Error(data?.detail || "Failed to delete event");
      }
      setEvents(prev => prev.filter(e => String(e.id) !== String(deletingEvent.id)));
      showToast("Event deleted successfully!");
    } catch (error: any) {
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
          <SkeletonCard /><SkeletonCard /><SkeletonCard /><SkeletonCard />
        </div>
      </div>
    );
  }

  return (
    <div className="event-page">
      {showPayment && selectedPaidEvent && (
        <PaymentModal
          event={{
            id: String(selectedPaidEvent.id),
            title: selectedPaidEvent.title,
            datetime: selectedPaidEvent.datetime,
            price: getEventPrice(selectedPaidEvent),
          }}
          onClose={() => {
            setShowPayment(false);
            setSelectedPaidEvent(null);
          }}
          onSuccess={async () => {
            await register(String(selectedPaidEvent.id));
            setShowPayment(false);
            setSelectedPaidEvent(null);
          }}
        />
      )}

      {showTour && <Tour onComplete={() => setShowTour(false)} />}

      {toast && (
        <div className={`toast ${toast.type}`}>
          <span className="toast-icon">{toast.type === "success" ? "✓" : "✕"}</span>
          <span>{toast.message}</span>
        </div>
      )}

      {deletingEvent && (
        <div className="delete-overlay" onClick={() => setDeletingEvent(null)}>
          <div className="delete-modal" onClick={(e) => e.stopPropagation()}>
            <div className="delete-modal-icon">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none"
                stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 6h18" /><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
                <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
                <line x1="10" y1="11" x2="10" y2="17" /><line x1="14" y1="11" x2="14" y2="17" />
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

      <div className="page-header">
        <h2>Explore Events</h2>
        <input
          className="search"
          placeholder="Search events..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      <div className="filter-bar">
        <div className="filter-group">
          <div className="cat-dropdown" ref={catRef}>
            <button
              className={`filter-btn cat-trigger ${category ? "active" : ""}`}
              onClick={() => setCatOpen(prev => !prev)}
            >
              {activeCategory?.label || "Category"}
              <svg
                className={`cat-chevron ${catOpen ? "cat-chevron-open" : ""}`}
                width="12" height="12" viewBox="0 0 24 24" fill="none"
                stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
              >
                <path d="m6 9 6 6 6-6" />
              </svg>
            </button>
            {catOpen && (
              <div className="cat-menu">
                {CATEGORIES.map(c => (
                  <button
                    key={c.key}
                    className={`cat-option ${category === c.key ? "cat-option-active" : ""}`}
                    onClick={() => { setCategory(c.key); setCatOpen(false); }}
                  >
                    {c.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {[
            { key: "this_week", label: "This Week" },
            { key: "this_month", label: "This Month" },
            { key: "online", label: "Online" },
            { key: "in_person", label: "In Person" },
          ].map(f => (
            <button
              key={f.key}
              className={`filter-btn ${activeFilter === f.key ? "active" : ""}`}
              onClick={() => setActiveFilter(prev => prev === f.key ? "all" : f.key as FilterType)}
            >
              {f.label}
            </button>
          ))}
        </div>

        {pastCount > 0 && (
          <button
            className={`filter-btn past-toggle ${showPast ? "active" : ""}`}
            onClick={() => setShowPast(prev => !prev)}
          >
            {showPast ? "Hide Past Events" : `Past Events (${pastCount})`}
          </button>
        )}
      </div>

      <p className="event-count">
        {filtered.length} event{filtered.length !== 1 ? "s" : ""}
        {showPast && pastCount > 0 && (
          <span className="event-count-past"> · including {pastCount} past</span>
        )}
      </p>

      <div className="grid">
        {filtered.length === 0 ? (
          <div className="empty-events">
            <div className="empty-illustration">
              <svg width="120" height="100" viewBox="0 0 120 100" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" style={{ pointerEvents: "none" }}>
                <rect x="15" y="20" width="90" height="70" rx="10" fill="rgba(129,140,248,0.08)" stroke="rgba(129,140,248,0.2)" strokeWidth="1.5"/>
                <rect x="15" y="20" width="90" height="22" rx="10" fill="rgba(129,140,248,0.15)"/>
                <rect x="15" y="32" width="90" height="10" fill="rgba(129,140,248,0.15)"/>
                <circle cx="38" cy="20" r="5" fill="rgba(15,20,40,1)" stroke="rgba(129,140,248,0.35)" strokeWidth="1.5"/>
                <circle cx="82" cy="20" r="5" fill="rgba(15,20,40,1)" stroke="rgba(129,140,248,0.35)" strokeWidth="1.5"/>
                <circle cx="28" cy="58" r="3" fill="rgba(255,255,255,0.07)"/>
                <circle cx="39" cy="58" r="3" fill="rgba(255,255,255,0.07)"/>
                <circle cx="50" cy="58" r="3" fill="rgba(255,255,255,0.07)"/>
                <circle cx="61" cy="58" r="3" fill="rgba(255,255,255,0.07)"/>
                <circle cx="28" cy="72" r="3" fill="rgba(255,255,255,0.07)"/>
                <circle cx="39" cy="72" r="3" fill="rgba(255,255,255,0.07)"/>
                <circle cx="50" cy="72" r="3" fill="rgba(255,255,255,0.07)"/>
                <circle cx="61" cy="72" r="3" fill="rgba(255,255,255,0.07)"/>
                <circle cx="86" cy="68" r="14" fill="rgba(15,20,40,0.9)" stroke="rgba(56,189,248,0.3)" strokeWidth="1.5"/>
                <circle cx="86" cy="68" r="8" fill="none" stroke="rgba(56,189,248,0.5)" strokeWidth="1.5"/>
                <line x1="92" y1="74" x2="98" y2="80" stroke="rgba(56,189,248,0.5)" strokeWidth="2" strokeLinecap="round"/>
              </svg>
            </div>
            {query ? (
              <>
                <h3 className="empty-title">No results found</h3>
                <p className="empty-subtitle">We couldn't find any events matching <strong className="empty-query">"{query}"</strong></p>
              </>
            ) : (
              <>
                <h3 className="empty-title">No events here</h3>
                <p className="empty-subtitle">Try a different filter or check back soon</p>
              </>
            )}
          </div>
        ) : (
          filtered.map((event, index) => {
            const locationStr = formatLocation(event.location_detail);
            const isRegistered = registeredEventIds.has(String(event.id));
            const seatsLeft = event.remaining_capacity ?? event.capacity;
            const isFull = seatsLeft <= 0;
            const isOwner = currentUser && String(currentUser.id) === String(event.organizer_id);
            const isPast = new Date(event.datetime) < now;
            const hash = titleToHash(event.title);
            const glowHue = hash % 360;
            const bannerSvg = titleToBannerSvg(event.title);
            const isFav = favoriteIds.has(String(event.id));
            const price = getEventPrice(event);
            const isFree = price === 0;

            return (
              <div
                key={event.id}
                className={`event-card ${isPast ? "event-card-past" : ""} ${isRegistered ? "event-card-registered" : ""}`}
                style={{
                  ["--glow-color" as any]: `hsla(${glowHue}, 70%, 55%, 0.18)`,
                  animationDelay: `${index * 60}ms`,
                }}
              >
                <div
                  className="event-banner"
                  style={{
                    backgroundImage: `url("${bannerSvg}")`,
                    backgroundSize: "cover",
                    backgroundPosition: "center",
                  }}
                >
                  <span className="event-banner-icon">{titleToIcon(event.title)}</span>
                  <span className="event-banner-date">
                    {new Date(event.datetime).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                  </span>
                </div>

                <div className="event-body">
                  <div className="event-top">
                    <span className={`badge ${isPast ? "badge-past" : isFull ? "badge-full" : ""}`}>
                      {isPast ? "Ended" : isFull ? "Full" : (
                        <><AnimatedCount value={seatsLeft} />&nbsp;seats left</>
                      )}
                    </span>
                    <div className="event-top-right">
                      <button
                        className={`fav-btn ${isFav ? "fav-btn-active" : ""}`}
                        onClick={(e) => { e.preventDefault(); toggleFavorite(String(event.id)); }}
                        disabled={togglingFav.has(String(event.id))}
                        title={isFav ? "Remove from saved" : "Save event"}
                      >
                        <svg width="16" height="16" viewBox="0 0 24 24"
                          fill={isFav ? "currentColor" : "none"}
                          stroke="currentColor" strokeWidth="2"
                          strokeLinecap="round" strokeLinejoin="round"
                        >
                          <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                        </svg>
                      </button>
                      {isOwner && !isPast && (
                        <button
                          className="delete-btn-explore"
                          title="Delete event"
                          onClick={() => setDeletingEvent(event)}
                        >
                          <svg width="12" height="12" viewBox="0 0 24 24" fill="none"
                            stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M3 6h18" /><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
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
                    <div><strong>Location:</strong> {locationStr || "TBD"}</div>
                    <div><strong>Capacity:</strong> {event.capacity}</div>
                  </div>

                  <div className="event-actions">
                    {isPast ? (
                      <span className="event-ended-text">This event has ended</span>
                    ) : !currentUser ? (
                      <button
                        className="btn-action primary"
                        onClick={() => showToast("Please login or sign up to continue.", "error")}
                      >
                        {isFree ? "Register" : `Buy Ticket · $${price.toFixed(2)}`}
                      </button>
                    ) : isOwner ? (
                      <span className="event-ended-text">Your event</span>
                    ) : isRegistered ? (
                      <button className="btn-action secondary" onClick={() => unregister(String(event.id))}>
                        Unregister
                      </button>
                    ) : (
                      <button
                        className="btn-action primary"
                        onClick={() => {
                          if (isFree) {
                            register(String(event.id));
                          } else {
                            openPayment(event);
                          }
                        }}
                        disabled={isFull}
                      >
                        {isFull ? "Event Full" : isFree ? "Register" : `Buy Ticket · $${price.toFixed(2)}`}
                      </button>
                    )}
                    <Link to={`/event/api/${event.id}`} className="btn-action secondary">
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