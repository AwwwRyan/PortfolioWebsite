import Link from "next/link";
import { site, projects, changelog, dailyDrivers, copy, type Kind } from "@/src/content";
import { kindDir } from "@/src/terminal/engine";
import { EmailLink, OpenInTerminal } from "./ClientLinks";

function SectionHead({ id, index, title }: { id: string; index: string; title: string }) {
  return (
    <div className="mb-12 flex items-baseline gap-4 md:mb-[72px]">
      <h2 id={id} className="font-display text-[44px] leading-[44px] font-bold tracking-[-0.04em] md:text-[72px] md:leading-[72px]">
        {title}
      </h2>
      <span className="font-dot text-[24px] font-black tracking-[0.04em] text-accent md:text-[36px]">({index})</span>
    </div>
  );
}

const section = "scroll-mt-6 pt-[72px] md:pt-[120px]";

export function Work() {
  return (
    <section aria-labelledby="work" className={section}>
      <SectionHead id="work" index="01" title={copy.sections.work} />
      <div className="grid border-t border-rule md:grid-cols-2 lg:grid-cols-4">
        {(Object.keys(kindDir) as Kind[]).map((k) => (
          <div key={k} className="border-b border-rule py-6 md:pr-6 lg:border-b-0">
            <h3 className="label mb-6 text-accent">{kindDir[k]}/</h3>
            <ul className="flex flex-col gap-6">
              {projects
                .filter((p) => p.kind === k)
                .map((p) => {
                  const inner = (
                    <>
                      <span className="font-display block text-[24px] leading-[1.15] font-semibold tracking-[-0.02em] group-hover:text-accent">
                        {p.title} <span aria-hidden>→</span>
                      </span>
                      <span className="mt-1 block text-[15px] leading-[1.5] text-muted">{p.oneLiner}</span>
                    </>
                  );
                  return (
                    <li key={p.slug}>
                      {p.caseStudy ? (
                        <Link href={`/work/${p.slug}`} className="group block">
                          {inner}
                        </Link>
                      ) : (
                        <OpenInTerminal slug={p.slug} className="group block">
                          {inner}
                        </OpenInTerminal>
                      )}
                    </li>
                  );
                })}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}

export function Changelog() {
  return (
    <section aria-labelledby="changelog" className={section}>
      <SectionHead id="changelog" index="02" title={copy.sections.changelog} />
      <ol className="border-t border-rule">
        {changelog.map((c) => (
          <li key={c.version} className="grid gap-x-6 gap-y-2 border-b border-rule py-6 md:grid-cols-[120px_216px_1fr]">
            <div className="flex items-baseline gap-4 md:contents">
              <span className="font-dot text-[28px] leading-none font-black tracking-[0.04em] text-accent md:text-[36px]">
                {c.version}
              </span>
              <span className="label pt-1 text-muted md:pt-3">{c.when}</span>
            </div>
            <div>
              <h3 className="font-display text-[24px] leading-[1.2] font-semibold tracking-[-0.02em]">{c.title}</h3>
              <ul className="mt-3 flex flex-col gap-1">
                {c.lines.map((l) => (
                  <li key={l} className="flex gap-3 text-[15px] leading-[1.5] text-muted">
                    <span aria-hidden className={`font-mono ${l.startsWith("~") ? "text-warn" : "text-accent"}`}>
                      {l[0]}
                    </span>
                    <span>{l.slice(2)}</span>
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

export function Drivers() {
  return (
    <section aria-labelledby="drivers" className={section}>
      <SectionHead id="drivers" index="03" title={copy.sections.drivers} />
      <ul className="grid grid-cols-2 border-t border-rule lg:grid-cols-4">
        {dailyDrivers.map((d) => (
          <li key={d.key} className="border-b border-rule py-6 pr-6 lg:border-b-0">
            <span className="label text-accent">{d.key}</span>
            <h3 className="font-display mt-4 text-[24px] leading-[1.2] font-semibold tracking-[-0.02em]">{d.name}</h3>
            <p className="mt-2 text-[15px] leading-[1.5] text-muted">{d.use}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function Contact() {
  return (
    <section aria-labelledby="contact" className={section}>
      <SectionHead id="contact" index="04" title={copy.sections.contact} />
      <p className="font-display text-[28px] leading-[1.15] font-semibold tracking-[-0.03em] md:text-[44px]">
        {copy.contactHeadline}
      </p>
      <div className="mt-8">
        <EmailLink
          email={site.email}
          className="font-display text-[24px] font-semibold tracking-[-0.02em] break-all text-accent underline decoration-1 underline-offset-[6px] sm:text-[32px] md:text-[44px]"
        />
      </div>
      <ul className="label mt-10 flex flex-wrap gap-x-8 gap-y-3">
        <li>
          <a href={site.links.github} target="_blank" rel="noopener noreferrer" className="link">
            GITHUB →
          </a>
        </li>
        <li>
          <a href={site.links.linkedin} target="_blank" rel="noopener noreferrer" className="link">
            LINKEDIN →
          </a>
        </li>
        <li>
          <a href={site.links.resume} target="_blank" rel="noopener noreferrer" className="link">
            RESUME (PDF) →
          </a>
        </li>
      </ul>
    </section>
  );
}

async function currentYear() {
  "use cache";
  return new Date().getFullYear();
}

export async function Footer() {
  const year = await currentYear();
  const col = (title: string, items: { label: string; href: string; ext?: boolean }[]) => (
    <div>
      <h2 className="label mb-4 text-muted">{title}</h2>
      <ul className="flex flex-col gap-2 text-[15px]">
        {items.map((i) => (
          <li key={i.label}>
            <a href={i.href} className="link" {...(i.ext ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
              {i.label}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
  return (
    <footer className="mt-[96px] border-t border-rule md:mt-[144px]">
      <div className="wrap grid gap-12 py-12 md:grid-cols-[1fr_auto_auto_auto] md:gap-[72px]">
        <div>
          <p className="font-display text-[24px] font-semibold tracking-[-0.02em]">{site.name}</p>
          <p className="mt-2 max-w-[360px] text-[15px] leading-[1.5] text-muted">{site.intro}</p>
        </div>
        {col("Site", [
          { label: copy.sections.work, href: "/#work" },
          { label: copy.sections.changelog, href: "/#changelog" },
          { label: copy.sections.drivers, href: "/#drivers" },
          { label: copy.sections.contact, href: "/#contact" },
        ])}
        {col("Elsewhere", [
          { label: "GitHub", href: site.links.github, ext: true },
          { label: "LinkedIn", href: site.links.linkedin, ext: true },
          { label: "Resume (PDF)", href: site.links.resume, ext: true },
        ])}
        {col("Contact", [{ label: site.email, href: `mailto:${site.email}` }])}
      </div>
      <div className="wrap label flex flex-col gap-3 border-t border-rule py-6 text-muted md:flex-row md:justify-between">
        <span>
          © {year} {site.name}
        </span>
        <span>{copy.builtIn}</span>
        <a href="#top" className="link">
          {copy.backToTop}
        </a>
      </div>
    </footer>
  );
}
