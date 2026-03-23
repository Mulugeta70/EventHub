// import "./page.css";

// export default function About() {
//   return (
//     <div className="page card">
//       <h2>About EventHub</h2>
//       <p className="muted">
//         EventHub is a team-built Eventbrite-like platform (UI first). Users can register, login, create events,
//         cancel events, and register/unregister.
//       </p>
//     </div>
//   );
// }


import "./page.css";

export default function About() {
  return (
    <div className="about-page">

      <div className="about-card">

        <h1>About EventHub</h1>

        <p className="about-intro">
          EventHub is a modern platform that helps people discover events and
          organizers manage participation easily.
        </p>

        <div className="about-features">

          <div className="feature-card">
            <h3>Discover Events</h3>
            <p>Find events happening near you and explore new experiences.</p>
          </div>

          <div className="feature-card">
            <h3>Register Easily</h3>
            <p>Join events quickly and manage your participation.</p>
          </div>

          <div className="feature-card">
            <h3>Organize Events</h3>
            <p>Create events and manage attendees with simple tools.</p>
          </div>

        </div>

        <div className="about-team">
          Built by the EventHub development team.
        </div>

      </div>

    </div>
  );
}