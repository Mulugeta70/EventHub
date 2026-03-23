// import { useMemo, useState, useEffect } from "react";
// import { useAuth } from "../../context/useAuth";
// import { request } from "../../api/api";
// import "./CreateEvent.css";

// export default function CreateEvent() {

//   const { currentUser } = useAuth();

//   const [title, setTitle] = useState("");
//   const [description, setDescription] = useState("");
//   const [datetime, setDatetime] = useState("");
//   const [location, setLocation] = useState("");
//   const [capacity, setCapacity] = useState(25);
//   const [msg, setMsg] = useState<string | null>(null);

//   const isOrganizer = useMemo(
//     () => currentUser?.user_type === "organizer",
//     [currentUser]
//   );

//   useEffect(() => {
//     const now = new Date();
//     now.setMinutes(now.getMinutes() + 20);
//     setDatetime(now.toISOString().slice(0, 16));
//   }, []);

//   async function handleSubmit(e: React.FormEvent) {

//     e.preventDefault();

//     if (!currentUser || !isOrganizer) return;

//     if (title.trim().length < 3) {
//       setMsg("Title must be at least 3 characters.");
//       return;
//     }

//     if (capacity < 1) {
//       setMsg("Capacity must be at least 1.");
//       return;
//     }

//     const now = new Date();
//     const selected = new Date(datetime);

//     const diffMinutes = (selected.getTime() - now.getTime()) / (1000 * 60);

//     if (diffMinutes < 15) {
//       setMsg("Event must be at least 15 minutes in the future.");
//       return;
//     }

//     if (diffMinutes > 60 * 24 * 2) {
//       setMsg("Event must be within 2 days.");
//       return;
//     }

//     try {

//       const res = await request("/event/create/", {
//         method: "POST",
//         headers: {
//           "Content-Type": "application/json"
//         }, 
//         body: JSON.stringify({
//           title: title.trim(),
//           description: description.trim(),
//           datetime,
//           location: location.trim(),
//           capacity
//         })
//       });

//       if (!res.ok) {
//         const text = await res.text();
//         console.error("Server error:", text);
//         throw new Error("Failed to create event");
//       }

//       setMsg("Event created successfully!");

//       setTitle("");
//       setDescription("");
     
//       const resetTime = new Date();
//       resetTime.setMinutes(resetTime.getMinutes() + 20);
//       setDatetime(resetTime.toISOString().slice(0, 16));

//       setLocation("");
//       setCapacity(25);

//       setTimeout(() => setMsg(null), 2000);

//     } catch (err) {

//       console.error(err);
//       setMsg("❌ Failed to create event");

//     }
//   }

//   return (
//     <div className="create-page">

//       <div className="create-header">

//         <div>
//           <h2 className="page-title">Create an Event</h2>
//           <p className="page-subtitle">
//             Organizer tools: create an in-person or online event with full details.
//           </p>
//         </div>

//         <div className="pill">Organizer Only</div>

//       </div>

//       <div className="create-shell">

//         <form onSubmit={handleSubmit} className="create-form">

//           {msg && <div className="form-msg">{msg}</div>}

//           <label className="field">
//             <span>Event Title</span>
//             <input
//               type="text"
//               placeholder="e.g., AI Networking Night"
//               value={title}
//               onChange={(e) => setTitle(e.target.value)}
//               required
//             />
//           </label>

//           <label className="field">
//             <span>Description</span>
//             <textarea
//               placeholder="Tell attendees what to expect..."
//               value={description}
//               onChange={(e) => setDescription(e.target.value)}
//               required
//               rows={5}
//             />
//           </label>

//           <div className="row">

//             <label className="field">
//               <span>Date & Time</span>
//               <input
//                 type="datetime-local"
//                 value={datetime}
//                 onChange={(e) => setDatetime(e.target.value)}
//                 required
//               />
//             </label>

//             <label className="field">
//               <span>Capacity</span>
//               <input
//                 type="number"
//                 min={1}
//                 value={capacity}
//                 onChange={(e) => setCapacity(Number(e.target.value))}
//                 required
//               />
//             </label>

//           </div>

//           <label className="field">
//             <span>Location (or “Online”)</span>
//             <input
//               type="text"
//               placeholder="e.g., SJSU Student Union / Online"
//               value={location}
//               onChange={(e) => setLocation(e.target.value)}
//               required
//             />
//           </label>

//           <button className="submit-btn" type="submit">
//             Create Event
//           </button>

//           <div className="hint">
//             By creating an event, you agree to follow platform safety rules and accurate event info.
//           </div>

//         </form>

//         <div className="create-preview">

//           <div className="preview-card">

//             <div className="preview-top">
//               <div className="preview-badge">Preview</div>
//               <div className="preview-date">
//                 {datetime || "YYYY-MM-DD"}
//               </div>
//             </div>

