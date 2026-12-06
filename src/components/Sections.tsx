import Link from "next/link";
import { site, projects, changelog, copy } from "@/src/content";
import { figTitle } from "@/src/lib/figTitle";
import { Arrow } from "./Arrow";
import { CopyPath } from "./CopyPath";
import { EmailLink } from "./ClientLinks";
import { ContactForm } from "./ContactForm";
import { Figure } from "./figures/Figure";
import { Rule } from "./Rule";
import { StackDiagram } from "./StackDiagram";
import { Win } from "./Win";
import { WorkBrowser } from "./WorkBrowser";

function SecHead({ id, path, title, count, note }: { id: string; path: string; title: string; count?: number; note: string }) {
  return (
    <header className="sec-head">
      <div>
        <CopyPath path={path} />
        <h2 id={id} className="h2">
          {title}
          {count !== undefined && <span className="count">{String(count).padStart(2, "0")}</span>}
        </h2>
      </div>
      <p className="sec-note">{note}</p>
    </header>
  );
}

/** Two projects, each with a live diagram in a window; the second one mirrored. */
export function Featured({ n }: { n: number }) {
  return (
    <section className="sec" aria-labelledby="featured">
      <Rule n={n} label="featured" />
      <div className="wrap">
        <SecHead id="featured" path="~/work/featured" title={copy.sections.featured.title} note={copy.sections.featured.note} />
      </div>
      {copy.featured.map((f, i) => {
        const p = projects.find((x) => x.slug === f.slug)!;
        return (
          <div key={f.slug} className={`wrap feature${i % 2 ? " feature-flip" : ""}`}>
            <Win title={figTitle(f.slug)}>
              <Figure slug={f.slug} />
            </Win>
            <div className="feature-copy">
              <CopyPath path={`~/work/${p.slug}`} />
              <h2 className="title">{p.title}</h2>
              <p className="lede">{p.oneLiner}</p>
              {"note" in f && f.note && (
                <p className="feature-note">{f.note}</p>
              )}
              <ul className="ticks points">
                {f.points.map((pt) => (
                  <li key={pt.label}>
                    <details className="fold">
                      <summary>{pt.label}</summary>
                      <p>{pt.detail}</p>
                    </details>
                  </li>
                ))}
              </ul>
              <Link className="btn" href={`/work/${p.slug}`}>
                {copy.read} <Arrow dir="e" />
              </Link>
            </div>
          </div>
        );
      })}
    </section>
  );
}

export function Work({ n }: { n: number }) {
  const s = copy.sections.work;
  return (
    <section className="sec" aria-labelledby="work">
      <Rule n={n} label="work" />
      <div className="wrap">
        <SecHead id="work" path="~/work" title={s.title} count={projects.length} note={s.note} />
        <WorkBrowser />
      </div>
    </section>
  );
}

export function Changelog({ n }: { n: number }) {
  const s = copy.sections.changelog;
  return (
    <section className="sec" aria-labelledby="changelog">
      <Rule n={n} label="changelog" />
      <div className="wrap">
        <SecHead id="changelog" path="~/changelog.md" title={s.title} note={s.note} />
        <ol className="log">
          {changelog.map((c, i) => {
            const [org, role] = c.title.split(" — ");
            const lines = c.lines.map((l) => <li key={l}>{l.replace(/^\+\s+/, "")}</li>);
            return (
              <li key={c.version} className={`log-row log-${c.type === "Degree" || c.type === "Masters" ? "study" : "work"}`}>
                <div className="log-meta">
                  <span className="log-ver">{c.version}</span>
                  <p className="log-when">{c.when.toLowerCase()}</p>
                  <span className="tag">{c.type.toLowerCase()}</span>
                </div>
                <div>
                  <h3 className="log-org">{org}</h3>
                  {role && <p className="log-title">{role}</p>}
                </div>
                {/* wide screens: the full list, always open. Phones: folded to a count (current role starts open).
                    Only one is displayed; the other is display:none, so screen readers hear the list once. */}
                <ul className="ticks ticks-body log-body log-full">{lines}</ul>
                <details className="fold log-fold log-body" open={i === 0}>
                  <summary>
                    {c.lines.length} {copy.highlights[c.lines.length === 1 ? 0 : 1]}
                  </summary>
                  <ul className="ticks ticks-body">{lines}</ul>
                </details>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}

export function Toolkit({ n }: { n: number }) {
  const s = copy.sections.toolkit;
  return (
    <section className="sec" aria-labelledby="toolkit">
      <Rule n={n} label="toolkit" />
      <div className="wrap">
        <SecHead id="toolkit" path="~/stack.md" title={s.title} note={s.note} />
        <StackDiagram />
      </div>
    </section>
  );
}

/** Shared contact block (home + every project page): the address, the form, and what working together looks like. */
export function ContactSection({ n }: { n: number }) {
  const c = copy.contact;
  return (
    <section className="sec contact" aria-labelledby="contact">
      <Rule n={n} label="contact" />
      <div className="wrap">
        <p className="path">
          <CopyPath path="~/contact.txt" /> · <span className="status">{copy.freelance.label.toLowerCase()}</span>
        </p>
        <h2 id="contact" className="display display-contact">
          {c.headline}
          <span className="display-pixel">{c.pixel}</span>
        </h2>
        <div className="contact-mail-box">
          <EmailLink email={site.email} className="contact-mail" />
        </div>
        <div className="duo contact-duo">
          <Win title={c.form} className="form-win">
            <ContactForm email={site.email} />
          </Win>
          <div>
            <h3 className="h4">{c.offers}</h3>
            <dl className="kit kit-one">
              {copy.freelance.offers.map((o) => (
                <div key={o.what}>
                  <dt>{o.what}</dt>
                  <dd>{o.proof}</dd>
                </div>
              ))}
            </dl>
            <h3 className="h4 mt-10">{c.steps}</h3>
            <ol className="steps">
              {copy.freelance.steps.map((s, i) => (
                <li key={s}>
                  <span className="steps-n">{String(i + 1).padStart(2, "0")}</span>
                  <span>{s}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
