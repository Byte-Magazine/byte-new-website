import { describe, expect, it } from "vitest";

import { codeNightMdxComponents } from "@/components/code-night/boxes";
import { getCodeNight } from "@/lib/content";

import {
  AI_BOX_LABELS,
  AI_PROVIDERS,
  aiActions,
  fullPrompt,
  MAX_PREFILL_URL,
  noteText,
  noteTextPath,
  noteToPlainText,
  shortPrompt,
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
    const prompt = shortPrompt(
      note({ aiPrompt: "روی printf تاکید کن." }),
      tutor,
    );
    expect(prompt).toMatch(
      /^معلم باش\.\n- برای این یادداشت: روی printf تاکید کن\./,
    );
  });

  it("links the plain-text copy instead of including the note", () => {
    const prompt = shortPrompt(note({ body: "بدنهٔ طولانی" }), tutor);
    expect(prompt).toContain(
      "https://byte-mag.ir/ai/code-night/hello-world.txt",
    );
    expect(prompt).not.toContain("بدنهٔ طولانی");
    expect(noteTextPath("io")).toBe("/ai/code-night/io.txt");
  });
});

describe("aiActions", () => {
  it("prefills where a chat takes it and copies elsewhere", () => {
    const actions = aiActions("سلام");
    const byId = Object.fromEntries(actions.map((a) => [a.id, a]));
    expect(actions).toHaveLength(AI_PROVIDERS.length);
    expect(byId.chatgpt).toEqual({
      id: "chatgpt",
      name: "ChatGPT",
      href: `https://chatgpt.com/?q=${encodeURIComponent("سلام")}`,
      copy: false,
    });
    expect(byId.claude.copy).toBe(true);
    expect(byId.claude.href).toBe("https://claude.ai/new");
  });

  it("falls back to copying when the address would be too long", () => {
    const actions = aiActions("ی".repeat(MAX_PREFILL_URL));
    expect(actions.every((a) => a.copy)).toBe(true);
    expect(actions.find((a) => a.id === "chatgpt")?.href).toBe(
      "https://chatgpt.com/",
    );
  });

  it("keeps every real note's links short enough to prefill", () => {
    const codeNight = getCodeNight();
    for (const item of codeNight.notes) {
      const actions = aiActions(shortPrompt(item, codeNight.aiTutor));
      for (const action of actions) {
        expect(action.href.length).toBeLessThanOrEqual(MAX_PREFILL_URL);
      }
      expect(actions.find((a) => a.id === "chatgpt")?.copy).toBe(false);
      expect(noteText(item, codeNight.title)).not.toMatch(/<NightSignature/);
    }
  });
});
