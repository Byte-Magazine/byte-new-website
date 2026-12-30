"use client";

import { useEffect, useState } from "react";
import { ArrowUpLeft, ChevronDown, Copy, Sparkles } from "lucide-react";
import { toast } from "sonner";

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
import { AI_LOGOS } from "@/components/code-night/ai-logos";
import {
  AI_CHATS,
  chatLink,
  type AiChat,
  type AiPrompts,
} from "@/lib/code-night/ai";

/** The pop-ups' frame: the site's font at reading size, round and soft. */
const POPUP =
  "gap-0 overflow-hidden rounded-3xl border border-border/60 p-0 font-sans text-sm shadow-[0_24px_64px_-24px_rgb(0_0_0/0.55)] ring-0 sm:max-w-md [&_[data-slot=dialog-close]]:cursor-pointer";

/**
 * A menu row. The shared menu item turns everything inside it the accent's
 * text colour on hover, which washed out the badges and the copy icon; here a
 * row tints to the series colour instead, badges and icons included.
 */
const MENU_ITEM =
  "cursor-pointer rounded-xl px-2.5 py-2 text-sm focus:bg-issue/10 focus:text-foreground not-data-[variant=destructive]:focus:**:text-issue";

/** A chat's logo in a small rounded tile, tinted with its row on hover. */
function ChatLogo({ id }: { id: string }) {
  const Logo = AI_LOGOS[id];
  return (
    <span
      aria-hidden
      className="grid size-7 shrink-0 place-items-center rounded-lg bg-muted text-foreground group-focus/dropdown-menu-item:bg-issue/15"
    >
      {Logo ? <Logo className="size-4" /> : null}
    </span>
  );
}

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
 * Every chat gets the tutor prompt with a link to the note's plain text.
 * ChatGPT and Grok open straight away with it in their box. The others first
 * show a pop-up that says to paste; "agree" copies the prompt and opens the
 * chat, and runs by itself after AGREE_AFTER seconds unless the student
 * presses "disagree". "Copy" copies the prompt with the whole note, for an AI
 * that can't open links.
 */
export function LearnWithAi({ prompts }: { prompts: AiPrompts }) {
  // The text the copy-it-yourself box shows when the browser refuses a copy.
  const [manual, setManual] = useState<string | null>(null);
  const [pending, setPending] = useState<AiChat | null>(null);
  const [seconds, setSeconds] = useState(AGREE_AFTER);
  const [stuck, setStuck] = useState(false);

  const copyOnly = () => {
    writeClipboard(prompts.full).then(
      () =>
        toast.success(
          "متن یادداشت و دستورها کپی شد؛ در هر هوش مصنوعی paste کن.",
        ),
      () => setManual(prompts.full),
    );
  };

  const choose = (chat: AiChat) => {
    if (chat.prefill) {
      window.open(
        chatLink(chat, prompts.link),
        "_blank",
        "noopener,noreferrer",
      );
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
    writeClipboard(prompts.link).then(
      () => toast.success(pasted(chat)),
      () => setManual(prompts.link),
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
    writeClipboard(prompts.link).then(
      () => {
        if (cancelled) return;
        setPending(null);
        toast.success(pasted(chat));
        const tab = window.open(chat.href, "_blank", "noopener,noreferrer");
        if (!tab) window.location.assign(chat.href);
      },
      () => {
        if (cancelled) return;
        setStuck(true);
        toast.warning(
          "مرورگر اجازهٔ کپی خودکار نداد؛ برای ادامه روی «موافقم» بزنید.",
        );
      },
    );
    return () => {
      cancelled = true;
    };
  }, [pending, seconds, stuck, prompts.link]);

  return (
    <div data-iv="ignore" className="flex flex-wrap items-center gap-3">
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <button
              type="button"
              className="group cursor-pointer rounded-full bg-[linear-gradient(120deg,var(--cn-lavender),var(--cn-gold))] p-px shadow-[0_0_22px_-6px_var(--cn-lavender)] transition-[box-shadow,translate] duration-200 hover:-translate-y-px hover:shadow-[0_0_30px_-4px_var(--cn-lavender)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-issue active:translate-y-0"
            >
              <span className="flex items-center gap-3 rounded-full bg-background py-1.5 ps-1.5 pe-4 transition-colors group-hover:bg-background/85">
                <span className="grid size-8 place-items-center rounded-full bg-[linear-gradient(135deg,var(--cn-lavender),var(--cn-gold))] text-background">
                  <Sparkles className="size-4" />
                </span>
                <span className="text-sm font-bold">یادگیری با AI</span>
                <ChevronDown className="size-4 text-muted-foreground transition-transform duration-200 group-aria-expanded:rotate-180" />
              </span>
            </button>
          }
        />
        <DropdownMenuContent
          align="start"
          sideOffset={8}
          className="w-auto min-w-72 rounded-2xl p-1.5 shadow-lg [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          <DropdownMenuGroup>
            <DropdownMenuLabel className="px-2.5 pt-2 pb-2.5 leading-6">
              با کدوم هوش مصنوعی می‌خوای این یادداشت رو یاد بگیری؟
            </DropdownMenuLabel>
            {AI_CHATS.map((chat) => (
              <DropdownMenuItem
                key={chat.id}
                onClick={() => choose(chat)}
                className={MENU_ITEM}
              >
                <ChatLogo id={chat.id} />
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
          <DropdownMenuItem onClick={copyOnly} className={MENU_ITEM}>
            <span
              aria-hidden
              className="grid size-7 place-items-center rounded-lg bg-muted text-muted-foreground group-focus/dropdown-menu-item:bg-issue/15"
            >
              <Copy className="size-3.5" />
            </span>
            کپی متن برای هوش مصنوعی دیگر
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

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
            <div className="flex gap-3">
              <button
                type="button"
                onClick={agree}
                className="inline-flex h-12 flex-1 cursor-pointer items-center justify-center gap-2 rounded-full bg-[linear-gradient(120deg,var(--cn-lavender),var(--cn-gold))] text-base font-bold text-background shadow-[0_8px_24px_-10px_var(--cn-lavender)] transition-[filter,translate] hover:-translate-y-px hover:brightness-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-issue active:translate-y-0"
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
                className="h-12 flex-1 cursor-pointer rounded-full border border-border bg-background/60 text-base font-semibold text-foreground/80 transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-issue"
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

      <Dialog
        open={manual !== null}
        onOpenChange={(open) => {
          if (!open) setManual(null);
        }}
      >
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
              value={manual ?? ""}
              onFocus={(event) => event.currentTarget.select()}
              className="h-64 w-full resize-none rounded-2xl border bg-muted/40 p-4 text-sm leading-7"
            />
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
