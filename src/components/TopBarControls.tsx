"use client";

import { useSyncExternalStore } from "react";
import { site } from "@/src/content";
import { getTheme, setTheme, subscribeTheme, type Theme } from "@/src/lib/theme";

export function ThemeToggle() {
  const theme = useSyncExternalStore(subscribeTheme, getTheme, () => null);
  const opt = (t: Theme) => (
    <button
      type="button"
      onClick={() => setTheme(t)}
      aria-pressed={theme === t}
      className={`label py-1 hover:text-accent ${theme === t ? "link text-ink" : "text-muted"}`}
    >
      {t}
    </button>
  );
  return (
    <div className="flex items-center gap-2" role="group" aria-label="Theme">
      {opt("light")}
      <span className="label text-muted" aria-hidden>
        /
      </span>
      {opt("dark")}
    </div>
  );
}

const fmt = new Intl.DateTimeFormat("en-GB", {
  timeZone: site.timezone,
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});
const city = site.location.split(",")[0].toUpperCase();

function subscribeMinute(cb: () => void) {
  let id: ReturnType<typeof setInterval> | undefined;
  const t = setTimeout(() => {
    cb();
    id = setInterval(cb, 60_000);
  }, 60_000 - (Date.now() % 60_000));
  return () => {
    clearTimeout(t);
    clearInterval(id);
  };
}

export function Clock() {
  const time = useSyncExternalStore(subscribeMinute, () => fmt.format(Date.now()), () => "--:--");
  return (
    <span className="label whitespace-nowrap text-muted">
      <span className="text-accent" aria-hidden>
        ●{" "}
      </span>
      {city} <time suppressHydrationWarning>{time}</time> IST
    </span>
  );
}
