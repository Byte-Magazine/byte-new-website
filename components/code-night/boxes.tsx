import type { ComponentType, ReactNode, SVGProps } from "react";
import { SiTelegram } from "@icons-pack/react-simple-icons";
import {
  Bug,
  CircleCheck,
  Info,
  Microscope,
  Puzzle,
  Star,
  StickyNote,
} from "lucide-react";

import { CodeNightMark } from "@/components/code-night/mark";
import { CopyPrompt, ImageAlbum } from "@/components/code-night/note-tools";
import { CALLOUT_BASE } from "@/components/content/callout";
import { cn } from "@/lib/utils";

/*
 * Code Night's boxes. They share <Callout>'s shape and are built from the
 * design tokens, so they take the series' palette on its pages. One registry
 * drives both the MDX components and the landing page's reading guide, so the
 * guide can only list boxes a writer can actually use.
 */

type Icon = ComponentType<SVGProps<SVGSVGElement>>;

interface BoxKind {
  label: string;
  icon: Icon;
  /** Icon colour. */
  color: string;
  /** Box surface and inline-start rule. */
  box: string;
  /** The landing guide's chip for this kind. */
  chip: string;
  /** The label is Latin and is isolated as LTR. */
  latin?: boolean;
}

export const BOX_KINDS = {
  concept: {
    label: "مفهوم",
    icon: Info,
    color: "text-info",
    box: "border-info/25 border-s-info bg-info/[0.07]",
    chip: "border-info/30 bg-info/[0.08] text-info",
  },
  tip: {
    label: "Night Tip",
    icon: Star,
    color: "fill-warning text-warning",
    box: "border-warning/30 border-s-warning bg-warning/[0.08]",
    chip: "border-warning/30 bg-warning/[0.08] text-warning",
    latin: true,
  },
  mistake: {
    label: "اشتباه رایج",
    icon: Bug,
    color: "text-destructive",
    box: "border-destructive/25 border-s-destructive bg-destructive/[0.07]",
    chip: "border-destructive/30 bg-destructive/[0.08] text-destructive",
  },
  deeper: {
    label: "عمیق‌تر",
    icon: Microscope,
    color: "text-muted-foreground",
    box: "border-border border-s-muted-foreground bg-muted/50",
    chip: "border-border bg-muted/60 text-muted-foreground",
  },
  exercise: {
    label: "تمرین",
    icon: Puzzle,
    color: "text-issue",
    box: "border-issue/30 border-s-issue bg-issue/[0.07]",
    chip: "border-issue/30 bg-issue/[0.08] text-issue",
  },
  summary: {
    label: "جمع‌بندی",
    icon: StickyNote,
    color: "text-muted-foreground",
    box: "border-border border-s-muted-foreground bg-muted/50",
    chip: "border-border bg-muted/60 text-muted-foreground",
  },
} satisfies Record<string, BoxKind>;

export type BoxKindName = keyof typeof BOX_KINDS;

interface BoxProps {
  /** Optional subject, shown after the box's label. */
  title?: string;
  children?: ReactNode;
}

function NoteBox({ kind, title, children }: BoxProps & { kind: BoxKindName }) {
  const { label, icon: Icon, color, box, latin }: BoxKind = BOX_KINDS[kind];

  return (
    <aside className={cn(CALLOUT_BASE, box)}>
      <p
        dir={latin ? "ltr" : undefined}
        className="mb-1.5 flex items-center gap-2 font-bold"
      >
        <Icon className={cn("size-4 shrink-0", color)} aria-hidden />
        <span>{label}</span>
        {title ? (
          <span className="flex items-center gap-2 font-normal text-muted-foreground">
            <span aria-hidden>·</span>
            <span dir="auto">{title}</span>
          </span>
        ) : null}
      </p>
      <div className="text-foreground/90">{children}</div>
    </aside>
  );
}

const box = (kind: BoxKindName) => {
  function Box(props: BoxProps) {
    return <NoteBox kind={kind} {...props} />;
  }
  Box.displayName = `CodeNight(${kind})`;
  return Box;
};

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
          className="ms-auto inline-flex items-center gap-2 rounded-full bg-issue/10 px-3 py-1.5 font-sans text-sm font-semibold text-issue no-underline transition-colors hover:bg-issue/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-issue"
        >
          <SiTelegram size={16} aria-hidden="true" />
          {linkLabel ?? href}
        </a>
      ) : null}
    </div>
  );
}

/**
 * The vocabulary Code Night notes add to the shared MDX components. Passed to
 * <MdxContent> on Code Night pages only.
 */
export const codeNightMdxComponents = {
  CopyPrompt,
  ImageAlbum,
  Concept: box("concept"),
  NightTip: box("tip"),
  CommonMistake: box("mistake"),
  DeepDive: box("deeper"),
  Exercise: box("exercise"),
  Summary: box("summary"),
  Solution,
  NightSignature,
};
