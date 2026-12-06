import type { ReactNode } from "react";
import { ImageResponse } from "next/og";
import { copy, site } from "@/src/content";
import { motd, welcomeCmd, welcomeLines, type Tone } from "@/src/terminal/engine";

export const alt = `${site.name} — ${site.intro}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Night theme tokens (app/globals.css); the image renderer cannot read CSS variables.
const c = {
  bg: "#131312",
  ink: "#e9e7e0",
  ink2: "#94928b",
  soft: "#e9e7e02a",
  hl: "#4cc38a",
  termBg: "#0b0b0a",
  termPane: "#121211",
  termRow: "#1e221f",
  termDim: "#8f8d86",
  termGhost: "#4a4945",
};
const tone: Record<Tone, string> = { text: c.ink, muted: c.termDim, prompt: c.hl, amber: "#f5b400" };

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

// Link-preview card: the home hero in the Night theme (name, role, intro; the terminal's first screen).
export default async function OpengraphImage() {
  const [head, mono, body] = await Promise.all([
    googleFont("Bricolage+Grotesque", 800),
    googleFont("Martian+Mono", 400),
    googleFont("Instrument+Sans", 400),
  ]);
  const display = head ? "Bricolage" : undefined;
  const code = mono ? "Martian" : undefined;
  const fonts = [
    ...(body ? [{ name: "Instrument", data: body, weight: 400 as const, style: "normal" as const }] : []),
    ...(head ? [{ name: "Bricolage", data: head, weight: 800 as const, style: "normal" as const }] : []),
    ...(mono ? [{ name: "Martian", data: mono, weight: 400 as const, style: "normal" as const }] : []),
  ];
  const row = (key: string | number, children: ReactNode, bg?: string) => (
    <div key={key} style={{ display: "flex", whiteSpace: "pre", height: 24, alignItems: "center", padding: "0 10px", ...(bg && { background: bg }) }}>
      {children}
    </div>
  );
  return new ImageResponse(
    (
      <div style={{ display: "flex", width: "100%", height: "100%", background: c.bg, color: c.ink, fontFamily: body ? "Instrument" : undefined, padding: "48px 56px" }}>
        <div style={{ display: "flex", flexDirection: "column", width: 470, marginRight: 36 }}>
          <div style={{ display: "flex", fontFamily: code, fontSize: 30, color: c.ink }}>[as]</div>
          <div style={{ display: "flex", flexDirection: "column", marginTop: 52, fontFamily: display, fontSize: 96, fontWeight: 800, lineHeight: 0.95, letterSpacing: -4 }}>
            <span>Aryan</span>
            <span>Srivastava</span>
          </div>
          <div style={{ display: "flex", marginTop: 18, fontFamily: code, fontSize: 30, color: c.ink2 }}>{copy.heroRole}</div>
          <div style={{ display: "flex", marginTop: 36, fontSize: 28, lineHeight: 1.3, color: c.ink, letterSpacing: -0.5 }}>{site.intro}</div>
        </div>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            flex: 1,
            marginTop: 14,
            alignSelf: "flex-start",
            background: c.termBg,
            border: `1.5px solid ${c.ink}`,
            borderRadius: 16,
            padding: "0 8px 8px",
            fontFamily: code,
            fontSize: 12,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", height: 40, padding: "0 10px", color: c.termDim }}>
            <div style={{ width: 11, height: 11, background: "#ff5f57", marginRight: 9 }} />
            <div style={{ width: 11, height: 11, background: "#febc2e", marginRight: 9 }} />
            <div style={{ width: 11, height: 11, background: "#28c840" }} />
            <div style={{ display: "flex", flex: 1, justifyContent: "center" }}>{site.prompt} — zsh</div>
            <div style={{ display: "flex" }}>96×26</div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", background: c.termPane, borderRadius: 8, padding: "16px 8px" }}>
            {motd().map((l, i) => row(`m${i}`, l.segs.map((s, j) => <span key={j} style={{ color: tone[s.tone ?? "text"] }}>{s.text}</span>)))}
            {row("gap", " ")}
            {row("cmd", <><span style={{ color: c.hl }}>{site.prompt} %</span><span> {welcomeCmd}</span></>)}
            {welcomeLines().map((l, i) =>
              row(i, l.segs.map((s, j) => <span key={j} style={{ color: tone[s.tone ?? "text"] }}>{s.text}</span>), l.hl ? c.termRow : undefined),
            )}
            {row("gap2", " ")}
            {row(
              "prompt",
              <>
                <span style={{ color: c.hl }}>{site.prompt} % </span>
                <span style={{ display: "flex", width: 9, height: 18, border: `1.5px solid ${c.hl}`, marginRight: 6 }} />
                <span style={{ color: c.termGhost }}>cd projects</span>
              </>,
            )}
          </div>
        </div>
      </div>
    ),
    { ...size, fonts },
  );
}
