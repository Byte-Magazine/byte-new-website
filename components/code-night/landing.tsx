import Link from "next/link";
import { ArrowLeft, Clock, Sparkles } from "lucide-react";

import { BOX_KINDS } from "@/components/code-night/boxes";
import { CodeNightMark } from "@/components/code-night/mark";
import {
  nightNumber,
  PartLabel,
  type NoteCardData,
} from "@/components/code-night/note-card";
import { CodeNightTimeline } from "@/components/code-night/timeline";
import { Magnetic } from "@/components/motion/magnetic";
import { Reveal } from "@/components/motion/reveal";
import { TiltCard } from "@/components/motion/tilt-card";
import { Button } from "@/components/ui/button";
import type { CodeNight, CodeNightNote } from "@/lib/content";
import { toPersianDigits } from "@/lib/persian";
import { cn } from "@/lib/utils";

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

function toCard(note: CodeNightNote): NoteCardData {
  return {
    url: note.url,
    title: note.title,
    description: note.description,
    number: note.number,
    section: note.section,
    readingTime: note.readingTime,
  };
}

/** The newest note, larger and lit up, so a returning reader sees it first. */
function LatestNote({ note }: { note: CodeNightNote }) {
  return (
    // The link keeps a fixed hit area and only the inner card lifts, so a
    // cursor resting on the card's edge doesn't lose hover and make it shake.
    <Link href={note.url} className="group block rounded-3xl">
      <span className="relative flex flex-col gap-5 overflow-hidden rounded-3xl border border-issue/40 bg-card p-6 transition-[border-color,transform] duration-200 group-hover:-translate-y-0.5 group-hover:border-issue sm:flex-row sm:items-center md:p-8">
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_90%_at_100%_0%,color-mix(in_oklab,var(--cn-lavender)_18%,transparent),transparent)]"
        />
        <span
          dir="ltr"
          className="relative grid size-20 shrink-0 place-items-center rounded-3xl bg-issue/15 font-mono text-3xl font-bold text-issue"
        >
          {nightNumber(note.number)}
        </span>
        <span className="relative min-w-0 flex-1">
          <span className="flex flex-wrap items-center gap-2 text-xs">
            <span className="inline-flex items-center gap-1 rounded-full bg-warning/15 px-2.5 py-0.5 font-bold text-warning">
              <Sparkles className="size-3" aria-hidden />
              تازه‌ترین یادداشت
            </span>
            <PartLabel section={note.section} />
            <span className="inline-flex items-center gap-1 rounded-full bg-secondary px-2.5 py-0.5 text-secondary-foreground">
              <Clock className="size-3" aria-hidden />
              {toPersianDigits(note.readingTime)} دقیقه
            </span>
          </span>
          <span className="mt-3 block text-2xl font-black leading-10 md:text-3xl md:leading-[3rem]">
            {note.title}
          </span>
          {note.description ? (
            <span className="mt-2 block leading-8 text-muted-foreground">
              {note.description}
            </span>
          ) : null}
        </span>
        <span className="relative inline-flex shrink-0 items-center gap-1.5 self-start text-sm font-bold text-issue sm:self-center">
          خواندن
          <ArrowLeft className="size-4 transition-transform group-hover:-translate-x-1" />
        </span>
      </span>
    </Link>
  );
}

/**
 * Code Night landing page: the series' mark and slogan, the newest note, then
 * a newest-first timeline of every note with a filter per part. Notes come out
 * in any order, so parts can interleave. Built only from the site's own pieces
 * (Button, Reveal, Magnetic, TiltCard) and tokens, so it reads as part of Byte
 * while wearing the Code Night palette.
 */
export function CodeNightLanding({ codeNight }: { codeNight: CodeNight }) {
  // Notes arrive sorted by `order`: the first is the intro, the last is the
  // newest release.
  const first = codeNight.notes[0];
  const latest = codeNight.notes.at(-1);
  const timeline = codeNight.notes.map(toCard).reverse();
  const parts = codeNight.sections.map((section) => ({
    title: section.title,
    description: section.description,
  }));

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
              <h1 className="text-4xl font-black leading-[1.35] md:text-6xl">
                یادداشت‌های شبانه
                <span className="block text-[var(--cn-lavender)]">
                  از دنیای کامپیوتر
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
                  codenight; a byte a night.
                </p>
              </div>
            </TiltCard>
          </Reveal>
        </div>
      </section>

      {/* ---------- newest note ---------- */}
      {latest ? (
        <section className="mx-auto max-w-6xl px-4 pt-16">
          <Reveal>
            <LatestNote note={latest} />
          </Reveal>
        </section>
      ) : null}

      {/* ---------- timeline ---------- */}
      <section id="notes" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-16">
        <h2 className="text-2xl font-black">یادداشت‌ها</h2>
        <p className="mt-2 text-muted-foreground">
          همهٔ یادداشت‌ها، از تازه‌ترین تا مقدمه.
        </p>
        <div className="mt-8">
          <CodeNightTimeline notes={timeline} parts={parts} />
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
            {Object.values(BOX_KINDS).map((kind) => (
              <li
                key={kind.label}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-1.5 text-sm font-bold",
                  kind.chip,
                )}
              >
                <kind.icon className={cn("size-4", kind.color)} aria-hidden />
                <span dir={"latin" in kind ? "ltr" : undefined}>
                  {kind.label}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
