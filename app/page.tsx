import Link from "next/link";
import { site, copy, projects } from "@/src/content";
import { TopBar } from "@/src/components/TopBar";
import { LazyTerminal } from "@/src/components/LazyTerminal";
import { TerminalShell } from "@/src/components/TerminalShell";
import { HighlightColumn } from "@/src/components/HighlightColumn";
import { Ticker } from "@/src/components/Ticker";
import { Dot, Layered, tilt } from "@/src/components/ui";
import { Changelog, ContactSection, Drivers, Footer, Work } from "@/src/components/Sections";

export default function Home() {
  const [first, ...rest] = site.name.split(" ");
  const featured = copy.featured.map((f) => ({ ...f, p: projects.find((p) => p.slug === f.slug)! }));
  const ext = { target: "_blank", rel: "noopener noreferrer" };
  return (
    <>
      <TopBar />
      <main>
        <div className="wrap grid gap-12 pt-6 md:pt-8 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div className="font-display relative w-fit text-[clamp(52px,5.6vw,84px)] leading-[0.92] font-extrabold tracking-[-0.055em]">
              {/* sticker on the first line, right edge in line with the full stop; the invisible first name keeps it clear of "Aryan" */}
              <div className="absolute top-0 left-0 flex h-[0.92em] min-w-full items-center">
                <span aria-hidden className="invisible pr-4">
                  {first}
                </span>
                <p className="sticker paint-green ml-auto shrink-0 whitespace-nowrap">{copy.heroSticker}</p>
              </div>
              <h1>
                {first}
                <br />
                {rest.join(" ")}
                <Dot />
              </h1>
            </div>
            <p
              className="postit paint-yellow font-display mt-6 max-w-[500px] px-5 pt-6 pb-5 text-[19px] leading-[1.35] font-semibold tracking-[-0.01em]"
              style={tilt(-1)}
            >
              {site.intro}
            </p>
            <ul className="mt-6 flex max-w-[500px] flex-col gap-3">
              {featured.map(({ p, tag, paint, line }) => (
                <li key={p.slug}>
                  <Link href={`/work/${p.slug}`} className="card lift paint-white block px-4 py-2.5">
                    <span className="flex items-center justify-between gap-4">
                      <span className="font-display text-[22px] leading-[1.2] font-bold tracking-[-0.02em]">
                        {p.title} <span aria-hidden>→</span>
                      </span>
                      <span className={`label paint-${paint} shrink-0 border-2 border-ink px-2 py-0.5 font-semibold`}>{tag}</span>
                    </span>
                    <span className="mt-0.5 block text-[16px] leading-[1.4] text-muted">{line}</span>
                  </Link>
                </li>
              ))}
            </ul>
            <div className="mt-6 flex flex-wrap gap-3">
              <a href={site.links.resume} {...ext} className="btn bg-ink text-white">
                {copy.heroButtons.resume}
              </a>
              <a href={`mailto:${site.email}`} className="btn paint-green">
                {copy.heroButtons.email}
              </a>
              <a href={site.links.github} {...ext} className="btn paint-white">
                {copy.heroButtons.github}
              </a>
              <a href={site.links.linkedin} {...ext} className="btn paint-white">
                {copy.heroButtons.linkedin}
              </a>
            </div>
          </div>

          {/* fixed height: output scrolls inside the terminal, the page never jumps */}
          <div className="lg:col-span-7 lg:pt-2">
            <div className="h-[min(78vh,620px)] md:h-[520px] lg:h-[540px]">
              <Layered round>
                <LazyTerminal>
                  <TerminalShell />
                </LazyTerminal>
              </Layered>
            </div>
            <p className="label mt-6 hidden gap-x-6 text-[12px] md:flex">
              {copy.termHint.map(([k, v]) => (
                <span key={k}>
                  <span className="font-semibold text-green-deep">{k}</span> {v}
                </span>
              ))}
            </p>
          </div>
        </div>

        <Ticker a={copy.tickers.hero[0]} b={copy.tickers.hero[1]} />

        <div className="wrap">
          <Work />
          <HighlightColumn />
          <Changelog />
        </div>
        <Ticker a={copy.tickers.changelog[0]} b={copy.tickers.changelog[1]} />
        <div className="wrap">
          <Drivers />
          <ContactSection />
        </div>
        <Ticker a={copy.tickers.footer[0]} b={copy.tickers.footer[1]} />
      </main>
      <Footer />
    </>
  );
}
