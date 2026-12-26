"use client";

import { Children, useRef, useState, type ReactNode } from "react";
import { ChevronLeft, ChevronRight, Copy } from "lucide-react";
import { toast } from "sonner";

const button =
  "inline-flex min-h-10 cursor-pointer items-center justify-center gap-2 rounded-xl border border-issue/30 bg-issue/10 px-3 text-sm font-bold hover:bg-issue/15 focus-visible:outline-2 focus-visible:outline-issue";

export function ImageAlbum({ children }: { children: ReactNode }) {
  const slides = Children.toArray(children).filter(
    (child) => typeof child !== "string" || child.trim(),
  );
  const track = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);

  function move(step: number) {
    const next = (index + step + slides.length) % slides.length;
    const el = track.current;
    if (el) el.scrollTo({ left: -next * el.clientWidth });
  }

  return (
    <section aria-label="آلبوم تصاویر" dir="rtl" className="my-6 rounded-2xl border bg-muted/30 p-3">
      <div
        ref={track}
        className="flex snap-x snap-mandatory overflow-x-auto motion-safe:scroll-smooth [scrollbar-width:none]"
        onScroll={({ currentTarget: el }) =>
          setIndex(Math.round(Math.abs(el.scrollLeft) / el.clientWidth))
        }
      >
        {slides.map((slide, i) => (
          <div key={i} className="grid w-full shrink-0 snap-start items-center [&_figure]:my-0 [&_img]:max-h-[55vh] [&_img]:object-contain">
            {slide}
          </div>
        ))}
      </div>
      <div className="mt-3 flex items-center justify-between">
        <button type="button" className={button} aria-label="تصویر قبلی" onClick={() => move(-1)}>
          <ChevronRight className="size-5" />
        </button>
        <span aria-live="polite" className="text-sm font-bold">
          تصویر {(index + 1).toLocaleString("fa-IR")} از {slides.length.toLocaleString("fa-IR")}
        </span>
        <button type="button" className={button} aria-label="تصویر بعدی" onClick={() => move(1)}>
          <ChevronLeft className="size-5" />
        </button>
      </div>
    </section>
  );
}

export function CopyPrompt({ children }: { children: ReactNode }) {
  const body = useRef<HTMLDivElement>(null);

  async function copy() {
    if (!body.current) return;
    const text = Array.from(body.current.children, (node) =>
      node.tagName === "UL"
        ? Array.from(node.children, (item) => "- " + item.textContent).join("\n")
        : node.textContent,
    ).join("\n\n");
    try {
      await navigator.clipboard.writeText(text);
      toast.success("پرامپت کپی شد.");
    } catch {
      window.getSelection()?.selectAllChildren(body.current);
      toast.error("متن انتخاب شد. لطفاً دستی کپی کنید.");
    }
  }

  return (
    <div className="my-6 rounded-2xl border border-issue/30 bg-issue/[0.05] p-5">
      <div ref={body} className="[&>*:first-child]:mt-0 [&>*:last-child]:mb-0">{children}</div>
      <div className="mt-4 flex justify-end border-t pt-3">
        <button type="button" className={button} onClick={copy}>
          <Copy className="size-4" /> کپی پرامپت
        </button>
      </div>
    </div>
  );
}
