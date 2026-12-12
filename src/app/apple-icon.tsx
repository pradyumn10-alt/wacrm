import { ImageResponse } from "next/og";

// Apple touch icon — same Shunya Bots mark as src/app/icon.tsx, larger tile.

export const runtime = "nodejs";
export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#0B1033",
          borderRadius: 36,
        }}
      >
        <svg width="110" height="140" viewBox="0 0 64 86">
          <defs>
            <linearGradient id="shunyaApple" x1="0" y1="0" x2="1" y2="1">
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
            stroke="url(#shunyaApple)"
            strokeWidth="9"
          />
          <circle cx="32" cy="43" r="6" fill="#FFA41B" />
        </svg>
      </div>
    ),
    { ...size },
  );
}
