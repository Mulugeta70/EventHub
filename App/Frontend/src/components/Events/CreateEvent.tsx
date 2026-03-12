import { useMemo, useState } from "react";
import { useAuth } from "../../context/useAuth";
import { request } from "../../api/api";
import "./CreateEvent.css";

export default function CreateEvent() {

  const { currentUser } = useAuth();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [datetime, setDatetime] = useState("");
  const [location, setLocation] = useState("");
  const [capacity, setCapacity] = useState(25);
  const [msg, setMsg] = useState<string | null>(null);

  const isOrganizer = useMemo(
    () => currentUser?.user_type === "organizer",
    [currentUser]
  );

  async function handleSubmit(e: React.FormEvent) {

    e.preventDefault();

    if (!currentUser || !isOrganizer) return;

    if (title.trim().length < 3) {
      setMsg("Title must be at least 3 characters.");
      return;
    }

    if (capacity < 1) {
      setMsg("Capacity must be at least 1.");
      return;
    }

    try {

      const res = await request("/event/create/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim(),
          datetime,
          location: location.trim(),
          capacity
        })
      });

      if (!res.ok) {
        throw new Error("Failed to create event");
      }

      setMsg("Event created successfully!");

      setTitle("");
      setDescription("");
      setDatetime("");
      setLocation("");
      setCapacity(25);

      setTimeout(() => setMsg(null), 2000);

    } catch (err) {

      console.error(err);
      setMsg("❌ Failed to create event");

    }
  }

  return (
    <div className="create-page">

      <div className="create-header">

        <div>
          <h2 className="page-title">Create an Event</h2>
          <p className="page-subtitle">
            Organizer tools: create an in-person or online event with full details.
          </p>
        </div>

        <div className="pill">Organizer Only</div>

      </div>

      <div className="create-shell">

        <form onSubmit={handleSubmit} className="create-form">

          {msg && <div className="form-msg">{msg}</div>}

          <label className="field">
            <span>Event Title</span>
            <input
              type="text"
              placeholder="e.g., AI Networking Night"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </label>

          <label className="field">
            <span>Description</span>
            <textarea
              placeholder="Tell attendees what to expect..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
              rows={5}
            />
          </label>

          <div className="row">

            <label className="field">
              <span>Date & Time</span>
              <input
                type="datetime-local"
                value={datetime}
                onChange={(e) => setDatetime(e.target.value)}
                required
              />
            </label>

            <label className="field">
              <span>Capacity</span>
              <input
                type="number"
                min={1}
                value={capacity}
                onChange={(e) => setCapacity(Number(e.target.value))}
                required
              />
            </label>

          </div>

          <label className="field">
            <span>Location (or “Online”)</span>
            <input
              type="text"
              placeholder="e.g., SJSU Student Union / Online"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              required
            />
          </label>

          <button className="submit-btn" type="submit">
            Create Event
          </button>

          <div className="hint">
            By creating an event, you agree to follow platform safety rules and accurate event info.
          </div>

        </form>

        <div className="create-preview">

          <div className="preview-card">

            <div className="preview-top">
              <div className="preview-badge">Preview</div>
              <div className="preview-date">
                {datetime || "YYYY-MM-DD"}
              </div>
            </div>

            <h3 className="preview-title">
              {title || "Your event title..."}
            </h3>

            <p className="preview-desc">
              {description || "Your description will appear here so users can understand the event."}
            </p>

            <div className="preview-meta">

              <div>
                <span className="meta-label">Location</span>
                <span className="meta-value">
                  {location || "Online / Address"}
                </span>
              </div>

              <div>
                <span className="meta-label">Capacity</span>
                <span className="meta-value">{capacity}</span>
              </div>

            </div>

          </div>

          <div className="preview-note">
            Make it clear, short, and attractive—better events get more registrations.
          </div>

        </div>

      </div>

    </div>
  );
}
