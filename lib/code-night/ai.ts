/**
 * "Learn this note with AI": the prompts a Code Night note hands to an AI
 * chat, and the chats it can open.
 *
 * The site is a static export, so there is no AI call of our own. The chats
 * get a short prompt with two links on GitHub: the tutor's instructions
 * (content/code-night/ai-tutor.md) and the note's own MDX file, and are told
 * to follow the instructions for that note. Both files are read from the
 * repository's main branch, so they go live when a change is merged there.
 *
 * ChatGPT and Grok take the prompt from their address, so they open with it
 * in the box: ChatGPT after `#` (`#?q=`), Grok in `?q=`. The others open
 * empty and the student pastes. "Copy" copies the instructions with the whole
 * note, for an AI that can't open links.
 *
 * Everything here is pure string work, safe on the server and the client.
 */

import { SITE } from "@/lib/site";

/** Persian digits, for "night ۰۲" in the prompt. */
const FA_DIGITS = "۰۱۲۳۴۵۶۷۸۹";

function faNumber(value: number): string {
  return String(value)
    .padStart(2, "0")
    .replace(/\d/g, (digit) => FA_DIGITS[Number(digit)]);
}

/**
 * Labels for the Code Night MDX components, as the AI sees them. Keys must
 * match `codeNightMdxComponents` in components/code-night/boxes.tsx (a test
 * checks this), so a new box is never passed to the AI as a bare tag.
 */
export const AI_BOX_LABELS = {
  CopyPrompt: "پرامپت",
  ImageAlbum: "آلبوم تصاویر",
  Concept: "مفهوم",
  NightTip: "نکته",
  CommonMistake: "اشتباه رایج",
  DeepDive: "عمیق‌تر",
  Exercise: "تمرین",
  Summary: "جمع‌بندی",
  Solution: "پاسخ تمرین (تا دانشجو خودش تلاش نکرده، نگو)",
  NightSignature: null,
} as const satisfies Record<string, string | null>;

type BoxName = keyof typeof AI_BOX_LABELS;

