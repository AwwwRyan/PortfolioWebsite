import Link from "next/link";
import { site, projects, changelog, dailyDrivers, socials, copy, type Kind, type Paint } from "@/src/content";
import { kindDir } from "@/src/terminal/engine";
import { EmailLink } from "./ClientLinks";
import { ContactForm } from "./ContactForm";
import { SectionTitle, tilt } from "./ui";

const section = "scroll-mt-20 pt-[72px] md:pt-[120px]"; // scroll-mt: clear the sticky header
/** Secondary text: muted only where it passes AA (white, mint); ink on green, yellow and coral. */
const sub = (p: Paint = "white") => (p === "white" || p === "mint" ? "text-muted" : "text-ink");

// Deterministic per-card tilt and nudge (index-based, never random per render).
const cardTilt = [-0.6, 0.8, -0.4, 1, -0.8, 0.5, -1, 0.6];
const cardNudge = [0, 10, 4, 0, 12, 6, 0, 10];
const colTop = ["lg:mt-0", "lg:mt-10", "lg:mt-3"];
const colSticker = [-2, 1.5, -1];

export function Work() {
  return (
    <section aria-labelledby="work" className={section}>
      <SectionTitle id="work" index="01" title={copy.sections.work} paint="yellow" deg={-1.2} />
      <div className="grid gap-x-8 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
        {(Object.keys(kindDir) as Kind[]).map((k, ci) => {
          const list = projects.filter((p) => p.kind === k);
          return (
            <div key={k} id={`col-${kindDir[k]}`} className={`scroll-mt-28 outline-offset-[14px] ${colTop[ci]}`}>
              <h3 className={`sticker mb-6 bg-ink text-green ${ci === 2 ? "lg:ml-auto lg:block lg:w-fit" : ""}`} style={tilt(colSticker[ci])}>
                {kindDir[k]}/ · {String(list.length).padStart(2, "0")}
              </h3>
              <ul className="flex flex-col gap-5">
                {list.map((p) => {
                  const i = projects.indexOf(p);
                  const paint = p.color ?? "white";
                  return (
                    <li key={p.slug} style={{ marginLeft: cardNudge[i] }}>
                      <Link
                        href={`/work/${p.slug}`}
                        className={`card tilt lift straighten paint-${paint} block p-5`}
                        style={tilt(cardTilt[i])}
                      >
                        <span className="font-display block text-[24px] leading-[1.15] font-bold tracking-[-0.03em]">
                          {p.title} <span aria-hidden>→</span>
                        </span>
                        <span className={`mt-2 block text-[15px] leading-[1.5] ${sub(paint)}`}>{p.oneLiner}</span>
                        <span className={`label mt-3 block ${sub(paint)}`}>{p.stack.slice(0, 3).join(" · ")}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </div>
    </section>
  );
}

const logStep = ["lg:ml-0", "lg:ml-12", "lg:ml-20", "lg:ml-4", "lg:ml-14"];
const logTilt = [0.4, -0.5, 0.45, -0.4, 0.5];

export function Changelog() {
  return (
    <section aria-labelledby="changelog" className={section}>
      <SectionTitle id="changelog" index="02" title={copy.sections.changelog} paint="mint" deg={1} />
      <ol className="flex flex-col gap-6">
        {changelog.map((c, i) => (
          <li
            key={c.version}
            className={`card tilt paint-white grid gap-x-8 gap-y-4 p-5 md:grid-cols-[168px_1fr] md:p-6 lg:w-[84%] ${logStep[i % logStep.length]}`}
            style={tilt(logTilt[i % logTilt.length])}
          >
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 md:block">
              <span
                className={`font-dot paint-${c.stamp} inline-block px-2 text-[28px] leading-[38px] font-black tracking-[0.04em] md:text-[32px]`}
                style={{ rotate: "-3deg" }}
              >
                {c.version}
              </span>
              <span className="label block font-semibold md:mt-3">{c.when}</span>
              <span className="label block text-muted md:mt-1">{c.type}</span>
            </div>
            <div>
              <h3 className="font-display text-[20px] leading-[1.25] font-bold tracking-[-0.02em] md:text-[22px]">{c.title}</h3>
              <ul className="mt-3 flex flex-col gap-1.5">
                {c.lines.map((l) => (
                  <li key={l} className="flex gap-3 text-[15px] leading-[1.5]">
                    <span aria-hidden className="font-mono font-semibold text-green-deep">
                      +
                    </span>
                    <span>{l.replace(/^\+\s+/, "")}</span>
                  </li>
                ))}
              </ul>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

const noteTilt = [-2.2, 1.8, -1.2, 2.4, -2.5, 1.4, -1.6, 2.6];
const noteDrop = [0, 10, 2, 14, 6, 0, 12, 4];

export function Drivers() {
  return (
    <section aria-labelledby="drivers" className={section}>
      <SectionTitle id="drivers" index="03" title={copy.sections.drivers} paint="yellow" deg={-1} />
      <ul data-slap-group className="grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
        {dailyDrivers.map((d, i) => (
          <li
            key={d.key}
            className={`postit paint-${i % 2 ? "mint" : "yellow"} min-h-[176px] px-5 pt-6 pb-5`}
            style={tilt(noteTilt[i], { marginTop: noteDrop[i] })}
          >
            <span aria-hidden className="font-dot text-[22px] leading-none font-black">
              {d.key}
            </span>
            <h3 className="font-display mt-2 text-[22px] leading-[1.1] font-extrabold tracking-[-0.03em] md:text-[24px]">
              {d.name}
            </h3>
            <p className="mt-2 text-[15px] leading-[1.45]">{d.use}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

const offerStyle: { paint: Paint; deg: number; ml: string }[] = [
  { paint: "yellow", deg: -0.8, ml: "" },
  { paint: "mint", deg: 0.8, ml: "md:ml-6" },
  { paint: "yellow", deg: -0.6, ml: "md:ml-2" },
];

/** Shared contact block (home + every project page). */
export function ContactSection() {
  return (
    <section aria-labelledby="contact" className={section}>
      <SectionTitle id="contact" index="04" title={copy.contactHeadline} paint="mint" deg={-1} />
      <div className="grid gap-12 lg:grid-cols-[5fr_6fr] lg:gap-16">
        <div>
          <p className="sticker paint-yellow" style={tilt(-2)}>
            {copy.freelance.label}
          </p>
          <ul data-slap-group className="mt-8 flex max-w-[460px] flex-col gap-7">
            {copy.freelance.offers.map((o, i) => (
              <li key={o.what} className={`postit paint-${offerStyle[i].paint} px-5 pt-5 pb-4 ${offerStyle[i].ml}`} style={tilt(offerStyle[i].deg)}>
                <span className="font-display block text-[20px] leading-[1.2] font-bold tracking-[-0.02em]">{o.what}</span>
                <span className="mt-1 block text-[15px] leading-[1.5]">{o.proof}</span>
              </li>
            ))}
          </ul>
          <ol className="mt-8 flex flex-col gap-3">
            {copy.freelance.steps.map((s, i) => (
              <li key={s} className="flex items-center gap-3 text-[15px] leading-[1.5]">
                <span className="flex size-7 shrink-0 items-center justify-center border-2 border-ink bg-green font-mono text-[13px] font-semibold">
                  {i + 1}
                </span>
                {s}
              </li>
            ))}
          </ol>
        </div>
        <div>
          <div className="border-2 border-ink bg-white p-5 md:p-6" style={{ boxShadow: "6px 6px 0 var(--green)" }}>
            <ContactForm email={site.email} />
          </div>
          <div className="postit paint-yellow mt-10 inline-block max-w-full px-5 pt-5 pb-4" style={tilt(-1)}>
            <p className="label">{copy.form.orEmail}</p>
            <div className="mt-2">
              <EmailLink
                email={site.email}
                className="font-display text-[20px] font-extrabold tracking-[-0.02em] break-all underline decoration-green-deep decoration-[3px] underline-offset-[6px] sm:text-[26px]"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

async function currentYear() {
  "use cache";
  return new Date().getFullYear();
}

export async function Footer() {
  const year = await currentYear();
  const f = copy.footer;
  const ext = { target: "_blank", rel: "noopener noreferrer" };
  const link = "text-[15px] leading-[1.5] hover:text-green-deep hover:underline hover:underline-offset-4";
  const col = (title: string, items: { label: string; href: string; ext?: boolean }[]) => (
    <nav aria-label={title}>
      <h2 className="label font-semibold text-muted">{title}</h2>
      <ul className="mt-4 flex flex-col gap-2.5">
        {items.map((i) => (
          <li key={i.label}>
            <a href={i.href} className={`${link} [overflow-wrap:anywhere]`} {...(i.ext ? ext : {})}>
              {i.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
  // No top rule: the crossed tickers above are the divider.
  return (
    <footer className="pt-16 pb-10 md:pt-20">
      <div className="wrap">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1.3fr] lg:gap-12">
          <div>
            <Link href="/" className="font-display text-[28px] leading-none tracking-[-0.04em]">
              <span className="font-semibold text-green-deep">[</span>
              <span className="font-extrabold">as</span>
              <span className="font-semibold text-green-deep">]</span>
              <span className="sr-only"> {site.name}, home</span>
            </Link>
            <p className="mt-4 max-w-[340px] text-[15px] leading-[1.55] text-muted">{site.intro}</p>
          </div>
          {col(f.site, [
            { label: copy.sections.work, href: "/#work" },
            { label: copy.sections.changelog, href: "/#changelog" },
            { label: copy.sections.drivers, href: "/#drivers" },
            { label: copy.sections.contact, href: "/#contact" },
          ])}
          {col(
            f.elsewhere,
            socials.map((s) => ({ ...s, ext: true })),
          )}
          {col(f.contact, [{ label: site.email, href: `mailto:${site.email}` }])}
        </div>
        <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t-2 border-ink pt-6">
          <span className="label">
            © {year} {site.name}
          </span>
          <a href="#top" className="label font-semibold hover:text-green-deep hover:underline hover:underline-offset-4">
            {copy.backToTop}
          </a>
        </div>
      </div>
    </footer>
  );
}
