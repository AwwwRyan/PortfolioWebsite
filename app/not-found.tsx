import { copy } from "@/src/content";
import { Terminal } from "@/src/components/Terminal";
import { CopyPath } from "@/src/components/CopyPath";

export default function NotFound() {
  return (
    <section className="hero wrap">
      <div className="mx-auto w-full max-w-[864px]">
        <CopyPath path="~/404" />
        <h1 className="display mt-3 mb-10">{copy.notFoundTitle}</h1>
        <Terminal mode="notfound" />
      </div>
    </section>
  );
}
