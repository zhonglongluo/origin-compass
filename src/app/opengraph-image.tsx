import { ImageResponse } from "next/og";

export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          background: "linear-gradient(135deg, #08090f 0%, #121629 55%, #0a1418 100%)",
          color: "#f5f3ec",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "14px",
              fontSize: "26px",
              fontWeight: 700,
              color: "#e6c67c",
              letterSpacing: "2px",
            }}
          >
            <span>✦ ORIGINCOMPASS</span>
          </div>
          <div
            style={{
              fontSize: "20px",
              color: "#5eead4",
              border: "1px solid rgba(94, 234, 212, 0.35)",
              padding: "8px 20px",
              borderRadius: "999px",
            }}
          >
            Nature × Nurture Engine
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <div
            style={{
              fontSize: "62px",
              fontWeight: 800,
              lineHeight: 1.12,
              color: "#faf8f2",
            }}
          >
            Decode Your Nature. Align Your Nurture.
          </div>
          <div
            style={{
              fontSize: "26px",
              color: "#c7c3b8",
              lineHeight: 1.4,
            }}
          >
            Eastern BaZi & I Ching × Western Big Three × Numerology × MBTI — Quantify hidden burnout and clarify your next move.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            gap: "18px",
            fontSize: "20px",
            color: "#e6c67c",
          }}
        >
          <span>• 5-Axis Radar</span>
          <span>• 2-Person Compatibility</span>
          <span>• I Ching Decision Oracle</span>
          <span>• 352 SEO Blueprints</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
