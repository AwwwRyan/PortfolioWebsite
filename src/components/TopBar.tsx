import Link from "next/link";
import { site, copy } from "@/src/content";
import { HeaderName } from "./HeaderName";

/** 80px sticky header, same on every page: [as] logo (+ name once the page heading scrolls away), Work / Changelog / Contact. */
export function TopBar() {
  return (
    <header className="sticky top-0 z-40 border-b-2 border-ink bg-paper">
      <div className="wrap flex h-20 items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-4">
        <Link href="/" className="font-display shrink-0 text-[34px] leading-none tracking-[-0.04em]">
          <span className="font-semibold text-green-deep">[</span>
          <span className="font-extrabold">as</span>
          <span className="font-semibold text-green-deep">]</span>
          <span className="sr-only"> {site.name}, home</span>
        </Link>
        <HeaderName name={site.name} />
        </div>
        <nav aria-label="Main" className="flex gap-2 md:gap-3">
          {copy.nav.map((n) => (
            <a key={n.label} href={n.href} className={`btn paint-${n.paint} px-3 text-[11px] md:px-4 md:text-[12px]`}>
              {n.label}
            </a>
          ))}
        </nav>
      </div>
    </header>
  );
}
