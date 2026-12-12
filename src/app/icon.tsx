import { ImageResponse } from "next/og";

// Shunya Bots mark — midnight tile, violet-to-cyan ring, saffron center.
// Matches the sidebar logo. Next.js renders this at build time and
// injects <link rel="icon">. Local only: no external image fetch.

export const runtime = "nodejs";
export const size = { width: 32, height: 32 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(<BrandIconFrame />, { ...size });
}

function BrandIconFrame() {
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#0B1033",
        borderRadius: 7,
      }}
    >
      <svg width="22" height="28" viewBox="0 0 64 86">
        <defs>
          <linearGradient id="shunyaIcon" x1="0" y1="0" x2="1" y2="1">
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
          stroke="url(#shunyaIcon)"
          strokeWidth="10"
        />
        <circle cx="32" cy="43" r="6" fill="#FFA41B" />
      </svg>
    </div>
  );
}
