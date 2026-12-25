"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowUpLeft, Check, ChevronDown, Copy, Sparkles } from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { AI_CHATS, chatLink, type AiChat } from "@/lib/code-night/ai";

/** The pop-ups' frame: the site's font at reading size, round and soft. */
const POPUP =
  "gap-0 overflow-hidden rounded-3xl border border-border/60 p-0 font-sans text-sm shadow-[0_24px_64px_-24px_rgb(0_0_0/0.55)] ring-0 sm:max-w-md";

/** Seconds before "agree" runs by itself. */
const AGREE_AFTER = 15;

const FA_DIGITS = "۰۱۲۳۴۵۶۷۸۹";
const faNumber = (value: number) =>
  String(value).replace(/\d/g, (digit) => FA_DIGITS[Number(digit)]);

const writeClipboard = (text: string): Promise<void> =>
  navigator.clipboard?.writeText
    ? navigator.clipboard.writeText(text)
    : Promise.reject(new Error("no clipboard"));

const pasted = (chat: AiChat) =>
  `متن کپی شد؛ در ${chat.name} paste کن و ارسال رو بزن.`;

/**
 * "Learn this note with AI" (see lib/code-night/ai.ts).
 *
 * ChatGPT opens straight away with the tutor prompt and the whole note in its
 * box. Every other chat first shows a pop-up that says to paste; "agree"
 * copies the prompt and opens the chat, and runs by itself after
 * AGREE_AFTER seconds unless the student presses "disagree". "Copy" copies
 * the prompt for any other AI.
 */
