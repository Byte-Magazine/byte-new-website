import { describe, expect, it } from "vitest";

import { codeNightMdxComponents } from "@/components/code-night/boxes";
import { getCodeNight } from "@/lib/content";

import {
  AI_BOX_LABELS,
  AI_CHATS,
  aiPrompts,
  chatLink,
  MAX_QUERY_URL,
  fullPrompt,
  noteToPlainText,
  type AiNote,
  type AiPrompts,
} from "./ai";

const note = (overrides: Partial<AiNote> = {}): AiNote => ({
  url: "/code-night/hello-world",
  number: 2,
  title: "سلام دنیا",
  section: "مبانی",
  body: "متن",
  aiPrompt: "",
  ...overrides,
});

describe("noteToPlainText", () => {
  it("labels boxes and keeps their titles", () => {
    const body = [
      '<NightTip title="بافر">',
      "",
      "خطی یا بلوکی",
      "",
      "</NightTip>",
      "<CommonMistake>یک اشتباه</CommonMistake>",
    ].join("\n");
    expect(noteToPlainText(body)).toBe(
      [
        "[نکته: بافر]",
        "",
        "خطی یا بلوکی",
        "",
        "[پایان نکته]",
        "[اشتباه رایج]یک اشتباه[پایان اشتباه رایج]",
      ].join("\n"),
    );
  });

  it("drops the sign-off, on one line or several", () => {
    expect(
      noteToPlainText(
        'پایان\n\n<NightSignature href="https://t.me/x" linkLabel="@x">\n  تیم\n</NightSignature>\n',
      ),
    ).toBe("پایان");
    expect(noteToPlainText("الف <NightSignature /> ب")).toBe("الف  ب");
  });

  it("turns images into their alt text", () => {
    expect(noteToPlainText("![نقشهٔ حافظه](./img/ram.png)")).toBe(
      "[تصویر: نقشهٔ حافظه]",
    );
  });

  it("leaves code fences exactly as written", () => {
    const body = "```c\n#include <Windows.h>\n<NightTip>\n![x](y)\n```";
    expect(noteToPlainText(body)).toBe(body);
  });

  it("knows every Code Night box", () => {
    expect(Object.keys(AI_BOX_LABELS).sort()).toEqual(
      Object.keys(codeNightMdxComponents).sort(),
    );
  });
});

describe("prompts", () => {
  const tutor = "معلم باش.";

  it("puts the instructions before the whole note", () => {
    const prompt = fullPrompt(note({ body: "بدنه" }), tutor, "کدنایت");
    expect(prompt.startsWith(tutor)).toBe(true);
    expect(prompt).toContain("# سلام دنیا");
    expect(prompt).toContain("کدنایت، شب ۰۲ · مبانی");
    expect(prompt).toContain("https://byte-mag.ir/code-night/hello-world/");
    expect(prompt.trimEnd().endsWith("بدنه")).toBe(true);
  });

  it("adds a note's own instructions after the shared ones", () => {
    const prompt = fullPrompt(
      note({ aiPrompt: "روی printf تاکید کن." }),
      tutor,
      "کدنایت",
    );
    expect(prompt).toMatch(
      /^معلم باش\.\n- برای این یادداشت: روی printf تاکید کن\./,
    );
  });

  it("carries every real note whole, without the sign-off", () => {
    const codeNight = getCodeNight();
    for (const item of codeNight.notes) {
      const prompt = fullPrompt(item, codeNight.aiTutor, codeNight.title);
      expect(prompt.startsWith(codeNight.aiTutor)).toBe(true);
      expect(prompt).toContain(`# ${item.title}`);
      expect(prompt).not.toMatch(/<NightSignature/);
    }
  });
});

describe("AI_CHATS", () => {
  it("opens each chat at its own https address", () => {
    expect(AI_CHATS.map((chat) => chat.name)).toEqual([
      "ChatGPT",
      "Claude",
      "Gemini",
      "Grok",
      "Perplexity",
      "DeepSeek",
    ]);
    for (const chat of AI_CHATS) {
      expect(new URL(chat.href).protocol).toBe("https:");
    }
  });
});

describe("chatLink", () => {
  const chat = (id: string) => AI_CHATS.find((item) => item.id === id)!;
  const prompts = (full: string): AiPrompts => ({
    full,
    intro: "معلم باش. متن رو بعداً می‌فرستم.",
    note: "# سلام دنیا",
  });
  const short = prompts("معلم باش.\n# سلام دنیا\n#include <stdio.h> & 100%");
  const long = prompts("ی".repeat(MAX_QUERY_URL));

  it("puts the whole prompt in ChatGPT's fragment, at any length", () => {
    for (const p of [short, long]) {
      const open = chatLink(chat("chatgpt"), p);
      const link = new URL(open.href);
      expect(open.filled).toBe("full");
      expect(link.origin + link.pathname).toBe("https://chatgpt.com/");
      expect(link.search).toBe("");
      expect(decodeURIComponent(link.hash.slice("#?q=".length))).toBe(p.full);
    }
  });

  it("puts a short prompt whole in the query for Grok and Perplexity", () => {
    expect(chatLink(chat("grok"), short)).toEqual({
      href: `https://grok.com/?q=${encodeURIComponent(short.full)}`,
      filled: "full",
    });
    expect(chatLink(chat("perplexity"), short).href).toBe(
      `https://www.perplexity.ai/search/?q=${encodeURIComponent(short.full)}`,
    );
  });

  it("sends only the instructions when the whole note won't fit", () => {
    for (const id of ["grok", "perplexity"]) {
      const open = chatLink(chat(id), long);
      expect(open.filled).toBe("intro");
      expect(open.href.length).toBeLessThanOrEqual(MAX_QUERY_URL);
      expect(open.href).not.toContain("#");
      expect(decodeURIComponent(new URL(open.href).search.slice(3))).toBe(
        long.intro,
      );
    }
  });

  it("opens Claude, Gemini and DeepSeek empty, for pasting", () => {
    for (const id of ["claude", "gemini", "deepseek"]) {
      expect(chatLink(chat(id), short)).toEqual({
        href: chat(id).href,
        filled: "none",
      });
    }
  });

  it("fits every real note's Grok link, whole or as instructions", () => {
    const codeNight = getCodeNight();
    for (const item of codeNight.notes) {
      const p = aiPrompts(item, codeNight.aiTutor, codeNight.title);
      const open = chatLink(chat("grok"), p);
      expect(open.filled).not.toBe("none");
      expect(open.href.length).toBeLessThanOrEqual(MAX_QUERY_URL);
      expect(p.full.endsWith(p.note)).toBe(true);
      expect(p.intro).toContain(`«${item.title}»`);
    }
  });
});
