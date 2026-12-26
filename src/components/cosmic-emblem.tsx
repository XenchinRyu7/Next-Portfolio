import React from "react";

/**
 * Pure geometric Singularity & Incursion emblem (zero letters).
 * Depicts two intersecting multiverse orbital planes around a black-hole
 * event horizon core and a single relativistic photon node.
 */
export default function CosmicEmblem({
  className = "h-9 w-9",
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Outer gravitational lens boundary */}
      <circle
        cx="20"
        cy="20"
        r="17"
        stroke="currentColor"
        strokeOpacity="0.2"
        strokeWidth="1"
      />
      {/* Secondary incursion orbit */}
      <ellipse
        cx="20"
        cy="20"
        rx="17.5"
        ry="5.8"
        transform="rotate(28 20 20)"
        stroke="currentColor"
        strokeOpacity="0.35"
        strokeWidth="1"
      />
      {/* Primary relativistic accretion orbit */}
      <ellipse
        cx="20"
        cy="20"
        rx="18"
        ry="6.2"
        transform="rotate(-24 20 20)"
        stroke="#93C5FD"
        strokeWidth="1.35"
      />
      {/* Event horizon core */}
      <circle
        cx="20"
        cy="20"
        r="6.8"
        fill="#040507"
        stroke="currentColor"
        strokeWidth="1.45"
      />
      {/* Relativistic photon spark */}
      <circle cx="32.6" cy="14.6" r="1.85" fill="#F5F7FA" />
    </svg>
  );
}
