import { site, copy } from "@/src/content";
import { TopBar } from "@/src/components/TopBar";
import { Terminal } from "@/src/components/Terminal";
import { Changelog, Contact, Drivers, Footer, Work } from "@/src/components/Sections";

export default function Home() {
  const [first, ...rest] = site.name.split(" ");
  return (
    <>
      <TopBar />
      <main className="wrap">
        <div className="flex flex-col gap-6 pt-12 pb-12 md:flex-row md:items-end md:justify-between md:pt-[72px]">
          <h1 className="font-display text-[clamp(56px,10vw,128px)] leading-[0.906] font-extrabold tracking-[-0.045em]">
            <span className="block lg:inline">{first}</span> <span className="block lg:inline">{rest.join(" ")}</span>
          </h1>
          <p className="label shrink-0 text-muted md:pb-3 md:text-right">
            {site.nameBlock.map((l) => (
              <span key={l} className="block">
                {l}
              </span>
            ))}
          </p>
        </div>

        <Terminal />
        <p className="label mt-4 hidden text-muted md:block">{copy.termHint.join(" · ")}</p>

        <Work />
        <Changelog />
        <Drivers />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
