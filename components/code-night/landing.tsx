import Link from "next/link";
import {
  ArrowLeft,
  Bug,
  Clock,
  Info,
  Microscope,
  Puzzle,
  Star,
  StickyNote,
} from "lucide-react";

import { CodeNightMark } from "@/components/code-night/blocks";
import { Magnetic } from "@/components/motion/magnetic";
import { Reveal } from "@/components/motion/reveal";
import { TiltCard } from "@/components/motion/tilt-card";
import { Button } from "@/components/ui/button";
import { groupBySection } from "@/lib/code-night/sections";
import type { CodeNight, CodeNightNote } from "@/lib/code-night/schema";
import { toPersianDigits } from "@/lib/persian";

const ORDINALS = ["اول", "دوم", "سوم", "چهارم", "پنجم", "ششم", "هفتم", "هشتم"];

function Wordmark({ className }: { className?: string }) {
  return (
    <span dir="ltr" className={className}>
      <span className="font-mono font-bold tracking-tight">
        code<span className="text-[var(--cn-lavender)]">night</span>
        <span className="text-[var(--cn-gold)]">;</span>
      </span>
    </span>
  );
}

/** Box kinds as they appear in notes, for the reading guide. */
const GUIDE = [
  {
    icon: Info,
    label: "مفهوم",
    className: "text-info border-info/30 bg-info/[0.08]",
  },
  {
    icon: Star,
    label: "Night Tip",
    className: "text-warning border-warning/30 bg-warning/[0.08]",
    latin: true,
  },
  {
    icon: Bug,
    label: "اشتباه رایج",
    className: "text-destructive border-destructive/30 bg-destructive/[0.08]",
  },
  {
    icon: Microscope,
    label: "عمیق‌تر",
    className: "text-muted-foreground border-border bg-muted/60",
  },
  {
    icon: Puzzle,
    label: "تمرین",
    className: "text-issue border-issue/30 bg-issue/[0.08]",
  },
  {
    icon: StickyNote,
    label: "جمع‌بندی",
    className: "text-muted-foreground border-border bg-muted/60",
  },
];

function NoteCard({ note, number }: { note: CodeNightNote; number: number }) {
  return (
    <Link
      href={note.url}
      className="group flex h-full gap-4 rounded-2xl border bg-card p-5 transition-[border-color,transform] duration-200 hover:-translate-y-0.5 hover:border-issue"
    >
      <span
        dir="ltr"
        className="grid size-14 shrink-0 place-items-center rounded-2xl bg-issue/15 font-mono text-lg font-bold text-issue"
      >
        {String(number).padStart(2, "0")}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-lg font-black leading-8">{note.title}</span>
        {note.description ? (
          <span className="mt-1 block text-sm leading-7 text-muted-foreground">
            {note.description}
          </span>
        ) : null}
        <span className="mt-3 flex flex-wrap gap-2 text-xs">
          <span className="inline-flex items-center gap-1 rounded-full bg-secondary px-2.5 py-0.5 text-secondary-foreground">
            <Clock className="size-3" aria-hidden />
            {toPersianDigits(note.readingTime)} دقیقه
          </span>
        </span>
      </span>
      <ArrowLeft className="mt-1 size-4 shrink-0 text-muted-foreground transition-transform group-hover:-translate-x-1 group-hover:text-issue" />
    </Link>
  );
}

/**
 * Code Night landing page: the series' mark and slogan, then the notes
 * grouped by part. Built only from the site's own pieces (Button, Reveal,
 * Magnetic, TiltCard) and tokens, so it reads as part of Byte while wearing
 * the Code Night palette.
 */
