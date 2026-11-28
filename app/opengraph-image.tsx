import { ImageResponse } from "next/og";

export const alt = "Muhammad Prama Maulana · Backend Web Developer";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between",
          padding: 72, background: "#fbfaff", color: "#17142b", fontFamily: "sans-serif", position: "relative",
        }}
      >
        <div style={{ position: "absolute", right: -120, top: -160, width: 560, height: 560, borderRadius: 9999, background: "radial-gradient(circle, #b79cff, rgba(140,123,255,0) 70%)", display: "flex" }} />
        <div style={{ position: "absolute", left: -140, bottom: -200, width: 460, height: 460, borderRadius: 9999, background: "radial-gradient(circle, #ff9cc9, rgba(255,156,201,0) 70%)", display: "flex" }} />
        <div style={{ display: "flex", fontSize: 28, color: "#0f9488", fontWeight: 600 }}>● Terbuka untuk posisi full-time</div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 84, fontWeight: 800, letterSpacing: -3, lineHeight: 1.02, display: "flex", backgroundImage: "linear-gradient(120deg, #7c4dff, #5b5bf0 45%, #e5488f)", backgroundClip: "text", color: "transparent" }}>
            Muhammad Prama Maulana
          </div>
          <div style={{ fontSize: 40, fontWeight: 600, marginTop: 18, display: "flex" }}>Backend Web Developer · Security Enthusiast</div>
        </div>
        <div style={{ display: "flex", fontSize: 26, color: "#5b5775" }}>PHP · Laravel · Python · MySQL · Lulusan terbaik TI UBSI 2026</div>
      </div>
    ),
    size,
  );
}
