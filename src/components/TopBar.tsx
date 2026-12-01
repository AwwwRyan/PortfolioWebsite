import Link from "next/link";
import type { ReactNode } from "react";
import { site, copy } from "@/src/content";
import { Clock, ThemeToggle } from "./TopBarControls";

/** 72px top bar. `center` replaces the hint (project pages pass a breadcrumb). */
export function TopBar({ center }: { center?: ReactNode }) {
  return (
    <header className="border-b border-rule">
      <div className="wrap flex h-[72px] items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <Link href="/" className="flex items-center gap-3">
            <span className="font-dot text-[24px] leading-none font-black tracking-[0.04em] text-accent">AS</span>
            <span className="label hidden text-ink md:inline">{site.name}</span>
          </Link>
          <span className="md:hidden">
            <Clock />
          </span>
        </div>
        <div className="label hidden min-w-0 truncate text-muted lg:block">{center ?? copy.topHint}</div>
        <div className="flex items-center gap-6">
          <ThemeToggle />
          <span className="hidden md:inline">
            <Clock />
          </span>
        </div>
      </div>
    </header>
  );
}
