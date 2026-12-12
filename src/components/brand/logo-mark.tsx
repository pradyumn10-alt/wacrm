"use client";

import { useId } from "react";

/**
 * Shunya Bots geometric mark: a tall ring (violet → cyan) with a
 * saffron center. Geometry matches
 * https://shunyabots.com/assets/logo_mark.svg, redrawn into a tight
 * viewBox so it scales in the sidebar and on auth screens without a
 * network request.
 */
export function LogoMark({
  className,
  title = "Shunya Bots",
}: {
  className?: string;
  title?: string;
}) {
  const gradientId = `shunya-mark-${useId().replace(/:/g, "")}`;
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 86"
      role="img"
      aria-label={title}
      className={className}
    >
      <title>{title}</title>
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#8B7BFF" />
          <stop offset="1" stopColor="#22D3EE" />
        </linearGradient>
      </defs>
      <ellipse
        cx="32"
        cy="43"
        rx="18"
        ry="28"
        fill="none"
        stroke={`url(#${gradientId})`}
        strokeWidth="8"
      />
      <circle cx="32" cy="43" r="5.5" fill="#FFA41B" />
    </svg>
  );
}
