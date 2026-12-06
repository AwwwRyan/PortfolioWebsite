import type { CSSProperties } from "react";
import { site, copy } from "@/src/content";
import { Arrow } from "@/src/components/Arrow";
import { EmailButton } from "@/src/components/ClientLinks";
import { LazyTerminal } from "@/src/components/LazyTerminal";
import { TerminalShell } from "@/src/components/TerminalShell";
import { HighlightColumn } from "@/src/components/HighlightColumn";
import { Ticker } from "@/src/components/Ticker";
import { Changelog, ContactSection, Featured, Toolkit, Work } from "@/src/components/Sections";

export default function Home() {
  const [first, ...rest] = site.name.split(" ");
  const ext = { target: "_blank", rel: "noopener noreferrer" };
  return (
    <>
      <section className="hero" aria-labelledby="hero-h">
        <div className="wrap grid items-start gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <h1 id="hero-h" className="display">
              {first}
              <br />
              {rest.join(" ")}
              {/* Typed out on load; the whole phrase is there for anything reading. */}
              <span className="display-pixel" aria-label={copy.heroRole}>
                <span className="type" aria-hidden="true">
                  {[...copy.heroRole].map((ch, i) => (
                    <span key={i} style={{ "--i": i } as CSSProperties}>
                      {ch}
                    </span>
                  ))}
                </span>
                <span className="caret" aria-hidden="true" />
              </span>
            </h1>
            <p className="hero-lede">{site.intro}</p>
            <div className="actions">
              <EmailButton className="btn btn-ink" email={site.email}>
                {copy.heroButtons.email}
              </EmailButton>
              <a className="btn" href={site.links.resume} {...ext}>
                {copy.heroButtons.resume} <Arrow />
              </a>
              <a className="btn" href={site.links.github} {...ext}>
                {copy.heroButtons.github} <Arrow />
              </a>
              <a className="btn" href={site.links.linkedin} {...ext}>
                {copy.heroButtons.linkedin} <Arrow />
              </a>
            </div>
          </div>

          {/* fixed height: output scrolls inside the terminal, the page never jumps */}
          <div className="lg:col-span-7">
            <div className="md:h-[520px] lg:h-[540px]">
              <LazyTerminal>
                <TerminalShell />
              </LazyTerminal>
            </div>
            <p className="hero-hint">
              {copy.termHint.map(([k, v]) => (
                <span key={k}>
                  <kbd>{k}</kbd> {v}
                </span>
              ))}
            </p>
          </div>
        </div>
      </section>

      <Ticker a={copy.ticker[0]} b={copy.ticker[1]} />

      <Featured n={1} />
      <Work n={2} />
      <HighlightColumn />
      <Changelog n={3} />
      <Toolkit n={4} />
      <ContactSection n={5} />
    </>
  );
}
