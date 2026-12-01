import { ImageResponse } from "next/og";
import { site } from "@/src/content";

export const alt = `${site.name} — ${site.role}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Name + terminal motif, in the site's light palette.
export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div style={{ display: "flex", flexDirection: "column", width: "100%", height: "100%", background: "#F1F2EE", padding: 72, justifyContent: "space-between" }}>
        <div style={{ display: "flex", fontSize: 120, fontWeight: 800, letterSpacing: -5, color: "#0B0F0C", lineHeight: 1 }}>{site.name}</div>
        <div style={{ display: "flex", flexDirection: "column", background: "#0B0F0C", borderRadius: 16, padding: 32, fontFamily: "monospace", fontSize: 30, color: "#E4EBE6" }}>
          <div style={{ display: "flex" }}>
            <span style={{ color: "#3DDC84" }}>{`${site.prompt.user}@${site.prompt.host}`}</span>
            <span>&nbsp;~ % whoami</span>
          </div>
          <div style={{ display: "flex", color: "#73887C", marginTop: 12 }}>{site.intro}</div>
        </div>
      </div>
    ),
    size,
  );
}