export function LearnWithAi({
  prompt,
}: {
  /** Tutor instructions and the whole note. */
  prompt: string;
}) {
  const [notice, setNotice] = useState("");
  const [manual, setManual] = useState(false);
  const [pending, setPending] = useState<AiChat | null>(null);
  const [seconds, setSeconds] = useState(AGREE_AFTER);
  const [stuck, setStuck] = useState(false);
  const noticeTimer = useRef<number | undefined>(undefined);

  const announce = useCallback((message: string) => {
    window.clearTimeout(noticeTimer.current);
    setNotice(message);
    noticeTimer.current = window.setTimeout(() => setNotice(""), 8000);
  }, []);

  const copyOnly = () => {
    writeClipboard(prompt).then(
      () =>
        announce("متن یادداشت و دستورها کپی شد؛ در هر هوش مصنوعی paste کن."),
      () => setManual(true),
    );
  };

  const choose = (chat: AiChat) => {
    if (chat.prefill) {
      window.open(chatLink(chat, prompt), "_blank", "noopener,noreferrer");
      return;
    }
    setStuck(false);
    setSeconds(AGREE_AFTER);
    setPending(chat);
  };

  // A press of "agree": both start inside the click, so the browser lets the
  // page copy and open a tab.
  const agree = () => {
    const chat = pending;
    if (!chat) return;
    setPending(null);
    writeClipboard(prompt).then(
      () => announce(pasted(chat)),
      () => setManual(true),
    );
    window.open(chat.href, "_blank", "noopener,noreferrer");
  };

  // The countdown, then "agree" by itself. Without a click, browsers may
  // refuse to copy (Safari, Firefox) and usually refuse a new tab. If the copy
  // fails, the pop-up stays and asks for a press; if only the tab is refused,
  // the chat opens in this tab instead.
  useEffect(() => {
    if (!pending || stuck) return;
    if (seconds > 0) {
      const tick = window.setTimeout(() => setSeconds((s) => s - 1), 1000);
      return () => window.clearTimeout(tick);
    }
    const chat = pending;
    let cancelled = false;
    writeClipboard(prompt).then(
      () => {
        if (cancelled) return;
        setPending(null);
        announce(pasted(chat));
        const tab = window.open(chat.href, "_blank", "noopener,noreferrer");
        if (!tab) window.location.assign(chat.href);
      },
      () => {
        if (!cancelled) setStuck(true);
      },
    );
    return () => {
      cancelled = true;
    };
  }, [pending, seconds, stuck, prompt, announce]);

  return (
    <div data-iv="ignore" className="flex flex-wrap items-center gap-3">
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <button
              type="button"
              className="group rounded-full bg-[linear-gradient(120deg,var(--cn-lavender),var(--cn-gold))] p-px shadow-[0_6px_24px_-10px_var(--cn-lavender)] transition-[box-shadow,translate] duration-200 hover:-translate-y-px hover:shadow-[0_10px_32px_-10px_var(--cn-lavender)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-issue active:translate-y-0"
            >
              <span className="flex items-center gap-3 rounded-full bg-background py-1.5 ps-1.5 pe-4 transition-colors group-hover:bg-background/85">
                <span className="grid size-8 place-items-center rounded-full bg-[linear-gradient(135deg,var(--cn-lavender),var(--cn-gold))] text-background">
                  <Sparkles className="size-4" />
                </span>
                <span className="text-sm font-bold">
                  یادگیری این یادداشت با هوش مصنوعی
                </span>
                <ChevronDown className="size-4 text-muted-foreground transition-transform duration-200 group-aria-expanded:rotate-180" />
              </span>
            </button>
          }
        />
        <DropdownMenuContent
          align="start"
          sideOffset={8}
          className="w-auto min-w-72 rounded-2xl p-1.5 shadow-lg"
        >
          <DropdownMenuGroup>
            <DropdownMenuLabel className="px-2.5 pt-2 pb-2.5 leading-6">
              با کدوم هوش مصنوعی می‌خوای این یادداشت رو یاد بگیری؟
            </DropdownMenuLabel>
            {AI_CHATS.map((chat) => (
              <DropdownMenuItem
                key={chat.id}
                onClick={() => choose(chat)}
                className="rounded-xl px-2.5 py-2 text-sm"
              >
                <span
                  aria-hidden
                  className="grid size-7 place-items-center rounded-lg bg-issue/12 font-mono text-xs font-bold text-issue"
                >
                  {chat.name[0]}
                </span>
                <span dir="ltr" className="font-medium">
                  {chat.name}
                </span>
                {chat.prefill ? (
                  <span className="rounded-full bg-issue/12 px-2 py-0.5 text-[0.7rem] font-semibold text-issue">
                    پیشنهادی
                  </span>
                ) : null}
                <ArrowUpLeft className="ms-auto text-muted-foreground" />
              </DropdownMenuItem>
            ))}
          </DropdownMenuGroup>
          <DropdownMenuSeparator className="my-1.5" />
          <DropdownMenuItem
            onClick={copyOnly}
            className="rounded-xl px-2.5 py-2 text-sm"
          >
            <span
              aria-hidden
              className="grid size-7 place-items-center rounded-lg bg-muted text-muted-foreground"
            >
              <Copy className="size-3.5" />
            </span>
            کپی متن برای هوش مصنوعی دیگر
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <p
        aria-live="polite"
        className="flex items-center gap-1.5 text-sm text-muted-foreground"
      >
        {notice ? (
          <>
            <Check className="size-4 text-issue" />
            {notice}
          </>
        ) : null}
      </p>

      <Dialog
        open={pending !== null}
        onOpenChange={(open) => {
          if (!open) setPending(null);
        }}
      >
        <DialogContent showCloseButton={false} className={POPUP}>
          <div className="flex items-center gap-3 bg-[linear-gradient(135deg,color-mix(in_oklab,var(--cn-lavender)_22%,transparent),color-mix(in_oklab,var(--cn-gold)_12%,transparent))] px-6 pt-6 pb-5">
            <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-[linear-gradient(135deg,var(--cn-lavender),var(--cn-gold))] text-background shadow-[0_6px_18px_-8px_var(--cn-lavender)]">
              <Sparkles className="size-5" />
            </span>
            <DialogTitle className="text-lg font-black leading-8">
              ادامه در <span dir="ltr">{pending?.name}</span>
            </DialogTitle>
          </div>
          <div className="grid gap-5 px-6 pt-1 pb-6">
            <DialogDescription className="text-[0.95rem] leading-8 text-foreground/80">
              شما به صفحه هوش مصنوعی هدایت خواهید شد. پس از باز شدن وبسایت متن
              کپی شده را در چت paste کنید و بر روی ارسال کلیک کنید. پس از این
              مرحله هوش مصنوعی آماده گفت و گوست.
            </DialogDescription>
            {stuck ? (
              <p
                role="alert"
                className="rounded-2xl bg-destructive/10 px-4 py-3 text-sm leading-7 text-destructive"
              >
                مرورگر اجازهٔ کپی خودکار نداد؛ برای ادامه روی «موافقم» بزنید.
              </p>
            ) : null}
            <div className="flex gap-3">
              <button
                type="button"
                onClick={agree}
                className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-full bg-[linear-gradient(120deg,var(--cn-lavender),var(--cn-gold))] text-base font-bold text-background shadow-[0_8px_24px_-10px_var(--cn-lavender)] transition-[filter,translate] hover:-translate-y-px hover:brightness-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-issue active:translate-y-0"
              >
                موافقم
                {stuck ? null : (
                  <span className="grid min-w-7 place-items-center rounded-full bg-background/25 px-1.5 text-sm tabular-nums">
                    {faNumber(seconds)}
                  </span>
                )}
              </button>
              <button
                type="button"
                onClick={() => setPending(null)}
                className="h-12 flex-1 rounded-full border border-border bg-background/60 text-base font-semibold text-foreground/80 transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-issue"
              >
                مخالفم
              </button>
            </div>
          </div>
          {stuck ? null : (
            <div aria-hidden className="h-1 bg-muted">
              <div
                className="h-full bg-[linear-gradient(90deg,var(--cn-lavender),var(--cn-gold))] transition-[width] duration-1000 ease-linear"
                style={{ width: `${(seconds / AGREE_AFTER) * 100}%` }}
              />
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={manual} onOpenChange={setManual}>
        <DialogContent className={`${POPUP} sm:max-w-2xl`}>
          <div className="grid gap-4 p-6">
            <DialogTitle className="text-lg font-black leading-8">
              متن را خودت کپی کن
            </DialogTitle>
            <DialogDescription className="text-[0.95rem] leading-8 text-foreground/80">
              مرورگر اجازهٔ کپی خودکار نداد. همهٔ متن زیر را انتخاب و کپی کن و
              در گفت‌وگو با هوش مصنوعی paste کن.
            </DialogDescription>
            <textarea
              readOnly
              value={prompt}
              onFocus={(event) => event.currentTarget.select()}
              className="h-64 w-full resize-none rounded-2xl border bg-muted/40 p-4 text-sm leading-7"
            />
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
