import Link from "next/link";
import { ArrowLeft, Clock } from "lucide-react";

import { toPersianDigits } from "@/lib/persian";
import { cn } from "@/lib/utils";

/** Ordinal names for parts: part 0 is "بخش اول". */
export const PART_ORDINALS = [
  "اول",
  "دوم",
  "سوم",
  "چهارم",
  "پنجم",
  "ششم",
  "هفتم",
  "هشتم",
];

export function partName(index: number): string {
  return `بخش ${PART_ORDINALS[index] ?? toPersianDigits(index + 1)}`;
}

/**
 * What a note card needs. Kept small and serializable so the client-side
 * timeline gets no note bodies.
 */
export interface NoteCardData {
  url: string;
  title: string;
  description: string;
  number: number;
  section: string;
  readingTime: number;
}

export function nightNumber(number: number): string {
  return String(number).padStart(2, "0");
}

/** The note's part, as a small label. Notes without a part show none. */
export function PartLabel({
  section,
  className,
}: {
  section: string;
  className?: string;
}) {
  if (!section) return null;
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full bg-issue/10 px-2.5 py-0.5 font-bold text-issue",
        className,
      )}
    >
      {section}
    </span>
  );
}

export function NoteCard({ note }: { note: NoteCardData }) {
  return (
    // The link keeps a fixed hit area and only the inner card lifts, so a
    // cursor resting on the card's edge doesn't lose hover and make it shake.
    <Link href={note.url} className="group block h-full rounded-2xl">
      <span className="flex h-full gap-4 rounded-2xl border bg-card p-5 transition-[border-color,transform] duration-200 group-hover:-translate-y-0.5 group-hover:border-issue">
        <span
          dir="ltr"
          className="grid size-14 shrink-0 place-items-center rounded-2xl bg-issue/15 font-mono text-lg font-bold text-issue"
        >
          {nightNumber(note.number)}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-lg font-black leading-8">
            {note.title}
          </span>
          {note.description ? (
            <span className="mt-1 block text-sm leading-7 text-muted-foreground">
              {note.description}
            </span>
          ) : null}
          <span className="mt-3 flex flex-wrap gap-2 text-xs">
            <PartLabel section={note.section} />
            <span className="inline-flex items-center gap-1 rounded-full bg-secondary px-2.5 py-0.5 text-secondary-foreground">
              <Clock className="size-3" aria-hidden />
              {toPersianDigits(note.readingTime)} دقیقه
            </span>
          </span>
        </span>
        <ArrowLeft className="mt-1 size-4 shrink-0 text-muted-foreground transition-transform group-hover:-translate-x-1 group-hover:text-issue" />
      </span>
    </Link>
  );
}
