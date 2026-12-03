import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { projects, copy, site, type Paint } from "@/src/content";
import { TopBar } from "@/src/components/TopBar";
import { ContactSection, Footer } from "@/src/components/Sections";
import { ScreenFrame } from "@/src/components/ScreenFrame";
import { ProgressLine } from "@/src/components/ProgressLine";
import { Facts } from "@/src/components/Facts";
import { Ticker } from "@/src/components/Ticker";
import { Dot, tilt } from "@/src/components/ui";
import { kindDir } from "@/src/terminal/engine";
import { shown, shownList } from "@/src/lib/text";

const bySlug = (slug: string) => projects.find((p) => p.slug === slug);

// Unknown slugs are resolved before the response starts, so notFound() sends a real 404 (not a streamed 200).
export const ensureStatic = "navigation";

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

const headPaint: Record<string, Paint> = { problem: "yellow", built: "mint", results: "yellow", next: "coral" };
const headTilt: Record<string, number> = { problem: -1.5, built: 1.2, results: -1, next: 1.5 };
const builtTilt = [-0.5, 0.6, -0.4, 0.5];
const builtNudge = ["", "md:ml-4", "md:ml-1", "md:ml-6"];

export default async function ProjectPage({ params }: PageProps<"/work/[slug]">) {
  const p = bySlug((await params).slug);
  if (!p) notFound();
  const cs = p.caseStudy;
  const dir = kindDir[p.kind];

  const sections = [
    { id: "problem", title: copy.caseStudy.problem, body: shown(cs.problem) },
    { id: "built", title: copy.caseStudy.built, list: shownList(cs.built) },
    { id: "results", title: copy.caseStudy.results, list: shownList(cs.results) },
    { id: "next", title: copy.caseStudy.next, body: shown(cs.next) },
  ].filter((s) => s.body || s.list?.length);

  const i = projects.indexOf(p);
  const prev = projects[(i - 1 + projects.length) % projects.length];
  const next = projects[(i + 1) % projects.length];
  const crumb = "underline decoration-dotted underline-offset-4 hover:text-green";

  return (
    <>
      <TopBar />
      <main>
        <header className="wrap grid gap-12 pt-10 md:pt-14 min-[900px]:grid-cols-12">
          <div className="min-[900px]:col-span-7">
            <nav aria-label="Path" className="inline-flex flex-wrap items-center gap-x-2 bg-ink px-3 py-1.5 font-mono text-[12px] text-white" style={{ rotate: "-1.5deg" }}>
              <Link href="/" className={`${crumb} text-green`}>
                aryan
              </Link>
              <span aria-hidden>/</span>
              <Link href="/#work" className={crumb}>
                projects
              </Link>
              <span aria-hidden>/</span>
              <Link href={`/?cd=projects/${dir}#work`} className={crumb}>
                {dir}
              </Link>
              <span aria-hidden>/</span>
              <span aria-current="page" className="bg-green px-1 text-ink">
                {p.slug}
              </span>
            </nav>
            <h1 className="font-display mt-6 text-[clamp(64px,8.4vw,124px)] leading-[0.9] font-extrabold tracking-[-0.055em] break-words">
              {p.title}
              <Dot />
            </h1>
            <p
              className="postit paint-yellow font-display mt-8 max-w-[480px] px-5 pt-6 pb-5 text-[18px] leading-[1.4] font-semibold"
              style={tilt(-1)}
            >
              {p.oneLiner}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              {p.live && (
                <a href={p.live} target="_blank" rel="noopener noreferrer" className="btn paint-green">
                  {copy.project.live}
                </a>
              )}
              <a href={p.code ?? site.links.github} target="_blank" rel="noopener noreferrer" className="btn bg-ink text-white">
                {copy.project.code}
              </a>
            </div>
          </div>
          <aside aria-label="Fun facts" className="hidden min-h-[360px] pt-10 min-[900px]:col-span-5 min-[900px]:flex min-[900px]:justify-center">
            <Facts facts={p.facts} />
          </aside>
        </header>

        <div className="wrap mt-16 md:mt-24">
          <ScreenFrame project={p} />
        </div>

        {sections.length > 0 && (
          <div className="wrap mt-16 md:mt-24">
            <ProgressLine items={sections.map(({ id, title }) => ({ id, title }))} />
            <div className="mt-12 flex flex-col gap-16 md:mt-16 md:gap-24">
              {sections.map((s) => (
                <section key={s.id} id={s.id} aria-labelledby={`${s.id}-h`} className="grid scroll-mt-28 gap-8 md:scroll-mt-52 md:grid-cols-[280px_1fr] md:gap-10">
                  <h2
                    id={`${s.id}-h`}
                    className={`postit paint-${headPaint[s.id]} font-display self-start justify-self-start px-5 pt-5 pb-4 text-[32px] leading-none font-extrabold tracking-[-0.04em] md:text-[34px]`}
                    style={tilt(headTilt[s.id])}
                  >
                    {s.title}
                  </h2>
                  {s.body && <p className="max-w-[620px] pt-2 text-[17px] leading-[1.6]">{s.body}</p>}
                  {s.id === "built" && s.list && (
                    <ul className="flex max-w-[640px] flex-col gap-4">
                      {s.list.map((l, n) => (
                        <li
                          key={l}
                          className={`card tilt paint-white flex gap-3 px-4 py-3 text-[15px] leading-[1.5] ${builtNudge[n % builtNudge.length]}`}
                          style={tilt(builtTilt[n % builtTilt.length])}
                        >
                          <span aria-hidden className="font-mono font-semibold text-green-deep">
                            +
                          </span>
                          {l}
                        </li>
                      ))}
                    </ul>
                  )}
                  {s.id === "results" && s.list && (
                    <ul className="card tilt paint-green flex max-w-[640px] flex-col gap-2 self-start px-5 py-4" style={tilt(-0.6)}>
                      {s.list.map((l) => (
                        <li key={l} className="font-display text-[20px] leading-[1.3] font-bold tracking-[-0.02em]">
                          {l}
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              ))}
            </div>
          </div>
        )}

        <nav aria-label="More projects" className="wrap mt-20 grid gap-6 md:mt-28 md:grid-cols-2">
          <Link href={`/work/${prev.slug}`} className="card tilt lift straighten paint-coral block px-5 py-4" style={tilt(-0.8)}>
            <span className="label block font-semibold">{copy.project.previous}</span>
            <span className="font-display mt-1 block text-[28px] leading-[1.1] font-extrabold tracking-[-0.03em]">{prev.title}</span>
          </Link>
          <Link href={`/work/${next.slug}`} className="card tilt lift straighten paint-green block px-5 py-4 text-right" style={tilt(0.8)}>
            <span className="label block font-semibold">{copy.project.next}</span>
            <span className="font-display mt-1 block text-[28px] leading-[1.1] font-extrabold tracking-[-0.03em]">{next.title}</span>
          </Link>
        </nav>

        <div className="wrap">
          <ContactSection />
        </div>
        <Ticker a={copy.tickers.footer[0]} b={projects.map((x) => x.title.toUpperCase()).join(" ✶ ")} />
      </main>
      <Footer />
    </>
  );
}
