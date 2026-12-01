import { copy } from "@/src/content";

/** Projects, Resume, Work with me: for visitors who never type. */
export function QuickLinks({ className = "" }: { className?: string }) {
  return (
    <ul className={`label flex flex-wrap gap-x-6 ${className}`} aria-label="Quick links">
      {copy.quickLinks.map((q) => (
        <li key={q.label}>
          <a
            href={q.href}
            className="link"
            {...(q.newTab ? { target: "_blank", rel: "noopener noreferrer" } : {})}
          >
            {q.label}
          </a>
        </li>
      ))}
    </ul>
  );
}
