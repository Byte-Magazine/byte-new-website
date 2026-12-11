"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { groupBySection } from "@/lib/code-night/sections";
import { cn } from "@/lib/utils";

interface CodeNightSidebarProps {
  title: string;
  ariaLabel: string;
  notes: Array<{ url: string; title: string; section?: string }>;
}

/**
 * Persistent note list. Notes that share a `section` are grouped under it;
 * numbering runs on across sections and starts at 00 (the intro).
 */
export function CodeNightSidebar({
  title,
  ariaLabel,
  notes,
}: CodeNightSidebarProps) {
  const pathname = usePathname();
  const normalize = (value: string) => value.replace(/\/$/, "");
  const groups = groupBySection(notes);

  return (
    <nav aria-label={ariaLabel} className="text-sm">
      <p className="mb-3 font-bold">{title}</p>
      <div className="space-y-4">
        {groups.map((group) => (
          <div key={group.start}>
            {group.section ? (
              <p className="mb-1.5 text-xs font-bold text-issue">
                {group.section}
              </p>
            ) : null}
            <ol className="space-y-1 border-s ps-3">
              {group.items.map((note, i) => {
                const active = normalize(pathname) === normalize(note.url);
                return (
                  <li key={note.url}>
                    <Link
                      href={note.url}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "flex gap-2 rounded-md px-2 py-1.5 leading-7 transition-colors",
                        active
                          ? "bg-muted font-semibold text-foreground"
                          : "text-muted-foreground hover:text-foreground",
                      )}
                    >
                      <span className="font-mono text-xs opacity-60" dir="ltr">
                        {String(group.start + i).padStart(2, "0")}
                      </span>
                      <span>{note.title}</span>
                    </Link>
                  </li>
                );
              })}
            </ol>
          </div>
        ))}
      </div>
    </nav>
  );
}
