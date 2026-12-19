"use client";

import { useState } from "react";
import { Star } from "lucide-react";

import {
  NoteCard,
  partName,
  type NoteCardData,
} from "@/components/code-night/note-card";
import { toPersianDigits } from "@/lib/persian";
import { cn } from "@/lib/utils";

export interface TimelinePart {
  title: string;
  description?: string;
}

/**
 * Every Code Night note, newest first, with a filter per part. "All" shows
 * the whole timeline, intro included; a part shows its title, blurb and only
 * its notes. Notes come out in any order, so a part's notes can sit anywhere
 * in the timeline and keep their own night numbers.
 */
export function CodeNightTimeline({
  notes,
  parts,
}: {
  /** Newest first. */
  notes: NoteCardData[];
  parts: TimelinePart[];
}) {
  // -1 is "All"; otherwise the index of the part in `parts`.
  const [selected, setSelected] = useState(-1);
  const part = selected >= 0 ? parts[selected] : undefined;
  const shown = part
    ? notes.filter((note) => note.section === part.title)
    : notes;

  const options = [
    // The intro has no part and is not counted, so the parts add up to "All".
    {
      label: "همه",
      index: -1,
      count: notes.filter((note) => note.section).length,
    },
    ...parts.map((item, index) => ({
      label: item.title,
      index,
      count: notes.filter((note) => note.section === item.title).length,
    })),
  ];

  return (
    <div>
      <div
        role="group"
        aria-label="فیلتر بر اساس بخش"
        className="flex flex-wrap gap-2"
      >
        {options.map((option) => {
          const active = option.index === selected;
          return (
            <button
              key={option.index}
              type="button"
              aria-pressed={active}
              onClick={() => setSelected(option.index)}
              className={cn(
                "inline-flex items-center gap-2 rounded-xl border px-3.5 py-1.5 text-sm font-bold transition-colors",
                active
                  ? "border-issue bg-issue/15 text-issue"
                  : "bg-card text-muted-foreground hover:border-issue hover:text-foreground",
              )}
            >
              {option.label}
              <span className="rounded-full bg-secondary px-1.5 text-xs text-secondary-foreground">
                {toPersianDigits(option.count)}
              </span>
            </button>
          );
        })}
      </div>

      {part ? (
        <header className="mt-8">
          <p className="flex items-center gap-1.5 text-sm font-bold text-warning">
            <Star className="size-3.5 fill-warning" aria-hidden />
            {partName(selected)}
          </p>
          <h3 className="mt-1 text-xl font-black">{part.title}</h3>
          {part.description ? (
            <p className="mt-1 text-muted-foreground">{part.description}</p>
          ) : null}
        </header>
      ) : null}

      {shown.length > 0 ? (
        <ol className="mt-8 space-y-4 border-s border-dashed">
          {shown.map((note) => (
            <li key={note.url} className="relative ps-6">
              <span
                aria-hidden
                className="absolute -start-[6.5px] top-9 size-3 rounded-full border-2 border-background bg-issue"
              />
              <NoteCard note={note} />
            </li>
          ))}
        </ol>
      ) : (
        <p className="mt-8 text-muted-foreground">
          هنوز یادداشتی در این بخش منتشر نشده.
        </p>
      )}
    </div>
  );
}
