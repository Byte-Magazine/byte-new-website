"use client";

import { useRef, useState } from "react";
import { Check, ChevronDown, Copy, ExternalLink, Sparkles } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { AI_CHATS, type AiChat } from "@/lib/code-night/ai";

/**
 * "Learn this note with AI": copies the tutor prompt and the whole note (see
 * lib/code-night/ai.ts), then opens the student's chosen AI chat to paste it
 * into, or just copies it for any other AI.
 */
export function LearnWithAi({
  prompt,
}: {
  /** Tutor instructions and the whole note, for pasting. */
  prompt: string;
}) {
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
  const copy = (done: string) => {
    if (!navigator.clipboard?.writeText) {
      setManual(true);
      return;
    }
    navigator.clipboard.writeText(prompt).then(
      () => announce(done),
      () => setManual(true),
    );
  };

  const open = (chat: AiChat) => {
    copy(
      `متن یادداشت و دستورها کپی شد؛ در ${chat.name} paste کن (Ctrl+V) و بفرست.`,
    );
    window.open(chat.href, "_blank", "noopener,noreferrer");
  };

  return (
    <div data-iv="ignore" className="flex flex-wrap items-center gap-3">
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button variant="outline" size="lg">
              <Sparkles className="size-4 text-issue" />
              یادگیری این یادداشت با هوش مصنوعی
              <ChevronDown className="size-4 text-muted-foreground" />
            </Button>
          }
        />
        <DropdownMenuContent align="start" className="w-auto min-w-64">
          <DropdownMenuLabel>
            متن یادداشت کپی می‌شه؛ در گفت‌وگوی تازه paste کن
          </DropdownMenuLabel>
          {AI_CHATS.map((chat) => (
            <DropdownMenuItem
              key={chat.id}
              onClick={() => open(chat)}
              className="text-sm"
            >
              <ExternalLink className="text-muted-foreground" />
              <span dir="ltr">{chat.name}</span>
            </DropdownMenuItem>
          ))}
          <DropdownMenuSeparator />
          <DropdownMenuItem
            onClick={() =>
              copy("متن یادداشت و دستورها کپی شد؛ در هر هوش مصنوعی paste کن.")
            }
            className="text-sm"
          >
            <Copy className="text-muted-foreground" />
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
            value={prompt}
            onFocus={(event) => event.currentTarget.select()}
            className="h-64 w-full resize-none border bg-muted/40 p-3 text-sm leading-7"
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}
