// import { useState, useRef, useEffect } from "react";
// import { Link, useLocation } from "react-router-dom";
// import { useAuth } from "../../context/useAuth";
// import EventHubLogo from "../EventHubLogo/EventHubLogo";
// import "./Navbar.css";

// export default function Navbar() {
//   const { currentUser, logout } = useAuth();
//   const { pathname } = useLocation();
//   const [dropdownOpen, setDropdownOpen] = useState(false);
//   const [menuOpen, setMenuOpen] = useState(false);
//   const dropdownRef = useRef<HTMLDivElement>(null);

//   useEffect(() => {
//     function handleClick(e: MouseEvent) {
//       if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
//         setDropdownOpen(false);
//       }
//     }
//     document.addEventListener("mousedown", handleClick);
//     return () => document.removeEventListener("mousedown", handleClick);
//   }, []);

//   useEffect(() => {
//     setDropdownOpen(false);
//     setMenuOpen(false);
//   }, [pathname]);

//   useEffect(() => {
//     document.body.style.overflow = menuOpen ? "hidden" : "";
//     return () => { document.body.style.overflow = ""; };
//   }, [menuOpen]);

//   return (
//     <nav className="navbar">
//       <div className="nav-left">
//         <Link to="/" className="logo"> <EventHubLogo size={28} />
//               </Link>

//         {/* Desktop links */}
//         <div className="nav-links-desktop">
//           <Link to="/explore" className={pathname === "/explore" ? "nav-active" : ""}>Explore</Link>
//           {currentUser && (
//             <Link to="/tickets" className={pathname === "/tickets" ? "nav-active" : ""}>My Tickets</Link>
//           )}
//           <Link to="/saved" className={pathname === "/saved" ? "nav-active" : ""}>Favorites</Link>
//           {currentUser?.user_type === "organizer" && (
//             <Link to="/create" className={pathname === "/create" ? "nav-active" : ""}>Create Event</Link>
//           )}
//         </div>
//       </div>

//       <div className="nav-right">
//         {/* Desktop auth */}
//         <div className="nav-auth-desktop">
//           {!currentUser ? (
//             <>
//               <Link to="/login" className="btn light">Login</Link>
//               <Link to="/register" className="btn primary">Sign Up</Link>
//             </>
//           ) : (
//             <div className="nav-profile-wrapper" ref={dropdownRef}>
//               <button
//                 className={`nav-profile-btn ${dropdownOpen ? "open" : ""}`}
//                 onClick={() => setDropdownOpen(!dropdownOpen)}
//               >
//                 <span className="nav-avatar">
//                   {currentUser.first_name.charAt(0)}{currentUser.last_name.charAt(0)}
//                 </span>
//               </button>
//               {dropdownOpen && (
//                 <div className="nav-dropdown">
//                   <div className="nav-dropdown-header">
//                     <span className="nav-dropdown-name">{currentUser.first_name} {currentUser.last_name}</span>
//                     <span className="nav-dropdown-email">{currentUser.email}</span>
//                   </div>
//                   <div className="nav-dropdown-divider"></div>
//                   <Link to="/profile" className="nav-dropdown-item">
//                     <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
//                       <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" />
//                     </svg>
//                     Profile
//                   </Link>
//                   <div className="nav-dropdown-divider"></div>
//                   <button className="nav-dropdown-item nav-dropdown-logout" onClick={async () => { setDropdownOpen(false); await logout(); }}>
//                     <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
//                       <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><polyline points="16 17 21 12 16 7" /><line x1="21" y1="12" x2="9" y2="12" />
//                     </svg>
//                     Logout
//                   </button>
//                 </div>
//               )}
//             </div>
//           )}
//         </div>

//         <button
//           className={`hamburger ${menuOpen ? "open" : ""}`}
//           onClick={() => setMenuOpen(!menuOpen)}
//           aria-label="Toggle menu"
//         >
//           <span /><span /><span />
//         </button>
//       </div>

   
//       {menuOpen && <div className="mobile-overlay" onClick={() => setMenuOpen(false)} />}
//       <div className={`mobile-menu ${menuOpen ? "open" : ""}`}>
//         <Link to="/explore" className={pathname === "/explore" ? "nav-active" : ""}>Explore</Link>
//         {currentUser && (
//           <Link to="/tickets" className={pathname === "/tickets" ? "nav-active" : ""}>My Tickets</Link>
//         )}
//         <Link to="/saved" className={pathname === "/saved" ? "nav-active" : ""}>Favorites</Link>
//         {currentUser?.user_type === "organizer" && (
//           <Link to="/create" className={pathname === "/create" ? "nav-active" : ""}>Create Event</Link>
//         )}

//         <div className="mobile-menu-divider" />

//         {!currentUser ? (
//           <>
//             <Link to="/login" className="btn light mobile-menu-btn">Login</Link>
//             <Link to="/register" className="btn primary mobile-menu-btn">Sign Up</Link>
//           </>
//         ) : (
//           <>
//             <Link to="/profile" className="mobile-menu-profile">
//               <span className="nav-avatar">
//                 {currentUser.first_name.charAt(0)}{currentUser.last_name.charAt(0)}
//               </span>
//               <div>
//                 <div className="mobile-menu-name">{currentUser.first_name} {currentUser.last_name}</div>
//                 <div className="mobile-menu-email">{currentUser.email}</div>
//               </div>
//             </Link>
//             <button className="nav-dropdown-item nav-dropdown-logout" onClick={async () => { setMenuOpen(false); await logout(); }}>
//               <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
//                 <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><polyline points="16 17 21 12 16 7" /><line x1="21" y1="12" x2="9" y2="12" />
//               </svg>
//               Logout
//             </button>
//           </>
//         )}
//       </div>
//     </nav>
//   );
// }





