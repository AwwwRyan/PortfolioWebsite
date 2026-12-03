import { copy } from "@/src/content";
import { TopBar } from "@/src/components/TopBar";
import { Terminal } from "@/src/components/Terminal";
import { Layered } from "@/src/components/ui";

export default function NotFound() {
  return (
    <>
      <TopBar />
      <main className="wrap flex min-h-[calc(100vh-80px)] flex-col justify-center py-12">
        <div className="mx-auto w-full max-w-[864px]">
          <h1 className="font-display mb-10 text-[44px] leading-[0.95] font-extrabold tracking-[-0.05em] md:text-[72px]">
            {copy.notFoundTitle}
          </h1>
          <Layered round>
            <Terminal mode="notfound" />
          </Layered>
        </div>
      </main>
    </>
  );
}