//             <h3 className="preview-title">
//               {title || "Your event title..."}
//             </h3>

//             <p className="preview-desc">
//               {description || "Your description will appear here so users can understand the event."}
//             </p>

//             <div className="preview-meta">

//               <div>
//                 <span className="meta-label">Location</span>
//                 <span className="meta-value">
//                   {location || "Online / Address"}
//                 </span>
//               </div>

//               <div>
//                 <span className="meta-label">Capacity</span>
//                 <span className="meta-value">{capacity}</span>
//               </div>

//             </div>

//           </div>

//           <div className="preview-note">
//             Make it clear, short, and attractive—better events get more registrations.
//           </div>

//         </div>

//       </div>

//     </div>
//   );
// }



import { useMemo, useState, useEffect } from "react";
import { useAuth } from "../../context/useAuth";
import { request } from "../../api/api";
import "./CreateEvent.css";

export default function CreateEvent() {

  const { currentUser } = useAuth();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [datetime, setDatetime] = useState("");
  const [locationName, setLocationName] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [zipcode, setZipcode] = useState("");
  const [capacity, setCapacity] = useState(25);
  const [msg, setMsg] = useState<string | null>(null);

  const isOrganizer = useMemo(
    () => currentUser?.user_type === "organizer",
    [currentUser]
  );

  useEffect(() => {
    const now = new Date();
    now.setMinutes(now.getMinutes() + 20);
    setDatetime(now.toISOString().slice(0, 16));
  }, []);

  // Build a display string for the preview card
  const locationPreview = useMemo(() => {
    const parts = [locationName, address, city, state, zipcode].filter(
      (p) => p.trim() !== ""
    );
    return parts.join(", ") || "Online / Address";
  }, [locationName, address, city, state, zipcode]);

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

    const now = new Date();
    const selected = new Date(datetime);

    const diffMinutes = (selected.getTime() - now.getTime()) / (1000 * 60);

    if (diffMinutes < 15) {
      setMsg("Event must be at least 15 minutes in the future.");
      return;
    }

    if (diffMinutes > 60 * 24 * 2) {
      setMsg("Event must be within 2 days.");
      return;
    }

    try {

      // Note: endpoint has no leading slash because API_BASE already
      // ends with one — avoids the double-slash problem.
      const res = await request("event/create/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim(),
          datetime,
          location_name: locationName.trim(),
          address: address.trim(),
          city: city.trim(),
          state: state.trim(),
          zipcode: zipcode.trim(),
          capacity
        })
      });

      if (!res.ok) {
        let errorMsg = "Failed to create event";
        try {
          const data = await res.json();
          if (data.detail) {
            errorMsg = data.detail;
          } else {
            const fieldErrors = Object.entries(data)
              .map(([field, msgs]) => {
                const message = Array.isArray(msgs) ? msgs[0] : msgs;
                return `${field}: ${message}`;
              })
              .join("; ");
            if (fieldErrors) errorMsg = fieldErrors;
          }
        } catch {
          errorMsg = `Server error (${res.status})`;
        }
        throw new Error(errorMsg);
      }

      setMsg("Event created successfully!");

      setTitle("");
      setDescription("");

      const resetTime = new Date();
      resetTime.setMinutes(resetTime.getMinutes() + 20);
      setDatetime(resetTime.toISOString().slice(0, 16));

      setLocationName("");
      setAddress("");
      setCity("");
      setState("");
      setZipcode("");
      setCapacity(25);

      setTimeout(() => setMsg(null), 2000);

    } catch (err: any) {

      console.error(err);
      setMsg(`❌ ${err.message || "Failed to create event"}`);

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

          {/* ── Location Fields ── */}

          <label className="field">
            <span>Location Name (or "Online")</span>
            <input
              type="text"
              placeholder="e.g., SJSU Student Union / Online"
              value={locationName}
              onChange={(e) => setLocationName(e.target.value)}
              required
            />
          </label>

          <label className="field">
            <span>Address</span>
            <input
              type="text"
              placeholder="e.g., 211 S 9th St"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
            />
          </label>

          <div className="row">

            <label className="field">
              <span>City</span>
              <input
                type="text"
                placeholder="e.g., San Jose"
                value={city}
                onChange={(e) => setCity(e.target.value)}
              />
            </label>

            <label className="field">
              <span>State</span>
              <input
                type="text"
                placeholder="e.g., CA"
                value={state}
                onChange={(e) => setState(e.target.value)}
              />
            </label>

            <label className="field">
              <span>Zip Code</span>
              <input
                type="text"
                placeholder="e.g., 95112"
                value={zipcode}
                onChange={(e) => setZipcode(e.target.value)}
              />
            </label>

          </div>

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
                  {locationPreview}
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