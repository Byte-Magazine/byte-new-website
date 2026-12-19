/**
 * "Learn this note with AI": the prompts a Code Night note hands to an AI
 * chat, and the chats it can open.
 *
 * The site is a static export, so there is no AI call of our own. Instead the
 * note page opens the student's chosen AI with a prompt:
 *
 * - Chats that read a prompt from their address (with `prefill`) open with the
 *   short prompt: the tutor instructions and a link to the note as plain
 *   text (app/ai/code-night/[file]/route.ts). A whole note does not fit in an
 *   address, because each Persian letter becomes six characters there.
 * - The rest open empty, after the full prompt (instructions and
 *   the whole note) is copied for the student to paste.
 * - "Copy prompt" copies the full prompt for any other AI.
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

/** Site-relative path of a note's plain-text copy. */
export function noteTextPath(slug: string): string {
  return `/ai/code-night/${slug}.txt`;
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

/** Instructions and the whole note, for the student to paste anywhere. */
export function fullPrompt(
  note: AiNote,
  tutor: string,
  seriesTitle: string,
): string {
  return `${instructions(tutor, note)}\n\n---\n\n${noteText(note, seriesTitle)}`;
}

/** Instructions and a link to the note, short enough for an address. */
export function shortPrompt(note: AiNote, tutor: string): string {
  return [
    instructions(tutor, note),
    "",
    `یادداشت «${note.title}» را از این نشانی بخوان و از همان شروع کن: ${absolute(noteTextPath(note.slug))}`,
    "اگر نتوانستی نشانی را باز کنی، بگو تا متن یادداشت را برایت بفرستم.",
  ].join("\n");
}

export interface AiProvider {
  id: string;
  name: string;
  /** Where the chat starts empty, for the student to paste into. */
  home: string;
  /** The chat's address with a prompt already typed in, where it takes one. */
  prefill?: (prompt: string) => string;
}

/**
 * The chats in the menu. Claude's `?q=` stopped working in October 2025, so
 * Claude, Gemini and DeepSeek get the prompt by paste.
 */
export const AI_PROVIDERS: readonly AiProvider[] = [
  {
    id: "chatgpt",
    name: "ChatGPT",
    home: "https://chatgpt.com/",
    prefill: (prompt) => `https://chatgpt.com/?q=${encodeURIComponent(prompt)}`,
  },
  { id: "claude", name: "Claude", home: "https://claude.ai/new" },
  { id: "gemini", name: "Gemini", home: "https://gemini.google.com/app" },
  {
    id: "grok",
    name: "Grok",
    home: "https://grok.com/",
    prefill: (prompt) => `https://grok.com/?q=${encodeURIComponent(prompt)}`,
  },
  {
    id: "perplexity",
    name: "Perplexity",
    home: "https://www.perplexity.ai/",
    prefill: (prompt) =>
      `https://www.perplexity.ai/search/?q=${encodeURIComponent(prompt)}`,
  },
  { id: "deepseek", name: "DeepSeek", home: "https://chat.deepseek.com/" },
];

/**
 * Longest address we hand a browser. Past this a prefill chat falls back to
 * paste, so a long per-note prompt never makes a broken link.
 */
export const MAX_PREFILL_URL = 8000;

export interface AiAction {
  id: string;
  name: string;
  href: string;
  /** Copy the full prompt before opening, for the student to paste. */
  copy: boolean;
}

/** What each chat in the menu does for a note with this short prompt. */
export function aiActions(short: string): AiAction[] {
  return AI_PROVIDERS.map(({ id, name, home, prefill }) => {
    const href = prefill?.(short);
    return href && href.length <= MAX_PREFILL_URL
      ? { id, name, href, copy: false }
      : { id, name, href: home, copy: true };
  });
}
