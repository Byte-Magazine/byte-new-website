import type { ReactNode } from "react";
import { SiTelegram } from "@icons-pack/react-simple-icons";
import { CircleCheck, Puzzle, Star } from "lucide-react";

import { cn } from "@/lib/utils";

/*
 * Code Night pieces that the shared MDX vocabulary does not have. They are
 * built from the same tokens as <Callout>, so inside the Code Night scope
 * they take the series palette and anywhere else they still look native.
 */

const BOX =
  "my-6 rounded-lg border border-s-[3px] px-4 py-3 text-[0.97rem] leading-[1.9] [&>*:first-child]:mt-0 [&>*:last-child]:mb-0";

/** The series' signature tip: a gold star and one short idea. */
export function NightTip({
  title,
  children,
  labelAlign,
}: {
  title?: string;
  children?: ReactNode;
  labelAlign?: "left";
}) {
  return (
    <aside
      className={cn(
        BOX,
        "border-warning/30 border-s-warning bg-warning/[0.08]",
      )}
    >
      <p
        dir={labelAlign === "left" ? "ltr" : undefined}
        className="mb-1.5 flex items-center gap-2 font-bold"
      >
        <Star
          className="size-4 shrink-0 fill-warning text-warning"
          aria-hidden
        />
        <span dir="ltr">Night Tip</span>
        {title ? (
          <span className="font-normal text-muted-foreground">· {title}</span>
        ) : null}
      </p>
      <div className="text-foreground/90">{children}</div>
    </aside>
  );
}

/** A practice task. Pair with <Solution> right after it. */
export function Exercise({
  title,
  children,
}: {
  title?: string;
  children?: ReactNode;
}) {
  return (
    <aside
      className={cn(BOX, "border-issue/30 border-s-issue bg-issue/[0.07]")}
    >
      <p className="mb-1.5 flex items-center gap-2 font-bold">
        <Puzzle className="size-4 shrink-0 text-issue" aria-hidden />
        {title ? `تمرین: ${title}` : "تمرین"}
      </p>
      <div className="text-foreground/90">{children}</div>
    </aside>
  );
}

/** Answer hidden until the reader asks for it; works without JavaScript. */
export function Solution({
  title = "پاسخ",
  children,
}: {
  title?: string;
  children?: ReactNode;
}) {
  return (
    <details className="group -mt-3 mb-6">
      <summary className="inline-flex cursor-pointer list-none items-center gap-2 rounded-full border border-dashed border-success/60 px-4 py-1 text-sm font-bold text-success transition-colors hover:border-solid [&::-webkit-details-marker]:hidden">
        <CircleCheck className="size-4" aria-hidden />
        <span className="group-open:hidden">نمایش {title}</span>
        <span className="hidden group-open:inline">پنهان کردن {title}</span>
      </summary>
      <div className="mt-3 rounded-lg border-s-[3px] border-success bg-success/[0.06] px-4 py-3 text-[0.97rem] leading-[1.9] [&>*:first-child]:mt-0 [&>*:last-child]:mb-0">
        {children}
      </div>
    </details>
  );
}

/** The approved Code Night mark: lavender moon, white braces, gold star. */
export function CodeNightMark({ className }: { className?: string }) {
  return (
    <svg viewBox="104 14 132 150" aria-hidden className={className}>
      <path
        d="M189 36 A64 64 0 1 0 189 156 A55 55 0 0 1 189 36Z"
        fill="var(--cn-lavender)"
      />
      <path
        d="M168 72 C154 72 159 94 149 96 C159 98 154 120 168 120 M184 72 C198 72 193 94 203 96 C193 98 198 120 184 120"
        fill="none"
        stroke="currentColor"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <path
        d="M215 43 Q216 54 226 56 Q216 58 215 69 Q213 58 203 56 Q213 54 215 43Z"
        fill="var(--cn-gold)"
      />
      <circle cx="229" cy="89" r="2.5" fill="var(--cn-lavender)" />
      <circle cx="199" cy="25" r="2" fill="var(--cn-lavender)" opacity=".7" />
    </svg>
  );
}

/** Sign-off at the end of a note: the mark, the team, and an optional link. */
export function NightSignature({
  href,
  linkLabel,
  children,
}: {
  href?: string;
  linkLabel?: string;
  children?: ReactNode;
}) {
  return (
    <div className="not-prose mt-10 flex flex-wrap items-center gap-3 border-t pt-6">
      <div className="flex items-center gap-3 text-sm leading-7">
        <CodeNightMark className="h-12 w-auto shrink-0 text-foreground" />
        <div className="font-bold [&>p]:m-0">{children}</div>
      </div>
      {href ? (
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          dir="ltr"
          className="mr-auto inline-flex items-center gap-2 rounded-full bg-issue/10 px-3 py-1.5 font-sans text-sm font-semibold text-issue no-underline transition-colors hover:bg-issue/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-issue"
        >
          <SiTelegram size={16} aria-hidden="true" />
          {linkLabel ?? href}
        </a>
      ) : null}
    </div>
  );
}
