import { useState } from "react";
import { v4 as uuidv4 } from "uuid";
import { useAuth } from "../../context/useAuth";
import type { EventItem } from "../../types/types";
import "./CreateEvent.css";

const LS_EVENTS = "eh_events_v1";

function readEvents(): EventItem[] {
  return JSON.parse(localStorage.getItem(LS_EVENTS) || "[]");
}
function writeEvents(events: EventItem[]) {
  localStorage.setItem(LS_EVENTS, JSON.stringify(events));
}

export default function CreateEvent() {
  const { currentUser } = useAuth();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [date, setDate] = useState("");
  const [location, setLocation] = useState("");
  const [capacity, setCapacity] = useState<number>(50);
  const [msg, setMsg] = useState<string | null>(null);

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);

    if (!currentUser) {
      setMsg("Login required.");
      return;
    }
    if (currentUser.role !== "organizer") {
      setMsg("Only organizers can create events (for now).");
      return;
    }
    if (!title.trim()) return setMsg("Title is required.");
    if (!date) return setMsg("Date is required.");
    if (!location.trim()) return setMsg("Location is required.");
    if (capacity < 1) return setMsg("Capacity must be at least 1.");

    const newEvent: EventItem = {
      id: uuidv4(),
      title,
      description,
      date,
      location,
      capacity,
      organizerId: currentUser.id,
      registeredUsers: [],
    };

    const events = readEvents();
    events.unshift(newEvent);
    writeEvents(events);

    setTitle("");
    setDescription("");
    setDate("");
    setLocation("");
    setCapacity(50);
    setMsg("Event created!");
  }

  return (
    <div className="page card">
      <h2 className="title">Create Event</h2>
      <p className="subtitle">Add event details and publish (mock).</p>

      <form className="form" onSubmit={onSubmit}>
        <label className="label">
          Title
          <input className="input" value={title} onChange={(e) => setTitle(e.target.value)} />
        </label>

        <label className="label">
          Description
          <textarea className="textarea" value={description} onChange={(e) => setDescription(e.target.value)} />
        </label>

        <div className="row">
          <label className="label" style={{ flex: 1 }}>
            Date
            <input className="input" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          </label>

          <label className="label" style={{ flex: 1 }}>
            Capacity
            <input
              className="input"
              type="number"
              min={1}
              value={capacity}
              onChange={(e) => setCapacity(Number(e.target.value))}
            />
          </label>
        </div>

        <label className="label">
          Location
          <input className="input" value={location} onChange={(e) => setLocation(e.target.value)} />
        </label>

        {msg && <div className="msg">{msg}</div>}

        <button className="btn" type="submit">Create</button>
      </form>
    </div>
  );
}