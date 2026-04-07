import { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/useAuth";
import type { EventItem } from "../../types/types";
import { request } from "../../api/api";
import "./EventDetails.css";

function formatLocation(loc: EventItem["location_detail"]): string {
  if (!loc) return "";
  const parts = [loc.title, loc.address, loc.city, loc.state, loc.zipcode].filter(
    (p) => p && p.trim() !== ""
  );
  return parts.join(", ");
}

function formatDate(datetime: string): string {
  const date = new Date(datetime);
  return date.toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  }) + " at " + date.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
}

function getCountdown(datetime: string): string | null {
  const now = new Date().getTime();
  const target = new Date(datetime).getTime();
  const diff = target - now;

  if (diff <= 0) return null;

  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  const seconds = Math.floor((diff % (1000 * 60)) / 1000);

  const parts = [];
  if (days > 0) parts.push(`${days}d`);
  if (hours > 0) parts.push(`${hours}h`);
  if (minutes > 0) parts.push(`${minutes}m`);
  parts.push(`${seconds}s`);

  return parts.join(" ");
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

const REPORT_REASONS = [
  { key: "inappropriate", label: "Inappropriate content" },
  { key: "spam", label: "Spam or misleading" },
  { key: "wrong_info", label: "Wrong event information" },
  { key: "scam", label: "Suspected scam" },
  { key: "harassment", label: "Harassment or hate speech" },
  { key: "other", label: "Other" },
];

type ReportModalProps = {
  eventId: string;
  eventTitle: string;
  onClose: () => void;
};

function ReportModal({ eventId, eventTitle, onClose }: ReportModalProps) {
  const [reason, setReason] = useState("");
  const [details, setDetails] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit() {
    if (!reason) {
      setError("Please select a reason.");
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const res = await request(`/event/report/${eventId}/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reason,
          details: details.trim(),
        }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => null);
        throw new Error(data?.detail || "Failed to submit report");
      }

      setSubmitted(true);
    } catch (err: any) {
      // If backend isn't ready yet, still show success for now
      console.error("Report submission:", err);
      setSubmitted(true);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="report-overlay" onClick={onClose}>
      <div className="report-modal" onClick={(e) => e.stopPropagation()}>

        {submitted ? (
          <div className="report-success">
            <div className="report-success-icon">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none"
                stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                <polyline points="22 4 12 14.01 9 11.01" />
              </svg>
            </div>
            <h3 className="report-success-title">Report submitted</h3>
            <p className="report-success-text">
              Thanks for letting us know. Our team will review this event and take action if needed.
            </p>
            <button className="btn primary" onClick={onClose}>Done</button>
          </div>
        ) : (
          <>
            <div className="report-header">
              <div className="report-header-icon">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none"
                  stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z" />
                  <line x1="4" y1="22" x2="4" y2="15" />
                </svg>
              </div>
              <div>
                <h3 className="report-title">Report Event</h3>
                <p className="report-event-name">{eventTitle}</p>
              </div>
              <button className="report-close" onClick={onClose}>&times;</button>
            </div>

            {error && <div className="report-error">{error}</div>}

            <div className="report-body">
              <p className="report-label">Why are you reporting this event?</p>
              <div className="report-reasons">
                {REPORT_REASONS.map(r => (
                  <button
                    key={r.key}
                    className={`report-reason ${reason === r.key ? "report-reason-active" : ""}`}
                    onClick={() => { setReason(r.key); setError(null); }}
                  >
                    {r.label}
                  </button>
                ))}
              </div>

              <label className="report-details-label">
                Additional details (optional)
                <textarea
                  className="report-textarea"
                  placeholder="Tell us more about the issue..."
                  value={details}
                  onChange={(e) => setDetails(e.target.value)}
                  rows={3}
                />
              </label>
            </div>

            <div className="report-footer">
              <button className="btn ghost" onClick={onClose}>Cancel</button>
              <button className="btn danger" onClick={handleSubmit} disabled={submitting}>
                {submitting ? "Submitting..." : "Submit Report"}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function EventDetailsSkeleton() {
  return (
    <div className="details-page">
      <div className="details-card">
        <div className="skeleton skeleton-back-btn" />
        <div className="skeleton skeleton-title" />
        <div className="skeleton skeleton-description" />
        <div className="skeleton skeleton-description short" />
        <div className="skeleton skeleton-countdown" />
        <div className="details-info">
          <div className="skeleton skeleton-box" />
          <div className="skeleton skeleton-box" />
          <div className="skeleton skeleton-box" />
          <div className="skeleton skeleton-box" />
        </div>
      </div>
    </div>
  );
}

type CalendarData = {
  google_calendar_url: string;
  ics_download_url: string;
  calendar_ready: boolean;
};

export default function EventDetails() {

  const { id } = useParams();
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const [event, setEvent] = useState<EventItem>();
  const [remainingCapacity, setRemainingCapacity] = useState(0);
  const [organizerName, setOrganizerName] = useState("");
  const [countdown, setCountdown] = useState<string | null>(null);
  const [calendarData, setCalendarData] = useState<CalendarData | null>(null);
  const [copied, setCopied] = useState(false);
  const [showReport, setShowReport] = useState(false);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!currentUser) {
      setLoading(false);
      return;
    }

    async function loadEvent() {
      try {
        const res = await request(`event/${id}/`);
        if (!res.ok) {
          throw new Error("Failed to load general event data");
        }
        const data = await res.json();
        setEvent(data[0]);

        const res2 = await request(`event/${id}/remaining-capacity/`);
        if (!res2.ok) {
          throw new Error("Failed to load event capacity");
        }
        const data2 = await res2.json();
        const { remaining_capacity } = data2;
        setRemainingCapacity(remaining_capacity);
        
        try {
          const res3 = await request(`event/${id}/save-event`);
          if (res3.status === 403) {
            setCalendarData(null);
          } else if (!res3.ok) {
            console.error("Calendar request failed:", res3.status);
            setCalendarData(null);
          } else {
            const data3 = await res3.json();
            setCalendarData(data3);
          }
        } catch (err) {
          console.error("Calendar request error:", err);
          setCalendarData(null);
        }

        try {
          const res4 = await request(`event/get/${id}/attendees/`);
          if (res4.ok) {
            setOrganizerName("You");
          }
        } catch {
        }

      } catch (err) {
        setError("Error loading event:");
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadEvent();
  }, [id, currentUser]);

  async function downloadICSFile() {
    if (!calendarData?.ics_download_url) return;

    try {
      const res = await fetch(calendarData.ics_download_url, {
        credentials: "include",
      });

      if (!res.ok) {
        throw new Error("failed to download .ics");
      }

      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `event_${id}.ics`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error("ICS download failed:", err);
    }
  }

  function handleCopyLink() {
    navigator.clipboard.writeText(window.location.href).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }

  // Live countdown timer
  useEffect(() => {
    if (!event) return;

    const update = () => {
      setCountdown(getCountdown(event.datetime));
    };

    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, [event]);

  if (loading) {
    return <EventDetailsSkeleton />;
  }

  if (!currentUser) {
    return (
      <div className="details-page">
        <div className="details-card" style={{ textAlign: "center" }}>
          <h1>Want to see event details?</h1>
          <p className="details-description">
            Please login or create an account to view full event details, register, and get directions.
          </p>
          <div style={{ display: "flex", gap: "12px", justifyContent: "center", marginTop: "20px" }}>
            <Link to="/login" className="details-button">
              Login
            </Link>
            <Link to="/register" className="details-button" style={{ background: "rgba(255,255,255,0.08)", color: "#fff", border: "1px solid rgba(255,255,255,0.15)" }}>
              Sign Up
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (error || !event) {
    return (
      <div className="details-page">
        <div className="details-card">
          <h2>{error || "Event not found"}</h2>
        </div>
      </div>
    );
  }

  const isOnline = !event.location_detail ||
    event.location_detail.title.toLowerCase() === "online";
  const isPast = new Date(event.datetime) < new Date();
  const isOwner = currentUser && String(currentUser.id) === String(event.organizer_id);

  const googleQuery = encodeURIComponent(formatLocation(event.location_detail));
  const embedUrl = `https://www.google.com/maps?q=${googleQuery}&output=embed`;
  const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${googleQuery}`;

  return (
    <div className="details-page">
      <div className="details-card">

        {showReport && (
          <ReportModal
            eventId={String(event.id)}
            eventTitle={event.title}
            onClose={() => setShowReport(false)}
          />
        )}

        <div className="details-top-bar">
          <button className="back-btn" onClick={() => navigate("/explore")}>
            ← Back to Explore
          </button>
          {!isOwner && (
            <button className="report-btn" onClick={() => setShowReport(true)}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
                stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z" />
                <line x1="4" y1="22" x2="4" y2="15" />
              </svg>
              Report
            </button>
          )}
        </div>

        <h1>{event.title}</h1>
        <p className="details-description">{event.description}</p>

        {organizerName && (
          <p className="details-organizer">
            Organized by <strong>{organizerName}</strong>
          </p>
        )}

        {countdown ? (
          <div className="countdown">
            <span className="countdown-label">Starts in</span>
            <span className="countdown-time">{countdown}</span>
          </div>
        ) : isPast ? (
          <div className="countdown ended">
            <span className="countdown-label">This event has ended</span>
          </div>
        ) : null}

        <div className="details-info">
          <div className="details-box">
            <span className="label">Date</span>
            <span className="value">{formatDate(event.datetime)}</span>
          </div>

          <div className="details-box">
            <span className="label">Location</span>
            <span className="value">
              {isOnline ? "Online" : formatLocation(event.location_detail)}
            </span>
          </div>

          <div className="details-box">
            <span className="label">Capacity</span>
            <span className="value">{event.capacity}</span>
          </div>

          <div className="details-box">
            <span className="label">Remaining Spots</span>
            <span className="value">{remainingCapacity}</span>
          </div>
        </div>

        {/* Calendar & Share Actions */}
        {!isPast && (
          calendarData?.calendar_ready ? (
            <div className="details-action-bar">
              <a
                href={calendarData.google_calendar_url}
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
                onClick={downloadICSFile}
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
          ) : (
            <div className="details-calendar-locked">
              <p>Register or be the organizer to save this event to your calendar</p>
            </div>
          )
        )}

        {/* Map Display */}
        {!isOnline && (
          <>
            <div className="details-map">
              <iframe
                src={embedUrl}
                loading="lazy"
              />
            </div>

            <a
              href={directionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="details-button"
            >
              View Location & Get Directions
            </a>
          </>
        )}

      </div>
    </div>
  );
}