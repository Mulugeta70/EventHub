import { useState } from "react";
import type { EventItem } from "../../types/types";
import EventCard from "./EventCard";
import "./EventList.css";

const LS_EVENTS = "eh_events_v1";

function readEvents(): EventItem[] {
  return JSON.parse(localStorage.getItem(LS_EVENTS) || "[]");
}

function seedIfEmpty(): EventItem[] {
  const existing = readEvents();
  if (existing.length > 0) return existing;

  const demo: EventItem[] = [
    {
      id: "demo1",
      title: "Tech Meetup Night",
      description: "Talks + networking with builders in your city.",
      date: "2026-02-28",
      location: "San Francisco, CA",
      capacity: 60,
      organizerId: "demo_org",
      registeredUsers: [],
    },
  ];

  localStorage.setItem(LS_EVENTS, JSON.stringify(demo));
  return demo;
}

export default function EventList() {
  const [events, setEvents] = useState<EventItem[]>(() => seedIfEmpty());

  function refresh() {
    setEvents(readEvents());
  }

  return (
    <div className="events-container">
      <h2 className="events-heading">Available Events</h2>

      <div className="events-grid">
        {events.map((ev) => (
          <EventCard key={ev.id} event={ev} onChanged={refresh} />
        ))}

        {events.length === 0 && (
          <div className="empty-state">No events available.</div>
        )}
      </div>
    </div>
  );
}