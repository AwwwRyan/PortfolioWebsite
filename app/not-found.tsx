import { copy } from "@/src/content";
import { TopBar } from "@/src/components/TopBar";
import { Terminal } from "@/src/components/Terminal";

export default function NotFound() {
  return (
    <>
      <TopBar />
      <main className="wrap flex min-h-[calc(100vh-72px)] flex-col justify-center py-12">
        <div className="mx-auto w-full max-w-[864px]">
          <h1 className="font-display mb-8 text-[44px] leading-[44px] font-bold tracking-[-0.04em] md:text-[72px] md:leading-[72px]">
            {copy.notFoundTitle}
          </h1>
          <Terminal mode="notfound" />
        </div>
      </main>
    </>
  );
}
