import Link from "next/link";
import { ArrowLeft, Clock, Star } from "lucide-react";

import { BOX_KINDS } from "@/components/code-night/boxes";
import { CodeNightMark } from "@/components/code-night/mark";
import { Magnetic } from "@/components/motion/magnetic";
import { Reveal } from "@/components/motion/reveal";
import { TiltCard } from "@/components/motion/tilt-card";
import { Button } from "@/components/ui/button";
import type { CodeNight, CodeNightNote } from "@/lib/content";
import { groupBySection } from "@/lib/group-by-section";
import { toPersianDigits } from "@/lib/persian";
import { cn } from "@/lib/utils";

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

function NoteCard({ note }: { note: CodeNightNote }) {
  return (
    <Link
      href={note.url}
      className="group flex h-full gap-4 rounded-2xl border bg-card p-5 transition-[border-color,transform] duration-200 hover:-translate-y-0.5 hover:border-issue"
    >
      <span
        dir="ltr"
        className="grid size-14 shrink-0 place-items-center rounded-2xl bg-issue/15 font-mono text-lg font-bold text-issue"
      >
        {String(note.number).padStart(2, "0")}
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
  const first = codeNight.notes[0];
  // The build checks that notes follow the listed parts in order, so a
  // part's position in that list is its number.
  const partIndex = (title: string) =>
    codeNight.sections.findIndex((section) => section.title === title);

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
      <section id="notes" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-16">
        <h2 className="text-2xl font-black">یادداشت‌ها</h2>
        <div className="mt-10 space-y-14">
          {groups.map((group) => {
            const index = partIndex(group.section);
            const part = codeNight.sections[index];
            return (
              <Reveal as="section" key={group.start}>
                {part ? (
                  <header className="mb-6">
                    <p className="flex items-center gap-1.5 text-sm font-bold text-warning">
                      <Star className="size-3.5 fill-warning" aria-hidden />
                      بخش {ORDINALS[index] ?? toPersianDigits(index + 1)}
                    </p>
                    <h3 className="mt-1 text-xl font-black">{part.title}</h3>
                    {part.description ? (
                      <p className="mt-1 text-muted-foreground">
                        {part.description}
                      </p>
                    ) : null}
                  </header>
                ) : null}
                <ol className="grid gap-4 md:grid-cols-2">
                  {group.items.map((note) => (
                    <li key={note.url}>
                      <NoteCard note={note} />
                    </li>
                  ))}
                </ol>
              </Reveal>
            );
          })}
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
