"use client";

import { useState } from "react";
import { dailyDrivers, stackLayers } from "@/src/content";
import { CopyPath } from "./CopyPath";
import { Win } from "./Win";

type Tool = (typeof dailyDrivers)[number];

/**
 * The toolkit as an architecture drawing: apps on top, data at the bottom, infra alongside.
 * Point at or focus a tool to read where it shipped. Phones get a package.json instead.
 */
export function StackDiagram() {
  const [active, setActive] = useState<Tool>(dailyDrivers[0]);

  const chip = (d: Tool) => (
    <button
      key={d.key}
      type="button"
      className="stack-tool"
      aria-pressed={active.key === d.key}
      aria-controls="stack-note"
      onPointerEnter={() => setActive(d)}
      onFocus={() => setActive(d)}
      onClick={() => setActive(d)}
    >
      <span className="kit-key" aria-hidden="true">
        {d.key}
      </span>
      {d.name}
    </button>
  );

  return (
    <>
      <div className="stack">
        <div className="stack-layers">
          {stackLayers.map((layer) => (
            <div key={layer} className="stack-layer">
              <span className="label">{layer}</span>
              <div className="stack-tools">{dailyDrivers.filter((d) => d.layer === layer).map(chip)}</div>
            </div>
          ))}
        </div>
        <div className="stack-side">
          <span className="label">infra</span>
          <div className="stack-tools">{dailyDrivers.filter((d) => d.layer === "infra").map(chip)}</div>
          <span className="stack-runs" aria-hidden="true">
            runs every layer
          </span>
        </div>
        <p id="stack-note" className="stack-note" aria-live="polite">
          <CopyPath path={`~/stack/${active.pkg}`} />
          <span>{active.use}</span>
        </p>
      </div>

      <Win title="package.json" className="stack-json">
        <pre>
          <code>
            {"{ "}
            <span className="stack-json-k">&quot;dependencies&quot;</span>
            {": {\n"}
            {dailyDrivers.map((d, i) => (
              <span key={d.key}>
                {"  "}
                <span className="stack-json-k">&quot;{d.pkg}&quot;</span>
                {": "}
                <span className="stack-json-v">&quot;{d.ships}&quot;</span>
                {i < dailyDrivers.length - 1 ? ",\n" : "\n"}
              </span>
            ))}
            {"} }"}
          </code>
        </pre>
      </Win>
    </>
  );
}
