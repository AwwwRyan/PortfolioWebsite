"use client";

import { useEffect, useState } from "react";

/** Name next to the logo in the sticky header, shown once the page's big heading has scrolled away. */
export function HeaderName({ name }: { name: string }) {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const h1 = document.querySelector("main h1");
    if (!h1) return;
    const io = new IntersectionObserver(([e]) => setShow(!e.isIntersecting), { rootMargin: "-80px 0px 0px 0px" });
    io.observe(h1);
    return () => io.disconnect();
  }, []);

  return (
    <span
      aria-hidden={!show}
      className={`font-display motion-ok hidden text-[22px] leading-none font-extrabold tracking-[-0.04em] whitespace-nowrap transition-[opacity,translate] duration-300 sm:inline ${
        show ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-2 opacity-0"
      }`}
    >
      {name}
      <span className="text-green-deep">.</span>
    </span>
  );
}
