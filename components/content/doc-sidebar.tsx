"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { groupBySection } from "@/lib/group-by-section";
import { cn } from "@/lib/utils";

export interface DocSidebarItem {
  url: string;
  title: string;
  /** Consecutive items with the same section are grouped under it. */
  section?: string;
}

interface DocSidebarProps {
  title: string;
  ariaLabel: string;
  items: DocSidebarItem[];
  /** Number shown on the first item: workshops count from 1, Code Night from 00. */
  firstNumber?: number;
}

/** Persistent lesson list for a multi-part series (workshops, Code Night). */
export function DocSidebar({
  title,
  ariaLabel,
  items,
  firstNumber = 1,
}: DocSidebarProps) {
  const pathname = usePathname();
  const normalize = (value: string) => value.replace(/\/$/, "");

  return (
    <nav aria-label={ariaLabel} className="text-sm">
      <p className="mb-3 font-bold">{title}</p>
      <div className="space-y-4">
        {groupBySection(items).map((group) => (
          <div key={group.start}>
            {group.section ? (
              <p className="mb-1.5 text-xs font-bold text-issue">
                {group.section}
              </p>
            ) : null}
            <ol className="space-y-1 border-s ps-3">
              {group.items.map((item, i) => {
                const active = normalize(pathname) === normalize(item.url);
                return (
                  <li key={item.url}>
                    <Link
                      href={item.url}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "flex gap-2 rounded-md px-2 py-1.5 leading-7 transition-colors",
                        active
                          ? "bg-muted font-semibold text-foreground"
                          : "text-muted-foreground hover:text-foreground",
                      )}
                    >
                      <span className="font-mono text-xs opacity-60" dir="ltr">
                        {String(firstNumber + group.start + i).padStart(2, "0")}
                      </span>
                      <span>{item.title}</span>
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
