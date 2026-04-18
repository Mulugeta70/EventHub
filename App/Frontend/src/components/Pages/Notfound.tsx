import { Link } from "react-router-dom";
import "./Notfound.css";

export default function NotFound() {
  return (
    <div className="notfound">
      <div className="notfound-glow" />

      <div className="notfound-illustration">
        <svg width="220" height="160" viewBox="0 0 220 160" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">

          <rect x="50" y="30" width="120" height="100" rx="14" fill="rgba(255,255,255,0.04)" stroke="rgba(129,140,248,0.2)" strokeWidth="1.5" />
          <rect x="50" y="30" width="120" height="28" rx="14" fill="rgba(129,140,248,0.1)" />
          <rect x="50" y="48" width="120" height="10" fill="rgba(129,140,248,0.1)" />

          
          <circle cx="78" cy="30" r="5" fill="rgba(15,20,40,1)" stroke="rgba(56,189,248,0.4)" strokeWidth="1.5" />
          <circle cx="142" cy="30" r="5" fill="rgba(15,20,40,1)" stroke="rgba(167,139,250,0.4)" strokeWidth="1.5" />

          
          <text x="110" y="98" textAnchor="middle" fontSize="36" fontWeight="700" fill="rgba(129,140,248,0.25)" fontFamily="Times New Roman, serif">?</text>

          
          <circle cx="28" cy="50" r="3" fill="rgba(56,189,248,0.15)">
            <animate attributeName="cy" values="50;44;50" dur="3s" repeatCount="indefinite" />
          </circle>
          <circle cx="195" cy="70" r="4" fill="rgba(167,139,250,0.15)">
            <animate attributeName="cy" values="70;62;70" dur="3.5s" repeatCount="indefinite" />
          </circle>
          <circle cx="40" cy="120" r="2.5" fill="rgba(56,189,248,0.12)">
            <animate attributeName="cy" values="120;114;120" dur="2.8s" repeatCount="indefinite" />
          </circle>
          <circle cx="185" cy="35" r="2" fill="rgba(167,139,250,0.12)">
            <animate attributeName="cy" values="35;30;35" dur="3.2s" repeatCount="indefinite" />
          </circle>

          {/* Broken link icon */}
          <g opacity="0.3" transform="translate(155, 95)">
            <path d="M8 12a4 4 0 0 0 5.66.66l2-2a4 4 0 0 0-5.66-5.66l-1 1" stroke="rgba(56,189,248,0.6)" strokeWidth="1.5" strokeLinecap="round" fill="none" />
            <path d="M16 8a4 4 0 0 0-5.66-.66l-2 2a4 4 0 0 0 5.66 5.66l1-1" stroke="rgba(167,139,250,0.6)" strokeWidth="1.5" strokeLinecap="round" fill="none" />
            <line x1="7" y1="17" x2="10" y2="14" stroke="rgba(239,68,68,0.5)" strokeWidth="1.5" strokeLinecap="round" />
          </g>
        </svg>
      </div>

      <h1 className="notfound-code">404</h1>
      <h2 className="notfound-title">This page doesn't exist</h2>
      <p className="notfound-text">
        The event you're looking for may have been removed, or the link might be incorrect.
      </p>

      <div className="notfound-actions">
        <Link to="/explore" className="btn primary">
          Explore Events
        </Link>
        <Link to="/" className="btn ghost">
          Go Home
        </Link>
      </div>
    </div>
  );
}