"use client";

import { useEffect, useState, type ComponentType } from "react";

type StackProps = { facts: string[] };

/** Loads the fun-fact stack only on wide screens with a mouse, so phones never download it. */
export function Facts({ facts }: StackProps) {
  const [Stack, setStack] = useState<ComponentType<StackProps> | null>(null);

  useEffect(() => {
    const mq = matchMedia("(min-width: 900px) and (pointer: fine)");
    const load = () => {
      if (mq.matches) import("./FactStack").then((m) => setStack(() => m.FactStack));
    };
    load();
    mq.addEventListener("change", load);
    return () => mq.removeEventListener("change", load);
  }, []);

  return Stack ? <Stack facts={facts} /> : null;
}
