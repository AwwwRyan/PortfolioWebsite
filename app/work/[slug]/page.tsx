import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { projects, copy, site } from "@/src/content";
import { CopyPath } from "@/src/components/CopyPath";
import { Arrow } from "@/src/components/Arrow";
import { Figure } from "@/src/components/figures/Figure";
import { Rule } from "@/src/components/Rule";
import { ContactSection } from "@/src/components/Sections";
import { Win } from "@/src/components/Win";
import { figTitle } from "@/src/lib/figTitle";
import { kindDir } from "@/src/terminal/engine";
import { shown, shownList } from "@/src/lib/text";

const bySlug = (slug: string) => projects.find((p) => p.slug === slug);
const pad = (n: number) => String(n).padStart(2, "0");

// Unknown slugs are resolved before the response starts, so notFound() sends a real 404 (not a streamed 200).
export const ensureStatic = "navigation";
// The page reads its slug before rendering (for that real 404), so it can't show a shell first. Every page is
// prerendered, so the wait is one static fetch; a <Suspense> skeleton would only add a flash.
export const instant = false;

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/work/[slug]">): Promise<Metadata> {
  const p = bySlug((await params).slug);
  if (!p) return {};
  return {
    title: p.title,
    description: p.oneLiner,
    alternates: { canonical: `/work/${p.slug}` },
    openGraph: { title: `${p.title} — ${site.name}`, description: p.oneLiner, url: `/work/${p.slug}` },
  };
}

export default async function ProjectPage({ params }: PageProps<"/work/[slug]">) {
  const p = bySlug((await params).slug);
  if (!p) notFound();
  const cs = p.caseStudy;
  const dir = kindDir[p.kind];
  const i = projects.indexOf(p);
  const prev = projects[(i - 1 + projects.length) % projects.length];
  const next = projects[(i + 1) % projects.length];
  const ext = { target: "_blank", rel: "noopener noreferrer" };

  const story = [
    { title: copy.caseStudy.problem, text: shown(cs.problem) },
    { title: copy.caseStudy.built, list: shownList(cs.built) },
    { title: copy.caseStudy.results, list: shownList(cs.results) },
    { title: copy.caseStudy.next, text: shown(cs.next) },
  ].filter((s) => s.text || s.list?.length);

  return (
    <>
      <section className="hero hero-project" aria-labelledby="p-h">
        <div className="wrap">
          <nav aria-label="Path" className="path crumbs">
            <Link href="/">~</Link>/<Link href="/#work">work</Link>/<Link href={`/?cd=projects/${dir}#work`}>{dir}</Link>/
            <span aria-current="page">{p.slug}</span>
            <CopyPath path={`~/work/${dir}/${p.slug}`} label="copy" className="crumbs-copy" />
          </nav>
          <h1 id="p-h" className="display">
            {p.title}
          </h1>
          <p className="hero-lede">{p.oneLiner}</p>
          <div className="actions">
            {p.live && (
              <a href={p.live} {...ext} className="btn btn-ink">
                {copy.project.live} <Arrow />
              </a>
            )}
            {p.code !== false && (
              <a href={p.code ?? site.links.github} {...ext} className={p.live ? "btn" : "btn btn-ink"}>
                {copy.project.code} <Arrow />
              </a>
            )}
          </div>
        </div>
      </section>

      <section className="sec" aria-label="Figure">
        <Rule n={1} label="figure" />
        <div className="wrap p-fig">
          <Win title={figTitle(p.slug)} className="fig-win-lg">
            <Figure slug={p.slug} />
          </Win>
          <div className="p-side">
            <Win title={copy.project.spec} className="spec" label="Specification">
              <dl className="leaders">
                <div>
                  <dt>type</dt>
                  <dd>{copy.kindLabel[p.kind].toLowerCase()}</dd>
                </div>
                <div>
                  <dt>built with</dt>
                  <dd>{p.stack.join(", ")}</dd>
                </div>
                <div>
                  <dt>index</dt>
                  <dd>
                    {pad(i + 1)} of {pad(projects.length)}
                  </dd>
                </div>
                {p.live && (
                  <div>
                    <dt>live</dt>
                    <dd>
                      <a className="ul" href={p.live} {...ext}>
                        {new URL(p.live).host}&nbsp;<Arrow size="sm" />
                      </a>
                    </dd>
                  </div>
                )}
                <div>
                  <dt>code</dt>
                  <dd>
                    {p.code ? (
                      <a className="ul" href={p.code} {...ext}>
                        {new URL(p.code).pathname.split("/")[1]}/<wbr />
                        {new URL(p.code).pathname.split("/")[2]}&nbsp;<Arrow size="sm" />
                      </a>
                    ) : p.code === false ? (
                      "private repo"
                    ) : (
                      "—"
                    )}
                  </dd>
                </div>
              </dl>
            </Win>
            {p.facts.length > 0 && (
              <Win title={copy.project.notes} className="notes" label="Facts">
                <ul className="ticks">
                  {shownList(p.facts).map((f) => (
                    <li key={f}>{f}</li>
                  ))}
                </ul>
              </Win>
            )}
          </div>
        </div>
      </section>

      {story.length > 0 && (
        <section className="sec" aria-label="Case">
          <Rule n={2} label="case" />
          <div className="wrap">
            {story.map((s) => (
              <div key={s.title} className="story-row">
                <h2 className="h4">{s.title}</h2>
                {s.text ? (
                  <p className="story-text">{s.text}</p>
                ) : (
                  <ul className="ticks ticks-lg">
                    {s.list!.map((l) => (
                      <li key={l}>{l}</li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      <nav className="sec pager-sec" aria-label="More work">
        <div className="wrap pager">
          <Link className="pager-link" href={`/work/${prev.slug}`}>
            <span className="path pager-dir">
              <Arrow dir="w" size="sm" /> {copy.project.previous}
            </span>
            <span className="pager-name">{prev.title}</span>
          </Link>
          <Link className="pager-link pager-next" href={`/work/${next.slug}`}>
            <span className="path pager-dir">
              {copy.project.next} <Arrow dir="e" size="sm" />
            </span>
            <span className="pager-name">{next.title}</span>
          </Link>
        </div>
      </nav>

      <ContactSection n={3} />
    </>
  );
}
