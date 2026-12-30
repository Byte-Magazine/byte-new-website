import { describe, expect, it } from "vitest";

import { AI_LOGOS } from "@/components/code-night/ai-logos";
import { codeNightMdxComponents } from "@/components/code-night/boxes";
import { getCodeNight } from "@/lib/content";

import {
  AI_BOX_LABELS,
  AI_CHATS,
  aiPrompts,
  chatLink,
  fullPrompt,
  linkPrompt,
  noteSourceUrl,
  SOURCE_BASE,
  TUTOR_URL,
  noteToPlainText,
  type AiNote,
} from "./ai";

const note = (overrides: Partial<AiNote> = {}): AiNote => ({
  slug: "hello-world",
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

  it("links the instructions and the note on GitHub, nothing else", () => {
    const prompt = linkPrompt(note({ body: "بدنهٔ طولانی" }));
    expect(TUTOR_URL).toBe(
      "https://raw.githubusercontent.com/Byte-Magazine/byte-new-website/main/content/code-night/ai-tutor.md",
    );
    expect(noteSourceUrl("hello-world")).toBe(
      "https://raw.githubusercontent.com/Byte-Magazine/byte-new-website/main/content/code-night/hello-world/index.mdx",
    );
    expect(prompt).toContain(TUTOR_URL);
    expect(prompt).toContain(noteSourceUrl("hello-world"));
    expect(prompt).toContain("«سلام دنیا»");
    expect(prompt).not.toContain("بدنهٔ طولانی");
    expect(prompt).not.toContain(tutor);
  });

  it("points at files that exist in the repository", async () => {
    const { existsSync } = await import("node:fs");
    const local = (url: string) => url.replace(`${SOURCE_BASE}/`, "");
    expect(existsSync(local(TUTOR_URL))).toBe(true);
    for (const item of getCodeNight().notes) {
      expect(existsSync(local(noteSourceUrl(item.slug))), item.slug).toBe(true);
    }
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
      "Grok",
      "Gemini",
      "Claude",
      "DeepSeek",
    ]);
    for (const chat of AI_CHATS) {
      expect(new URL(chat.href).protocol).toBe("https:");
      expect(AI_LOGOS[chat.id], `${chat.id} has a logo`).toBeDefined();
    }
  });
});

describe("chatLink", () => {
  const chat = (id: string) => AI_CHATS.find((item) => item.id === id)!;
  const prompt = "معلم باش.\n# سلام دنیا\n#include <stdio.h> & 100%";

  it("puts the whole prompt in ChatGPT's fragment, at any length", () => {
    for (const text of [prompt, "ی".repeat(20000)]) {
      const link = new URL(chatLink(chat("chatgpt"), text));
      expect(link.origin + link.pathname).toBe("https://chatgpt.com/");
      expect(link.search).toBe("");
      expect(decodeURIComponent(link.hash.slice("#?q=".length))).toBe(text);
    }
  });

  it("puts the prompt in Grok's query", () => {
    expect(chatLink(chat("grok"), prompt)).toBe(
      `https://grok.com/?q=${encodeURIComponent(prompt)}`,
    );
  });

  it("opens Gemini, Claude and DeepSeek empty, for pasting", () => {
    for (const id of ["gemini", "claude", "deepseek"]) {
      expect(chat(id).prefill).toBeUndefined();
      expect(chatLink(chat(id), prompt)).toBe(chat(id).href);
    }
  });

  it("keeps every real note's Grok link short", () => {
    const codeNight = getCodeNight();
    for (const item of codeNight.notes) {
      const { link } = aiPrompts(item, codeNight.aiTutor, codeNight.title);
      // Grok refused a whole note in ?q=; prompts with only a link worked.
      expect(chatLink(chat("grok"), link).length).toBeLessThan(7000);
    }
  });
});
