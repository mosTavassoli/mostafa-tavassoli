import { ImageResponse } from "next/og";

// Home-screen icon for phones: the logo tile (four record bars, one red).
export const size = { width: 180, height: 180 };
export const contentType = "image/png";

const bar = (width: number, color: string) => (
  <div style={{ width, height: 20, borderRadius: 10, background: color }} />
);

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", gap: 14, padding: "0 32px", background: "#16181d" }}>
        {bar(116, "#4fb3a9")}
        {bar(90, "#4fb3a9")}
        {bar(116, "#e5534b")}
        {bar(68, "#4fb3a9")}
      </div>
    ),
    size,
  );
}
