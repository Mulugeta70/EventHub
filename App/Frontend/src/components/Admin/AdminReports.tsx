import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/useAuth";
import { request } from "../../api/api";
import type { Report } from "../../types/types";
import "./AdminReports.css";

function formatDatetime(datetime: string): string {
  return new Date(datetime).toLocaleDateString("en-US", {
    weekday: "short", month: "short", day: "numeric",
    hour: "numeric", minute: "2-digit"
  });
}

function ReportSkeletonCard() {
  return (
    <div className="ticket-card skeleton-ticket">
      <div className="ticket-top">
        <div className="skeleton-line skeleton-tag shimmer"></div>
        <div className="skeleton-line skeleton-date shimmer"></div>
      </div>
      <div className="skeleton-line skeleton-t-title shimmer"></div>
      <div className="skeleton-line skeleton-t-desc shimmer"></div>
      <div className="skeleton-t-meta">
        <div className="skeleton-line skeleton-t-meta-item shimmer"></div>
        <div className="skeleton-line skeleton-t-meta-item shimmer"></div>
      </div>
    </div>
  );
}

export default function AdminReports() {
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [deletingEventId, setDeletingEventId] = useState<string | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  useEffect(() => {
    async function loadReports() {
      try {
        const res = await request("event/api/reports/");
        if (res.ok) {
          const data = await res.json();
          setReports(data);
        }
      } catch (err) {
        console.error("Failed to load reports:", err);
      } finally {
        setLoading(false);
      }
    }
    loadReports();
  }, []);

  async function handleDeleteEvent(eventId: string) {
    setDeleteLoading(true);
    try {
      const res = await request(`event/api/delete/${eventId}/`, { method: "DELETE" });
      if (res.ok) {
        setReports(prev => prev.filter(r => String(r.event) !== String(eventId)));
      }
    } catch (err) {
      console.error("Failed to delete event:", err);
    } finally {
      setDeleteLoading(false);
      setDeletingEventId(null);
    }
  }

  if (!currentUser) return null;

  return (
    <div className="tickets-page">

      {deletingEventId && (
        <div className="delete-overlay" onClick={() => setDeletingEventId(null)}>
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
              Are you sure you want to delete this event? This action cannot be undone.
            </p>
            <div className="delete-modal-actions">
              <button className="delete-modal-btn cancel" onClick={() => setDeletingEventId(null)}>Cancel</button>
              <button
                className="delete-modal-btn confirm"
                onClick={() => handleDeleteEvent(deletingEventId)}
                disabled={deleteLoading}
              >
                {deleteLoading ? "Deleting..." : "Delete Event"}
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="tickets-header">
        <div>
          <h2 className="page-title">Reports</h2>
          <p className="page-subtitle">Review and moderate reported events.</p>
        </div>
        <div className="role-chip">Signed in as <strong>admin</strong></div>
      </div>

      <section className="section">
        <div className="section-top">
          <h3>All Reports</h3>
          <span className="count">{reports.length}</span>
        </div>

        {loading ? (
          <div className="tickets-grid">
            <ReportSkeletonCard />
            <ReportSkeletonCard />
          </div>
        ) : reports.length === 0 ? (
          <div className="empty">
            <h4>No reports yet</h4>
            <p>All clear — no events have been reported.</p>
          </div>
        ) : (
          <div className="tickets-grid">
            {reports.map(report => (
              <div className="ticket-card" key={report.report_id}>
                <div className="ticket-top">
                  <span className="tag report-tag">{report.reason}</span>
                  <span className="date">{formatDatetime(report.created_at)}</span>
                </div>

                <div className="title-row">
                  <h4 className="title">{report.event_title}</h4>
                  <button
                    className="delete-btn"
                    title="Delete event"
                    onClick={() => setDeletingEventId(String(report.event))}
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
                      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M3 6h18" />
                      <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
                      <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
                    </svg>
                  </button>
                </div>

                {report.details && (
                  <p className="desc">{report.details}</p>
                )}

                <div className="meta">
                  <div>
                    <span className="meta-label">Reported by</span>
                    <span className="meta-value">{report.reporter_email}</span>
                  </div>
                  <div>
                    <span className="meta-label">Event ID</span>
                    <span className="meta-value">{report.event}</span>
                  </div>
                </div>

                <div className="report-card-footer">
                  <button
                    className="btn secondary view-event-btn"
                    onClick={() => navigate(`/event/api/${report.event}/`)}
                  >
                    View Event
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