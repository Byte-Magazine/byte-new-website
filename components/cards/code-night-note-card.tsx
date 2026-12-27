import Image from "next/image";
import Link from "next/link";

import type { CodeNightNote } from "@/lib/content";
import { CODE_NIGHT_ACCENT } from "@/lib/code-night/palette";
import { toPersianDigits } from "@/lib/persian";
import { cn } from "@/lib/utils";

const ACCENT = `light-dark(${CODE_NIGHT_ACCENT.light}, ${CODE_NIGHT_ACCENT.dark})`;

/**
 * A Code Night note in the article card's design (see ArticleSummary), for
 * lists that mix in with articles such as the author page. The night number
 * takes the issue badge's place and the note's part sits where tags do;
 * notes carry no date. The accent is Code Night's lavender.
 */
export function CodeNightNoteCard({
  note,
  className,
}: {
  note: CodeNightNote;
  className?: string;
}) {
  return (
    <article
      className={cn("group h-full", className)}
      style={{ ["--issue-accent" as string]: ACCENT }}
    >
      <Link
        href={note.url}
        className="flex h-full flex-col rounded-xl border bg-card p-5 transition-all duration-300 hover:-translate-y-0.5 hover:border-issue hover:shadow-[0_10px_30px_-16px_var(--issue-accent)]"
      >
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
          <span className="rounded border border-issue px-1.5 py-0.5">
            شب {toPersianDigits(String(note.number).padStart(2, "0"))}
          </span>
          <span className="isolate">
            {toPersianDigits(note.readingTime)} دقیقه
          </span>
        </div>

        <h3 className="mt-2.5 text-balance text-[1.05rem] font-bold leading-8 decoration-issue underline-offset-4 group-hover:underline">
          {note.title}
        </h3>

        {note.description ? (
          <p className="mt-2 line-clamp-3 text-sm leading-7 text-muted-foreground">
            {note.description}
          </p>
        ) : null}

        <div className="mt-auto pt-4">
          {note.section ? (
            <ul className="mb-3 flex flex-wrap gap-1.5">
              <li className="rounded-full bg-muted px-2 py-0.5 text-[0.7rem] text-muted-foreground">
                {note.section}
              </li>
            </ul>
          ) : null}

          {note.authors.length > 0 ? (
            <ul className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
              {note.authors.map((author) => (
                <li
                  key={author.id}
                  className="flex items-center gap-1.5 text-xs text-muted-foreground"
                >
                  {author.image ? (
                    <Image
                      src={author.image}
                      alt=""
                      width={20}
                      height={20}
                      unoptimized
                      className="size-5 shrink-0 rounded-full border object-cover"
                    />
                  ) : null}
                  <span>{author.name}</span>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      </Link>
    </article>
  );
}
