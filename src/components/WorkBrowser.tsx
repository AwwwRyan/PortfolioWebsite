"use client";

import Link from "next/link";
import { useState } from "react";
import { copy, projects, type Kind } from "@/src/content";
import { kindDir } from "@/src/terminal/engine";
import { Arrow } from "./Arrow";
import { FigTerm } from "./figures/FigTerm";
import { Win } from "./Win";

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Work as the terminal's folders (products/, games/, other/), with a preview window on wide screens
 * that opens whichever project you point at or tab to. Every row is a plain link to its page.
 */
export function WorkBrowser() {
  const [on, setOn] = useState(projects[0].slug);
  const p = projects.find((x) => x.slug === on)!;

  return (
    <div className="wb">
      <div>
        {(Object.keys(kindDir) as Kind[]).map((k) => {
          const list = projects.filter((x) => x.kind === k);
          return (
            <div key={k} id={`col-${kindDir[k]}`} className="wb-group scroll-mt-28">
              <p className="wb-dir">
                <b>~/work/{kindDir[k]}/</b>
                <span>{pad(list.length)}</span>
              </p>
              <ul className="wb-list">
                {list.map((x) => (
                  <li key={x.slug}>
                    <Link
                      href={`/work/${x.slug}`}
                      className={`wb-row${x.slug === on ? " is-on" : ""}`}
                      onPointerEnter={() => setOn(x.slug)}
                      onFocus={() => setOn(x.slug)}
                    >
                      <span className="wb-no">{pad(projects.indexOf(x) + 1)}</span>
                      <span className="wb-name">{x.title}</span>
                      <span className="wb-go">
                        <span className="tag">{copy.kindLabel[x.kind].toLowerCase()}</span>
                        <Arrow dir="e" />
                      </span>
                      <span className="wb-sum">{x.oneLiner}</span>
                      <span className="wb-stack">
                        {x.stack.slice(0, 4).map((s) => (
                          <span key={s} className="tag">
                            {s.toLowerCase()}
                          </span>
                        ))}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>

      <aside className="wb-peek" aria-label="Project preview">
        <Win title={`~/work/${kindDir[p.kind]}/${p.slug}`}>
          <FigTerm key={p.slug} project={p} />
          <div className="wb-peek-foot">
            <span className="path">{p.stack.slice(0, 3).join(" · ").toLowerCase()}</span>
            <Link href={`/work/${p.slug}`} className="btn">
              {copy.read} <Arrow dir="e" />
            </Link>
          </div>
        </Win>
      </aside>
    </div>
  );
}
