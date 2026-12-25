"use client";

import { useRef, useState } from "react";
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
import {
  AI_CHATS,
  chatLink,
  type AiChat,
  type AiPrompts,
} from "@/lib/code-night/ai";

/**
 * "Learn this note with AI": copies the tutor prompt and the whole note (see
 * lib/code-night/ai.ts) and opens the student's chosen AI chat, already
 * filled where the chat allows it (ChatGPT, Grok, Perplexity), or just
 * copies it for any other AI.
 */
export function LearnWithAi({ prompts }: { prompts: AiPrompts }) {
  const [notice, setNotice] = useState("");
  const [manual, setManual] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  const announce = (message: string) => {
    window.clearTimeout(timer.current);
    setNotice(message);
    timer.current = window.setTimeout(() => setNotice(""), 8000);
  };

  // Started inside the click so the browser still counts it as the user's
  // action; a refusal falls back to a box the student can copy from.
  const copy = (text: string, done: string) => {
    if (!navigator.clipboard?.writeText) {
      setManual(true);
      return;
    }
    navigator.clipboard.writeText(text).then(
      () => announce(done),
      () => setManual(true),
    );
  };

  const open = (chat: AiChat) => {
    const { href, filled } = chatLink(chat, prompts);
    // Copy whatever the chat doesn't already have: the note after a chat
    // that took only the instructions, otherwise the whole prompt (the
    // backup for a chat that fills its own box, in case it opens empty).
    if (filled === "intro") {
      copy(
        prompts.note,
        `دستورها در ${chat.name} آماده‌ست؛ بفرست، بعد متن یادداشت رو که کپی شده paste کن (Ctrl+V).`,
      );
    } else {
      copy(
        prompts.full,
        filled === "full"
          ? `متن در ${chat.name} آماده‌ست؛ فقط بفرست. اگه خالی بود، paste کن (Ctrl+V).`
          : `متن یادداشت و دستورها کپی شد؛ در ${chat.name} paste کن (Ctrl+V) و بفرست.`,
      );
    }
    window.open(href, "_blank", "noopener,noreferrer");
  };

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
              ChatGPT با متن آماده باز می‌شه؛ بقیه رو کافیه paste کنی، چون متن
              کپی می‌شه.
            </DropdownMenuLabel>
            {AI_CHATS.map((chat) => (
              <DropdownMenuItem
                key={chat.id}
                onClick={() => open(chat)}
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
                <ArrowUpLeft className="ms-auto text-muted-foreground" />
              </DropdownMenuItem>
            ))}
          </DropdownMenuGroup>
          <DropdownMenuSeparator className="my-1.5" />
          <DropdownMenuItem
            onClick={() =>
              copy(
                prompts.full,
                "متن یادداشت و دستورها کپی شد؛ در هر هوش مصنوعی paste کن.",
              )
            }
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

      <Dialog open={manual} onOpenChange={setManual}>
        <DialogContent className="sm:max-w-2xl">
          <DialogTitle>متن را خودت کپی کن</DialogTitle>
          <DialogDescription>
            مرورگر اجازهٔ کپی خودکار نداد. همهٔ متن زیر را انتخاب و کپی کن و در
            گفت‌وگو با هوش مصنوعی paste کن.
          </DialogDescription>
          <textarea
            readOnly
            value={prompts.full}
            onFocus={(event) => event.currentTarget.select()}
            className="h-64 w-full resize-none border bg-muted/40 p-3 text-sm leading-7"
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}