const BOX_NAMES = Object.keys(AI_BOX_LABELS) as BoxName[];
const NAME_PATTERN = BOX_NAMES.join("|");
const OPEN_TAG = new RegExp(`<(${NAME_PATTERN})((?:\\s[^<>]*?)?)(/?)>`, "g");
const CLOSE_TAG = new RegExp(`</(${NAME_PATTERN})>`, "g");
const TITLE_ATTR = /\btitle\s*=\s*(?:"([^"]*)"|'([^']*)'|\{\s*"([^"]*)"\s*\})/;
const FENCE = /^\s*(```|~~~)/;
const IMAGE = /!\[([^\]]*)\]\([^)]*\)/g;

/**
 * Turns a note's MDX into plain Markdown an AI can read: boxes become
 * labelled markers, images become their alt text, and the sign-off is
 * dropped. Code fences are left exactly as written, so `#include <stdio.h>`
 * and the like survive.
 */
export function noteToPlainText(body: string): string {
  const out: string[] = [];
  let fence: string | null = null;
  let skipping = false;

  for (const line of body.split("\n")) {
    const fenceMatch = line.match(FENCE);
    if (fence) {
      if (!skipping) out.push(line);
      if (fenceMatch && fenceMatch[1] === fence) fence = null;
      continue;
    }
    if (fenceMatch) {
      fence = fenceMatch[1];
      if (!skipping) out.push(line);
      continue;
    }

    let text = line;
    if (skipping) {
      const end = text.indexOf("</NightSignature>");
      if (end === -1) continue;
      skipping = false;
      text = text.slice(end + "</NightSignature>".length);
    }

    // Drop the sign-off, which may span several lines.
    text = text.replace(
      /<NightSignature\b[^>]*\/>|<NightSignature\b[^>]*>[\s\S]*?<\/NightSignature>/g,
      "",
    );
    const start = text.search(/<NightSignature\b/);
    if (start !== -1) {
      text = text.slice(0, start);
      skipping = true;
    }

    text = text
      .replace(OPEN_TAG, (_match, name: BoxName, attrs: string) => {
        const label = AI_BOX_LABELS[name];
        if (!label) return "";
        const title = attrs.match(TITLE_ATTR);
        const subject = title ? (title[1] ?? title[2] ?? title[3]) : "";
        return subject ? `[${label}: ${subject}]` : `[${label}]`;
      })
      .replace(CLOSE_TAG, (_match, name: BoxName) => {
        const label = AI_BOX_LABELS[name];
        return label ? `[پایان ${label.split(" (")[0]}]` : "";
      })
      .replace(IMAGE, (_match, alt: string) =>
        alt.trim() ? `[تصویر: ${alt.trim()}]` : "[تصویر]",
      );

    out.push(text);
  }

  return out
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export interface AiNote {
  slug: string;
  url: string;
  number: number;
  title: string;
  section: string;
  body: string;
  aiPrompt: string;
}

function absolute(path: string): string {
  return `${SITE.url}${path}`;
}

/** The tutor instructions: the shared prompt plus the note's own, if any. */
function instructions(tutor: string, note: AiNote): string {
  const own = note.aiPrompt.trim();
  return own ? `${tutor.trim()}\n- برای این یادداشت: ${own}` : tutor.trim();
}

/** The note as plain text, with a short header naming it. */
export function noteText(note: AiNote, seriesTitle: string): string {
  const header = [
    `# ${note.title}`,
    `${seriesTitle}، شب ${faNumber(note.number)}${note.section ? ` · ${note.section}` : ""}`,
    `نشانی: ${absolute(`${note.url}/`)}`,
  ].join("\n");
  return `${header}\n\n${noteToPlainText(note.body)}\n`;
}

/** Raw files on the repository's main branch, where the prompt's links point. */
export const SOURCE_BASE =
  "https://raw.githubusercontent.com/Byte-Magazine/byte-new-website/main";

/** The tutor's instructions on GitHub. */
export const TUTOR_URL = `${SOURCE_BASE}/content/code-night/ai-tutor.md`;

/** A note's MDX file on GitHub. */
export function noteSourceUrl(slug: string): string {
  return `${SOURCE_BASE}/content/code-night/${slug}/index.mdx`;
}

/** Instructions and the whole note, for an AI that can't open links. */
export function fullPrompt(
  note: AiNote,
  tutor: string,
  seriesTitle: string,
): string {
  return `${instructions(tutor, note)}\n\n---\n\n${noteText(note, seriesTitle)}`;
}

/** Two links and one line: follow the instructions file for this note. */
export function linkPrompt(note: AiNote): string {
  return [
    `دستورهای این فایل رو بخون و دقیقاً طبقش با من کار کن: ${TUTOR_URL}`,
    `یادداشتی که باهاش کار می‌کنیم («${note.title}»): ${noteSourceUrl(note.slug)}`,
  ].join("\n");
}

/** The texts a note hands its AI menu. */
export interface AiPrompts {
  /** Links to the instructions and the note: what the chats get. */
  link: string;
  /** Instructions and the whole note: what "copy" copies. */
  full: string;
}

export function aiPrompts(
  note: AiNote,
  tutor: string,
  seriesTitle: string,
): AiPrompts {
  return {
    link: linkPrompt(note),
    full: fullPrompt(note, tutor, seriesTitle),
  };
}

export interface AiChat {
  id: string;
  name: string;
  /** Where a new chat starts, for the student to paste into. */
  href: string;
  /** The chat's address with the prompt already in its box, where it takes one. */
  prefill?: (prompt: string) => string;
}

/** The chats in the menu. ChatGPT and Grok fill their box from the address. */
export const AI_CHATS: readonly AiChat[] = [
  {
    id: "chatgpt",
    name: "ChatGPT",
    href: "https://chatgpt.com/",
    prefill: (prompt) =>
      `https://chatgpt.com/#?q=${encodeURIComponent(prompt)}`,
  },
  {
    id: "grok",
    name: "Grok",
    href: "https://grok.com/",
    prefill: (prompt) => `https://grok.com/?q=${encodeURIComponent(prompt)}`,
  },
  { id: "gemini", name: "Gemini", href: "https://gemini.google.com/app" },
  { id: "claude", name: "Claude", href: "https://claude.ai/new" },
  { id: "deepseek", name: "DeepSeek", href: "https://chat.deepseek.com/" },
];

/** Where a chat item opens: filled with the prompt where the chat allows it. */
export function chatLink(chat: AiChat, prompt: string): string {
  return chat.prefill ? chat.prefill(prompt) : chat.href;
}
