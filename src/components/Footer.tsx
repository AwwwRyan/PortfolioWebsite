import Link from "next/link";
import { copy, site, socials } from "@/src/content";
import { Arrow } from "./Arrow";
import { EmailLink } from "./ClientLinks";
import { Eof } from "./Eof";
import { FootMark } from "./FootMark";

/** The big [as] (hover lifts its blocks, a click knocks it down) with the email under it, then site and elsewhere columns. */
export function Footer() {
  const f = copy.footer;
  return (
    <footer className="foot">
      <Eof />
      <div className="wrap">
        <div className="foot-top">
          <div className="foot-brand">
            <FootMark />
            <p className="foot-mail">
              <span className="status" aria-hidden="true" />
              <EmailLink email={site.email} />
            </p>
          </div>
          <nav aria-label="Site" className="foot-col">
              <h2>{f.site}</h2>
              <ul>
                {copy.nav
                  .filter((l) => !l.href.endsWith(".pdf"))
                  .map((l) => (
                    <li key={l.key}>
                      <Link href={l.href}>{l.label}</Link>
                    </li>
                  ))}
              </ul>
          </nav>
          <nav aria-label="Elsewhere" className="foot-col">
              <h2>{f.elsewhere}</h2>
              <ul>
                {socials.map((s) => (
                  <li key={s.key}>
                    <a href={s.href} target="_blank" rel="noopener noreferrer">
                      {s.label.toLowerCase()} <Arrow size="sm" />
                    </a>
                  </li>
                ))}
              </ul>
          </nav>
        </div>
        <div className="foot-row">
          <span>
            {site.name.toLowerCase()} · {site.location.toLowerCase()}
          </span>
          <span>{f.hint}</span>
        </div>
      </div>
    </footer>
  );
}
