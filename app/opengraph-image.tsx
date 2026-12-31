import { ImageResponse } from "next/og";
import { portfolio } from "@/lib/portfolio";
export const alt = `${portfolio.name}. ${portfolio.headline}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export default function Image() {
  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "flex-end", color: "#fff", padding: 90, fontFamily: "sans-serif", background: "linear-gradient(160deg, #14212d, #3a4f63)" }}>
      <div style={{ fontSize: 34, color: "#ffd6a3" }}>{portfolio.name}</div>
      <div style={{ fontSize: 104, letterSpacing: -4, lineHeight: 1, marginTop: 24 }}>{portfolio.headline}</div>
    </div>,
    size,
  );
}
