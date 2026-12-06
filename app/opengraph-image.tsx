import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { copy, site } from "@/src/content";
import { siteUrl } from "@/src/lib/url";

export const alt = `${site.name} — ${site.intro}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Night theme tokens (app/globals.css); the image renderer cannot read CSS variables.
const c = { bg: "#131312", ink: "#e9e7e0", ink2: "#94928b", soft: "#e9e7e02a", hl: "#4cc38a" };

// Google serves TTF (which the image renderer needs) to non-browser clients. If the build has no network,
// the card falls back to the default font instead of failing.
async function googleFont(family: string, weight: number): Promise<ArrayBuffer | null> {
  try {
    const css = await (await fetch(`https://fonts.googleapis.com/css2?family=${family}:wght@${weight}`)).text();
    const url = css.match(/src: url\((.+?)\) format\('(?:truetype|opentype)'\)/)?.[1];
    return url ? await (await fetch(url)).arrayBuffer() : null;
  } catch {
    return null;
  }
}

// Link-preview card in Night: the footer's pixel [as] bleeding off the right edge, name and intro over it,
// a hairline, then role and the site's address.
export default async function OpengraphImage() {
  const [head, mono, body, pixel] = await Promise.all([
    googleFont("Bricolage+Grotesque", 800),
    googleFont("Martian+Mono", 400),
    googleFont("Instrument+Sans", 400),
    // Geist Pixel subset to "[as]" as TTF (the renderer cannot read the site's woff2)
    readFile(join(process.cwd(), "app/fonts/GeistPixel-mark.ttf")),
  ]);
  const fonts = [
    { name: "Pixel", data: pixel, weight: 400 as const, style: "normal" as const },
    ...(body ? [{ name: "Instrument", data: body, weight: 400 as const, style: "normal" as const }] : []),
    ...(head ? [{ name: "Bricolage", data: head, weight: 800 as const, style: "normal" as const }] : []),
    ...(mono ? [{ name: "Martian", data: mono, weight: 400 as const, style: "normal" as const }] : []),
  ];
  const label = (text: string, color: string) => (
    <div style={{ display: "flex", fontFamily: mono ? "Martian" : undefined, fontSize: 20, color }}>{text}</div>
  );
  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          position: "relative",
          width: "100%",
          height: "100%",
          background: c.bg,
          color: c.ink,
          fontFamily: body ? "Instrument" : undefined,
          padding: "64px 72px",
        }}
      >
        <div style={{ display: "flex", position: "absolute", right: -60, top: 40, fontFamily: "Pixel", fontSize: 440, lineHeight: 1, color: c.soft, letterSpacing: -9 }}>
          [as]
        </div>
        <div style={{ display: "flex", flex: 1, flexDirection: "column", justifyContent: "flex-end" }}>
          <div style={{ display: "flex", flexDirection: "column", fontFamily: head ? "Bricolage" : undefined, fontSize: 104, fontWeight: 800, lineHeight: 0.95, letterSpacing: -4 }}>
            {site.name.split(" ").map((w) => (
              <span key={w}>{w}</span>
            ))}
          </div>
          <div style={{ display: "flex", marginTop: 24, width: 640, fontSize: 30, lineHeight: 1.3, color: c.ink2 }}>{site.intro}</div>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 40, paddingTop: 20, borderTop: `1px solid ${c.soft}` }}>
          {label(copy.heroRole, c.ink2)}
          {label(new URL(siteUrl).host, c.hl)}
        </div>
      </div>
    ),
    { ...size, fonts },
  );
}
