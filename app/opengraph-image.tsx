import { ImageResponse } from "next/og";
import { site } from "@/src/content";

export const alt = `${site.name} — ${site.intro}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const ink = "#0B0F0C";

// Bricolage Grotesque 800 for the name. Google serves TTF (which the image renderer needs) to non-browser
// clients. If the build has no network, the card falls back to the default font instead of failing.
async function bricolage(): Promise<ArrayBuffer | null> {
  try {
    const css = await (await fetch("https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@800")).text();
    const url = css.match(/src: url\((.+?)\) format\('(?:truetype|opentype)'\)/)?.[1];
    return url ? await (await fetch(url)).arrayBuffer() : null;
  } catch {
    return null;
  }
}

// Link-preview card in the site's style: [as] logo, name, pitch on a post-it, terminal with tilted layers.
export default async function OpengraphImage() {
  const font = await bricolage();
  const display = font ? "Bricolage" : undefined;
  const layer = (bg: string, x: number, y: number, deg: number) => (
    <div
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        width: 470,
        height: 250,
        background: bg,
        border: `3px solid ${ink}`,
        borderRadius: 16,
        transform: `translate(${x}px, ${y}px) rotate(${deg}deg)`,
      }}
    />
  );
  return new ImageResponse(
    (
      <div style={{ display: "flex", width: "100%", height: "100%", background: "#F1F2EE", padding: 64, position: "relative" }}>
        <div style={{ display: "flex", flexDirection: "column", width: 620 }}>
          <div style={{ display: "flex", fontFamily: display, fontSize: 44, fontWeight: 800, color: ink, letterSpacing: -2 }}>
            <span style={{ color: "#1E7A46" }}>[</span>as<span style={{ color: "#1E7A46" }}>]</span>
          </div>
          <div style={{ display: "flex", flexDirection: "column", marginTop: 36, fontFamily: display, fontSize: 104, fontWeight: 800, color: ink, lineHeight: 0.95, letterSpacing: -5 }}>
            <span>Aryan</span>
            <span style={{ display: "flex" }}>
              Srivastava<span style={{ color: "#1E7A46" }}>.</span>
            </span>
          </div>
          <div
            style={{
              display: "flex",
              marginTop: 40,
              background: "#FFE066",
              padding: "24px 28px",
              fontSize: 28,
              fontWeight: 600,
              lineHeight: 1.35,
              color: ink,
              boxShadow: `5px 5px 0 ${ink}`,
              transform: "rotate(-1.5deg)",
            }}
          >
            {site.intro}
          </div>
        </div>
        <div style={{ display: "flex", position: "absolute", top: 190, left: 690, width: 470, height: 250 }}>
          {layer("#FFD23F", 22, 18, 2.6)}
          {layer("#3DDC84", 11, 10, -1.4)}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              position: "absolute",
              top: 0,
              left: 0,
              width: 470,
              height: 250,
              background: ink,
              borderRadius: 16,
              padding: 26,
              fontFamily: "monospace",
              fontSize: 24,
              color: "#E4EBE6",
            }}
          >
            <div style={{ display: "flex", gap: 8, marginBottom: 22 }}>
              <div style={{ width: 12, height: 12, background: "#FF8A5B" }} />
              <div style={{ width: 12, height: 12, background: "#3E4F45" }} />
              <div style={{ width: 12, height: 12, background: "#3E4F45" }} />
            </div>
            <div style={{ display: "flex" }}>
              <span style={{ color: "#3DDC84" }}>{site.prompt}</span>
              <span>&nbsp;% ls</span>
            </div>
            <div style={{ display: "flex", color: "#3DDC84", marginTop: 10 }}>projects/ experience/</div>
            <div style={{ display: "flex", marginTop: 4 }}>changelog.md contact.txt</div>
            <div style={{ display: "flex", marginTop: 14 }}>
              <span style={{ color: "#3DDC84" }}>{site.prompt}</span>
              <span>&nbsp;%&nbsp;</span>
              <span style={{ display: "flex", width: 13, height: 26, background: "#3DDC84" }} />
            </div>
          </div>
        </div>
      </div>
    ),
    { ...size, fonts: font ? [{ name: "Bricolage", data: font, weight: 800, style: "normal" }] : [] },
  );
}