export function CodeNightLanding({ codeNight }: { codeNight: CodeNight }) {
  const groups = groupBySection(codeNight.notes);
  const blurbs = new Map(codeNight.sections.map((s) => [s.title, s.description]));
  const first = codeNight.notes[0];
  // The intro is note 00 and is not counted among the notes.
  const noteCount =
    codeNight.notes.length -
    (codeNight.notes.some((note) => note.slug === "intro") ? 1 : 0);
  // Part numbers count named sections only, so an intro note can sit
  // above "بخش اول" without shifting it.
  const partNumber = (index: number) =>
    groups.slice(0, index + 1).filter((g) => g.section).length;

  return (
    <>
      {/* ---------- hero ---------- */}
      <section className="relative overflow-hidden border-b">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-80 [background:radial-gradient(1.5px_1.5px_at_12%_22%,var(--cn-lavender)_99%,transparent),radial-gradient(1.2px_1.2px_at_28%_78%,var(--cn-lavender)_99%,transparent),radial-gradient(2px_2px_at_46%_14%,var(--cn-gold)_99%,transparent),radial-gradient(1.2px_1.2px_at_64%_86%,var(--cn-lavender)_99%,transparent),radial-gradient(1.6px_1.6px_at_88%_30%,var(--cn-gold)_99%,transparent),radial-gradient(1.2px_1.2px_at_94%_70%,var(--cn-lavender)_99%,transparent)]"
        />
        <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 pt-14 pb-16 md:pt-20 md:pb-20 lg:grid-cols-[1.15fr_0.85fr]">
          <div>
            <Reveal>
              <span className="inline-flex items-center gap-2 rounded-full border bg-card px-4 py-1 text-sm font-bold text-secondary-foreground">
                <Wordmark />
                <span className="opacity-40">·</span>
                <span className="font-normal text-muted-foreground">
                  {toPersianDigits(noteCount)} یادداشت
                </span>
              </span>
            </Reveal>

            <Reveal delay={120}>
              <h1 className="mt-5 text-4xl font-black leading-[1.35] md:text-6xl">
                یادداشت‌های شبانه
                <span className="block text-[var(--cn-lavender)]">
                  از دنیای علوم کامپیوتر
                </span>
              </h1>
            </Reveal>

            <Reveal delay={220}>
              <p className="mt-6 max-w-xl text-lg leading-9 text-muted-foreground">
                {codeNight.description}
              </p>
            </Reveal>

            {first ? (
              <Reveal delay={380}>
                <div className="mt-9 flex flex-wrap items-center gap-3">
                  <Magnetic>
                    <Button
                      size="lg"
                      className="h-11 rounded-xl px-5 text-sm font-bold"
                      render={
                        <Link href={first.url}>
                          شروع از مقدمه
                          <ArrowLeft className="size-4" />
                        </Link>
                      }
                    />
                  </Magnetic>
                  <Button
                    size="lg"
                    variant="outline"
                    className="h-11 rounded-xl px-5 text-sm"
                    render={<a href="#notes">فهرست یادداشت‌ها</a>}
                  />
                </div>
              </Reveal>
            ) : null}
          </div>

          <Reveal delay={200} className="order-first lg:order-none">
            <TiltCard strength={6} className="mx-auto w-fit">
              <div className="grid justify-items-center gap-4 rounded-3xl border bg-card/60 px-10 py-9 backdrop-blur-sm">
                <CodeNightMark className="h-36 w-auto text-foreground md:h-48" />
                <Wordmark className="text-4xl md:text-5xl" />
                <p
                  dir="ltr"
                  className="font-mono text-sm tracking-wide text-muted-foreground"
                >
                  A little CS before you sleep.
                </p>
              </div>
            </TiltCard>
          </Reveal>
        </div>
      </section>

      {/* ---------- notes by part ---------- */}
      <section
        id="notes"
        className="mx-auto max-w-6xl scroll-mt-20 px-4 py-16"
      >
        <h2 className="text-2xl font-black">یادداشت‌ها</h2>
        <div className="mt-10 space-y-14">
          {groups.map((group, index) => (
            <Reveal as="section" key={group.start}>
              {group.section ? (
                <header className="mb-6">
                  <p className="flex items-center gap-1.5 text-sm font-bold text-warning">
                    <Star className="size-3.5 fill-warning" aria-hidden />
                    بخش{" "}
                    {ORDINALS[partNumber(index) - 1] ??
                      toPersianDigits(partNumber(index))}
                  </p>
                  <h3 className="mt-1 text-xl font-black">{group.section}</h3>
                  {blurbs.get(group.section) ? (
                    <p className="mt-1 text-muted-foreground">
                      {blurbs.get(group.section)}
                    </p>
                  ) : null}
                </header>
              ) : null}
              <ol className="grid gap-4 md:grid-cols-2">
                {group.items.map((note, i) => (
                  <li key={note.url}>
                    <NoteCard note={note} number={group.start + i} />
                  </li>
                ))}
              </ol>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ---------- reading guide ---------- */}
      <section className="mx-auto max-w-6xl px-4 pb-16">
        <div className="rounded-2xl border bg-card p-6 md:p-8">
          <h2 className="text-xl font-black">راهنمای کادرها</h2>
          <p className="mt-2 text-muted-foreground">
            رنگ و آیکون هر کادر نوع آن را نشان می‌دهد. پاسخ تمرین‌ها پنهان است و
            با یک کلیک باز می‌شود.
          </p>
          <ul className="mt-5 flex flex-wrap gap-2">
            {GUIDE.map(({ icon: Icon, label, className, latin }) => (
              <li
                key={label}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-1.5 text-sm font-bold ${className}`}
              >
                <Icon className="size-4" aria-hidden />
                <span dir={latin ? "ltr" : undefined}>{label}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <footer className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 border-t px-4 py-8 text-sm text-muted-foreground">
        <span dir="ltr" className="flex items-center gap-3">
          <Wordmark />
          <span className="font-mono text-xs">
            Small lessons. Quiet nights. Better code.
          </span>
        </span>
      </footer>
    </>
  );
}
