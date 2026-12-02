import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt = "TOGT Trading PLC — Travel, Trade & Industry from Ethiopia";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px",
          background: "linear-gradient(135deg, #0B2436 0%, #154A82 58%, #1F67B1 100%)",
          color: "white",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <div
            style={{
              width: 58,
              height: 58,
              borderRadius: 16,
              background: "#FF9300",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#0B2436",
              fontSize: 30,
              fontWeight: 800,
            }}
          >
            T
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontSize: 26, letterSpacing: 8, fontWeight: 700 }}>TOGT</div>
            <div style={{ fontSize: 13, letterSpacing: 6, color: "rgba(255,255,255,0.6)" }}>TRADING PLC</div>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ fontSize: 18, letterSpacing: 6, color: "#FF9300", fontWeight: 700 }}>
            ADDIS ABABA · ETHIOPIA
          </div>
          <div style={{ fontSize: 74, lineHeight: 1.02, fontWeight: 700, maxWidth: 900 }}>
            Ethiopian roots. World-class reach.
          </div>
          <div style={{ fontSize: 26, color: "rgba(255,255,255,0.68)", maxWidth: 840 }}>
            Travel & Tourism · Import & Export · Textile & Garment · Industry
          </div>
        </div>

        <div style={{ display: "flex", gap: 14, fontSize: 18, color: "rgba(255,255,255,0.55)" }}>
          <span>togttrading.com</span>
          <span>·</span>
          <span>travel.togttrading.com</span>
        </div>
      </div>
    ),
    size,
  );
}
