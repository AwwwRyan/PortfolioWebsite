import { site, copy } from "@/src/content";
import { TopBar } from "@/src/components/TopBar";
import { LazyTerminal } from "@/src/components/LazyTerminal";
import { TerminalShell } from "@/src/components/TerminalShell";
import { QuickLinks } from "@/src/components/QuickLinks";
import {
  Changelog,
  Contact,
  Drivers,
  Footer,
  Work,
} from "@/src/components/Sections";

export default function Home() {
  const [first, ...rest] = site.name.split(" ");
  return (
    <>
      <TopBar />
      <main className="wrap">
        {/* First screen = one viewport on md+: name, then the terminal takes the rest (min 420px). */}
        <div className="flex flex-col md:h-[calc(100svh-72px)] md:max-h-[1080px] md:min-h-[640px]">
          <div className="flex shrink-0 flex-col gap-6 pt-12 pb-12 md:flex-row md:items-end md:justify-between md:pt-12 md:pb-8">
            <h1 className="font-display text-[clamp(56px,10vw,128px)] leading-[0.906] font-extrabold tracking-[-0.045em]">
              <span className="block lg:inline">{first}</span>{" "}
              <span className="block lg:inline">{rest.join(" ")}</span>
            </h1>
            <div className="shrink-0 md:pb-3 md:text-right">
              <p className="label text-muted">
                {site.nameBlock.map((l) => (
                  <span key={l} className="block">
                    {l}
                  </span>
                ))}
              </p>
              {/* top bar shows these from lg up; below that they live here */}
              <QuickLinks className="mt-3 md:ml-auto md:max-w-[240px] md:justify-end lg:hidden" />
            </div>
          </div>

          <div className="h-[70vh] md:h-auto md:min-h-[420px] md:flex-1">
            <LazyTerminal>
              <TerminalShell />
            </LazyTerminal>
          </div>
          <p className="label hidden shrink-0 py-4 text-muted md:block">
            {copy.termHint.join(" · ")}
          </p>
        </div>

        <Work />
        <Changelog />
        <Drivers />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
