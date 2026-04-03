import { useState, useEffect, useRef } from "react";
import "./Tour.css";

type TourStep = {
  target: string;
  title: string;
  description: string;
  tooltipPosition: "below" | "above";
};

const STEPS: TourStep[] = [
  {
    target: ".page-header h2",
    title: "Welcome to Explore!",
    description: "This is where you'll find all available events. Let's show you around.",
    tooltipPosition: "below",
  },
  {
    target: ".search",
    title: "Search Events",
    description: "Type here to search events by name, description, or location.",
    tooltipPosition: "below",
  },
  {
    target: ".filter-group",
    title: "Filter Events",
    description: "Narrow down events by time or type — This Week, Online, In Person, and more.",
    tooltipPosition: "below",
  },
  {
    target: ".grid .event-card:first-child",
    title: "Event Cards",
    description: "Each card shows the event details, available seats, and date. Every event gets a unique look.",
    tooltipPosition: "below",
  },
  {
    target: ".grid .event-card:first-child .event-actions",
    title: "Register & View Details",
    description: "Click Register to secure your spot, or View Details for full info, map, and countdown.",
    tooltipPosition: "above",
  },
  {
    target: ".nav-right",
    title: "Your Profile",
    description: "Click your avatar to see your profile or log out. You're all set — enjoy EventHub!",
    tooltipPosition: "below",
  },
];

type TourProps = {
  onComplete: () => void;
};

export default function Tour({ onComplete }: TourProps) {
  const [step, setStep] = useState(-1);
  const [tooltipStyle, setTooltipStyle] = useState<React.CSSProperties>({});
  const prevElRef = useRef<HTMLElement | null>(null);

  const isIntro = step === -1;
  const current = !isIntro ? STEPS[step] : null;
  const isLast = step === STEPS.length - 1;

  function cleanupEl(el: HTMLElement | null) {
    if (!el) return;
    el.style.position = "";
    el.style.zIndex = "";
    el.style.borderRadius = "";
    el.classList.remove("tour-highlighted");
    const navbar = el.closest(".navbar");
    if (navbar) {
      (navbar as HTMLElement).style.zIndex = "";
    }
  }

  function calcTooltipPosition(el: HTMLElement, position: "below" | "above") {
    const rect = el.getBoundingClientRect();
    const gap = 16;
    const tooltipWidth = 360;
    const style: React.CSSProperties = { position: "fixed" };

    // Horizontal: center on element, but clamp to viewport
    let leftCenter = rect.left + rect.width / 2 - tooltipWidth / 2;
    leftCenter = Math.max(16, Math.min(leftCenter, window.innerWidth - tooltipWidth - 16));
    style.left = leftCenter;
    style.width = tooltipWidth;

    if (position === "below") {
      style.top = rect.bottom + gap;
      // If it would go off screen bottom, switch to above
      if (rect.bottom + gap + 250 > window.innerHeight) {
        style.top = undefined;
        style.bottom = window.innerHeight - rect.top + gap;
      }
    } else {
      style.bottom = window.innerHeight - rect.top + gap;
      // If it would go off screen top, switch to below
      if (rect.top - gap - 250 < 0) {
        style.bottom = undefined;
        style.top = rect.bottom + gap;
      }
    }

    return style;
  }

  useEffect(() => {
    cleanupEl(prevElRef.current);

    if (isIntro || !current) {
      prevElRef.current = null;
      return;
    }

    const el = document.querySelector(current.target) as HTMLElement | null;
    if (!el) {
      prevElRef.current = null;
      return;
    }

    el.scrollIntoView({ behavior: "smooth", block: "center" });

    const timer = setTimeout(() => {
      el.style.position = "relative";
      el.style.zIndex = "10001";
      el.style.borderRadius = "14px";
      el.classList.add("tour-highlighted");

      const navbar = el.closest(".navbar");
      if (navbar) {
        (navbar as HTMLElement).style.zIndex = "10001";
      }

      prevElRef.current = el;
      setTooltipStyle(calcTooltipPosition(el, current.tooltipPosition));
    }, 400);

    return () => {
      clearTimeout(timer);
    };
  }, [step]);

  useEffect(() => {
    return () => {
      cleanupEl(prevElRef.current);
    };
  }, []);

  function next() {
    if (isLast) {
      cleanupEl(prevElRef.current);
      onComplete();
    } else {
      setStep(step + 1);
    }
  }

  function back() {
    if (step > 0) setStep(step - 1);
  }

  function skip() {
    cleanupEl(prevElRef.current);
    onComplete();
  }

  if (isIntro) {
    return (
      <div className="tour-overlay">
        <div className="tour-intro">
          <div className="tour-intro-icon">👋</div>
          <h2 className="tour-intro-title">Welcome to EventHub!</h2>
          <p className="tour-intro-desc">
            Let's take a quick tour to help you get started. We'll show you around the key features.
          </p>
          <div className="tour-intro-actions">
            <button className="tour-btn-skip" onClick={skip}>
              Skip tour
            </button>
            <button className="tour-btn-start" onClick={() => setStep(0)}>
              Start Tour
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!current) return null;

  return (
    <>
      <div className="tour-backdrop" />

      <div className="tour-tooltip-positioned" style={tooltipStyle} key={step}>
        <div className="tour-tooltip-step">
          {step + 1} of {STEPS.length}
        </div>
        <h3 className="tour-tooltip-title">{current.title}</h3>
        <p className="tour-tooltip-desc">{current.description}</p>

        <div className="tour-tooltip-progress">
          {STEPS.map((_, i) => (
            <div
              key={i}
              className={`tour-pip ${i === step ? "active" : ""} ${i < step ? "done" : ""}`}
            />
          ))}
        </div>

        <div className="tour-tooltip-actions">
          <button className="tour-btn-skip" onClick={skip}>
            Skip
          </button>
          <div className="tour-tooltip-nav">
            {step > 0 && (
              <button className="tour-btn-back" onClick={back}>
                Back
              </button>
            )}
            <button className="tour-btn-next" onClick={next}>
              {isLast ? "Get Started" : "Next"}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}