import { useState, useRef, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../../context/useAuth";
import EventHubLogo from "../EventHubLogo/EventHubLogo";
import "./Navbar.css";

export default function Navbar() {
  const { currentUser, logout } = useAuth();
  const { pathname } = useLocation();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  useEffect(() => {
    setDropdownOpen(false);
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [menuOpen]);

  return (
    <nav className="navbar">
      <div className="nav-left">
        <Link to="/" className="logo">
          <EventHubLogo size={28} />
        </Link>

        {/* Desktop links */}
        <div className="nav-links-desktop">
          <Link to="/explore" className={pathname === "/explore" ? "nav-active" : ""}>Explore</Link>
          {currentUser && (
            <Link to="/tickets" className={pathname === "/tickets" ? "nav-active" : ""}>My Tickets</Link>
          )}
          <Link to="/saved" className={pathname === "/saved" ? "nav-active" : ""}>Favorites</Link>
          {currentUser?.user_type === "organizer" && (
            <Link to="/create" className={pathname === "/create" ? "nav-active" : ""}>Create Event</Link>
          )}
          {currentUser?.user_type === "admin" && (
            <Link to="/admin/reports" className={pathname === "/admin/reports" ? "nav-active" : ""}>Reports</Link>
          )}
        </div>
      </div>

      <div className="nav-right">
        {/* Desktop auth */}
        <div className="nav-auth-desktop">
          {!currentUser ? (
            <>
              <Link to="/login" className="btn light">Login</Link>
              <Link to="/register" className="btn primary">Sign Up</Link>
            </>
          ) : (
            <div className="nav-profile-wrapper" ref={dropdownRef}>
              <button
                className={`nav-profile-btn ${dropdownOpen ? "open" : ""}`}
                onClick={() => setDropdownOpen(!dropdownOpen)}
              >
                <span className="nav-avatar">
                  {currentUser.first_name.charAt(0)}{currentUser.last_name.charAt(0)}
                </span>
              </button>
              {dropdownOpen && (
                <div className="nav-dropdown">
                  <div className="nav-dropdown-header">
                    <span className="nav-dropdown-name">{currentUser.first_name} {currentUser.last_name}</span>
                    <span className="nav-dropdown-email">{currentUser.email}</span>
                  </div>
                  <div className="nav-dropdown-divider"></div>
                  <Link to="/profile" className="nav-dropdown-item">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" />
                    </svg>
                    Profile
                  </Link>
                  <div className="nav-dropdown-divider"></div>
                  <button className="nav-dropdown-item nav-dropdown-logout" onClick={async () => { setDropdownOpen(false); await logout(); }}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><polyline points="16 17 21 12 16 7" /><line x1="21" y1="12" x2="9" y2="12" />
                    </svg>
                    Logout
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        <button
          className={`hamburger ${menuOpen ? "open" : ""}`}
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle menu"
        >
          <span /><span /><span />
        </button>
      </div>

      {menuOpen && <div className="mobile-overlay" onClick={() => setMenuOpen(false)} />}
      <div className={`mobile-menu ${menuOpen ? "open" : ""}`}>
        <Link to="/explore" className={pathname === "/explore" ? "nav-active" : ""}>Explore</Link>
        {currentUser && (
          <Link to="/tickets" className={pathname === "/tickets" ? "nav-active" : ""}>My Tickets</Link>
        )}
        <Link to="/saved" className={pathname === "/saved" ? "nav-active" : ""}>Favorites</Link>
        {currentUser?.user_type === "organizer" && (
          <Link to="/create" className={pathname === "/create" ? "nav-active" : ""}>Create Event</Link>
        )}
        {currentUser?.user_type === "admin" && (
          <Link to="/admin/reports" className={pathname === "/admin/reports" ? "nav-active" : ""}>Reports</Link>
        )}

        <div className="mobile-menu-divider" />

        {!currentUser ? (
          <>
            <Link to="/login" className="btn light mobile-menu-btn">Login</Link>
            <Link to="/register" className="btn primary mobile-menu-btn">Sign Up</Link>
          </>
        ) : (
          <>
            <Link to="/profile" className="mobile-menu-profile">
              <span className="nav-avatar">
                {currentUser.first_name.charAt(0)}{currentUser.last_name.charAt(0)}
              </span>
              <div>
                <div className="mobile-menu-name">{currentUser.first_name} {currentUser.last_name}</div>
                <div className="mobile-menu-email">{currentUser.email}</div>
              </div>
            </Link>
            <button className="nav-dropdown-item nav-dropdown-logout" onClick={async () => { setMenuOpen(false); await logout(); }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><polyline points="16 17 21 12 16 7" /><line x1="21" y1="12" x2="9" y2="12" />
              </svg>
              Logout
            </button>
          </>
        )}
      </div>
    </nav>
  );
}