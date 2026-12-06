import { experience, projects } from "@/src/content";

/** The page ends like a file: EOF, a summary, and a clean exit, handing over to the footer. Decorative. */
export function Eof() {
  return (
    <div className="wrap" aria-hidden="true">
      <div className="eof">
        <span className="eof-chip">EOF</span>
        <span className="eof-rule" />
        <span>
          ~/aryan · {projects.length} projects · {experience.length} roles
        </span>
        <span className="eof-rule" />
        <span>
          exit <span className="eof-ok">0</span>
          <span className="eof-caret" />
        </span>
      </div>
    </div>
  );
}
