import React from "react";

const EventHubLogo = ({ size = 32, showText = true, className = "" }) => {
  const iconWidth = size;
  const iconHeight = size * 1.3;
  const textSize = size * 0.6;

  return (
    <div
      className={className}
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: size * 0.25,
        textDecoration: "none",
        cursor: "pointer",
      }}
    >
      <svg
        width={iconWidth}
        height={iconHeight}
        viewBox="0 0 48 62"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="eh-grad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#38bdf8" />
            <stop offset="100%" stopColor="#a78bfa" />
          </linearGradient>
        </defs>

        {/* Pin body */}
        <path
          d="M24 58 L10 36 A18 18 0 1 1 38 36 Z"
          fill="url(#eh-grad)"
          opacity="0.12"
        />
        <path
          d="M24 58 L10 36 A18 18 0 1 1 38 36 Z"
          fill="none"
          stroke="url(#eh-grad)"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />

        {/* Calendar inside pin */}
        <rect
          x="11"
          y="8"
          width="26"
          height="22"
          rx="4"
          fill="none"
          stroke="url(#eh-grad)"
          strokeWidth="1.8"
        />
        {/* Calendar top bar */}
        <line
          x1="11"
          y1="16"
          x2="37"
          y2="16"
          stroke="url(#eh-grad)"
          strokeWidth="1.8"
        />
        {/* Calendar hooks */}
        <line
          x1="19"
          y1="5"
          x2="19"
          y2="12"
          stroke="url(#eh-grad)"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <line
          x1="29"
          y1="5"
          x2="29"
          y2="12"
          stroke="url(#eh-grad)"
          strokeWidth="2"
          strokeLinecap="round"
        />

        {/* Date dots */}
        <circle cx="19" cy="23" r="2.5" fill="#38bdf8" />
        <circle cx="24" cy="23" r="2.5" fill="#7ba4f9" />
        <circle cx="29" cy="23" r="2.5" fill="#a78bfa" />
      </svg>

      {showText && (
        <span
          style={{
            fontSize: textSize,
            fontWeight: 600,
            letterSpacing: "-0.5px",
            lineHeight: 1,
            background: "linear-gradient(135deg, #38bdf8, #a78bfa)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            backgroundClip: "text",
            userSelect: "none",
          }}
        >
          EventHub
        </span>
      )}
    </div>
  );
};

export default EventHubLogo;