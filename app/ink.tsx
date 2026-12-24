import type { CSSProperties } from "react";

export function Arrow({ angle = 0 }: { angle?: number }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="22"
      height="22"
      className="arrow"
      aria-hidden="true"
      style={{ "--angle": angle + "deg" } as CSSProperties}
    >
      <path d="M3 12h17m-7.5-8L21 12l-8.5 8" fill="none" stroke="currentColor" strokeWidth="2" />
    </svg>
  );
}

export function Star() {
  return (
    <svg
      className="star"
      viewBox="0 0 48 48"
      fill="none"
      stroke="currentColor"
      strokeWidth="7"
      aria-hidden="true"
    >
      <path d="M24 0v48M0 24h48M7 7l34 34M41 7 7 41" />
    </svg>
  );
}

export function Sweep() {
  return (
    <svg className="sweep" aria-hidden="true" viewBox="0 0 390 38" preserveAspectRatio="none">
      <path
        pathLength="1"
        d="M7 29Q167 0 382 10Q221 10 90 34"
        stroke="currentColor"
        strokeWidth="6"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function GitHub() {
  return (
    <svg width="22" height="22" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 .7a11.6 11.6 0 0 0-3.66 22.6c.58.11.79-.25.79-.56v-2.16c-3.24.7-3.92-1.37-3.92-1.37-.53-1.34-1.3-1.7-1.3-1.7-1.06-.73.08-.71.08-.71 1.17.08 1.79 1.2 1.79 1.2 1.04 1.79 2.73 1.28 3.4.98.1-.76.4-1.28.74-1.57-2.58-.29-5.3-1.29-5.3-5.75 0-1.27.46-2.31 1.2-3.13-.12-.3-.52-1.48.12-3.08 0 0 .98-.31 3.2 1.2a11.06 11.06 0 0 1 5.84 0c2.22-1.51 3.2-1.2 3.2-1.2.64 1.6.24 2.78.12 3.08.75.82 1.2 1.86 1.2 3.13 0 4.47-2.73 5.45-5.32 5.74.42.36.79 1.06.79 2.15v3.19c0 .31.21.68.8.56A11.6 11.6 0 0 0 12 .7Z" />
    </svg>
  );
}

export function Globe() {
  return (
    <svg
      width="19"
      height="19"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="10" />
      <ellipse cx="12" cy="12" rx="4.6" ry="10" />
      <path d="M2 12h20M4 6.5Q12 9 20 6.5M4 17.5Q12 15 20 17.5" />
    </svg>
  );
}

export function DoodleArrow() {
  return (
    <svg
      aria-hidden="true"
      className="doodle"
      viewBox="0 0 90 40"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path pathLength="1" d="M3 11C16 41 65 42 58 18C52 1 31 27 53 29Q70 29 85 7M71 9L85 6L82 21" />
    </svg>
  );
}

export function Expression({ mood }: { mood: "happy" | "alert" }) {
  return (
    <svg viewBox="0 0 56 48" className="expression" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round">
      <rect x="5" y="4" width="45" height="34" rx="7" fill="var(--ink)" />
      <path d="M19 44h18M28 40v3" />
      <path stroke="white" d={mood === "happy"
        ? "M15 19q4-8 8 0m10 0q4-8 8 0M21 25q7 10 14 0"
        : "M17 15v5m20-5v5M24 30q4-10 8 0"} />
      <path stroke="var(--red)" d="M50 7l3-4m-1 10h3" />
    </svg>
  );
}
