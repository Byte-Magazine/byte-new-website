import { describe, expect, it } from "vitest";

import { codeNightMdxComponents } from "@/components/code-night/boxes";
import { getCodeNight } from "@/lib/content";

import {
  AI_BOX_LABELS,
  AI_CHATS,
  chatLink,
  MAX_QUERY_URL,
  fullPrompt,
  noteToPlainText,
  type AiNote,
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
  const prompt = "معلم باش.\n# سلام دنیا\n#include <stdio.h> & 100%";

  it("puts the whole prompt in ChatGPT's fragment, never its query", () => {
    const link = new URL(chatLink(chat("chatgpt"), prompt));
    expect(link.origin + link.pathname).toBe("https://chatgpt.com/");
    expect(link.search).toBe("");
    expect(link.hash.startsWith("#?q=")).toBe(true);
    expect(decodeURIComponent(link.hash.slice("#?q=".length))).toBe(prompt);
  });

  it("puts a short prompt in the query for Grok and Perplexity", () => {
    expect(chatLink(chat("grok"), "سلام")).toBe(
      `https://grok.com/?q=${encodeURIComponent("سلام")}`,
    );
    expect(chatLink(chat("perplexity"), "سلام")).toBe(
      `https://www.perplexity.ai/?q=${encodeURIComponent("سلام")}`,
    );
  });

  it("moves a long prompt to the fragment for Grok and Perplexity", () => {
    const long = "ی".repeat(MAX_QUERY_URL);
    for (const id of ["grok", "perplexity"]) {
      const link = new URL(chatLink(chat(id), long));
      expect(link.search).toBe("");
      expect(decodeURIComponent(link.hash.slice("#?q=".length))).toBe(long);
    }
  });

  it("opens Claude, Gemini and DeepSeek empty, for pasting", () => {
    for (const id of ["claude", "gemini", "deepseek"]) {
      expect(chat(id).prefill).toBeUndefined();
      expect(chatLink(chat(id), prompt)).toBe(chat(id).href);
    }
  });
});
