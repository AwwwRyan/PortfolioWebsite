import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { projects, copy } from "@/src/content";
import { TopBar } from "@/src/components/TopBar";
import { Footer } from "@/src/components/Sections";
import { ProjectMedia } from "@/src/components/ProjectMedia";
import { kindDir } from "@/src/terminal/engine";
import { shown, shownList } from "@/src/lib/text";

const withPages = projects.filter((p) => p.caseStudy);
const bySlug = (slug: string) => withPages.find((p) => p.slug === slug);

// Unknown slugs are resolved before the response starts, so notFound() sends a real 404 (not a streamed 200).
export const ensureStatic = "navigation";

export function generateStaticParams() {
  return withPages.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/work/[slug]">): Promise<Metadata> {
  const p = bySlug((await params).slug);
  if (!p) return {};
  return {
    title: p.title,
    description: p.oneLiner,
    alternates: { canonical: `/work/${p.slug}` },
    openGraph: { title: p.title, description: p.oneLiner },
  };
}

export default async function ProjectPage({ params }: PageProps<"/work/[slug]">) {
  const p = bySlug((await params).slug);
  if (!p?.caseStudy) notFound();
  const cs = p.caseStudy;

  const dir = kindDir[p.kind];
  const crumbs = [
    { label: "~", href: "/" },
    { label: "projects", href: "/?cd=projects" },
    { label: dir, href: `/?cd=projects/${dir}` },
    { label: p.slug, href: `/?cd=projects/${dir}&open=${p.slug}` },
  ];

  const sections = [
    { id: "problem", title: copy.caseStudy.problem, body: shown(cs.problem) },
    { id: "built", title: copy.caseStudy.built, list: shownList(cs.built) },
    { id: "how", title: copy.caseStudy.howItWorks, body: shown(cs.howItWorks) },
    { id: "results", title: copy.caseStudy.results, list: shownList(cs.results) },
    { id: "next", title: copy.caseStudy.next, body: shown(cs.next) },
  ].filter((s) => s.body || s.list?.length);

  const i = withPages.indexOf(p);
  const prev = withPages[(i - 1 + withPages.length) % withPages.length];
  const next = withPages[(i + 1) % withPages.length];
  const stack = shownList(p.stack);

  return (
    <>
      <TopBar
        center={
          <nav aria-label="Breadcrumb" className="normal-case">
            {crumbs.map((c, n) => (
              <span key={c.href}>
                {n > 0 && "/"}
                <Link href={c.href} className="hover:text-accent hover:underline">
                  {c.label}
                </Link>
              </span>
            ))}
          </nav>
        }
      />
      <main className="wrap">
        <header className="pt-12 md:pt-[96px]">
          <p className="label text-muted">
            {copy.kindLabel[p.kind]} · {copy.statusLabel[p.status]}
          </p>
          <h1 className="font-display mt-4 text-[44px] leading-[44px] font-bold tracking-[-0.04em] md:text-[72px] md:leading-[72px]">
            {p.title}
          </h1>
          <p className="mt-4 max-w-[680px] text-[18px] leading-[1.5]">{p.oneLiner}</p>
          <dl className="label mt-8 grid grid-cols-2 gap-6 border-t border-rule pt-6 md:grid-cols-4">
            {[
              ["Year", p.year],
              ["Status", copy.statusLabel[p.status]],
              ["Stack", stack.join(" · ")],
            ]
              .filter(([, v]) => v)
              .map(([k, v]) => (
                <div key={k}>
                  <dt className="text-muted">{k}</dt>
                  <dd className="mt-1 text-ink">{v}</dd>
                </div>
              ))}
          </dl>
          {(p.links.live || p.links.code) && (
            <div className="label mt-6 flex gap-8">
              {p.links.live && (
                <a href={p.links.live} target="_blank" rel="noopener noreferrer" className="link text-accent">
                  LIVE →
                </a>
              )}
              {p.links.code && (
                <a href={p.links.code} target="_blank" rel="noopener noreferrer" className="link text-accent">
                  CODE →
                </a>
              )}
            </div>
          )}
        </header>

        <div className="mt-12 md:mt-[72px]">
          <ProjectMedia project={p} framed sizes="(min-width: 1440px) 1280px, 100vw" frameClass="rounded-sm" />
        </div>

        {sections.length > 0 && (
          <div className="mt-[72px] grid gap-12 md:mt-[120px] lg:grid-cols-12 lg:gap-6">
            <nav aria-label="Sections" className="label hidden lg:col-span-3 lg:block">
              <ul className="sticky top-6 flex flex-col gap-3">
                {sections.map((s) => (
                  <li key={s.id}>
                    <a href={`#${s.id}`} className="text-muted hover:text-accent">
                      {s.title}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
            <article className="flex max-w-[680px] flex-col gap-12 lg:col-span-7">
              {sections.map((s) => (
                <section key={s.id} aria-labelledby={s.id} className="scroll-mt-6">
                  <h2 id={s.id} className="font-display text-[28px] leading-[1.15] font-semibold tracking-[-0.02em] md:text-[36px]">
                    {s.title}
                  </h2>
                  {s.body && <p className="mt-4 text-[17px] leading-[1.5]">{s.body}</p>}
                  {s.list && (
                    <ul className="mt-4 flex flex-col gap-2 text-[17px] leading-[1.5]">
                      {s.list.map((l) => (
                        <li key={l} className="flex gap-3">
                          <span aria-hidden className="font-mono text-accent">
                            +
                          </span>
                          {l}
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              ))}
            </article>
          </div>
        )}

        {withPages.length > 1 && (
          <nav aria-label="More projects" className="label mt-[96px] flex justify-between gap-6 border-t border-rule pt-6 md:mt-[144px]">
            <Link href={`/work/${prev.slug}`} className="link">
              ← PREV: {prev.title}
            </Link>
            <Link href={`/work/${next.slug}`} className="link text-right">
              NEXT: {next.title} →
            </Link>
          </nav>
        )}
      </main>
      <Footer />
    </>
  );
}
