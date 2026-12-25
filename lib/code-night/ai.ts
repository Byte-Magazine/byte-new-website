/**
 * "Learn this note with AI": the prompt a Code Night note hands to an AI
 * chat, and the chats it can open.
 *
 * The site is a static export, so there is no AI call of our own. Every item
 * in the note page's menu copies the full prompt (the tutor instructions and
 * the whole note) and opens the chosen chat.
 *
 * ChatGPT, Grok and Perplexity also get the prompt in their address, so their
 * box opens filled and the student only presses Send. A whole Persian note is
 * 12,000 to 60,000 characters once encoded, so a long prompt goes after `#`
 * (`#?q=`), which the browser never sends to the server, instead of in the
 * query (`?q=`), which servers cut off. The copied text is the backup if a
 * chat opens empty. Claude, Gemini and DeepSeek take no prompt from their
 * address, so their students paste.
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

/** Instructions and the whole note, for the student to paste anywhere. */
export function fullPrompt(
  note: AiNote,
  tutor: string,
  seriesTitle: string,
): string {
  return `${instructions(tutor, note)}\n\n---\n\n${noteText(note, seriesTitle)}`;
}

export interface AiChat {
  id: string;
  name: string;
  /** Where a new chat starts, for the student to paste into. */
  href: string;
  /** The chat's address with the prompt already in its box, where it takes one. */
  prefill?: (prompt: string) => string;
}

/**
 * Longest address that carries a prompt in its query (`?q=`). Longer prompts
 * go in the fragment, so no server ever sees an address it would refuse.
 */
export const MAX_QUERY_URL = 8000;

/** `base?q=prompt` when it is short enough, otherwise `base#?q=prompt`. */
function queryOrFragment(base: string, prompt: string): string {
  const encoded = encodeURIComponent(prompt);
  const query = `${base}?q=${encoded}`;
  return query.length <= MAX_QUERY_URL ? query : `${base}#?q=${encoded}`;
}

/**
 * The chats in the menu. ChatGPT reads `#?q=` for any length. Grok and
 * Perplexity read `?q=`; whether they also read `#?q=` for long notes is not
 * known, and if not they open empty and the student pastes the copy.
 */
export const AI_CHATS: readonly AiChat[] = [
  {
    id: "chatgpt",
    name: "ChatGPT",
    href: "https://chatgpt.com/",
    prefill: (prompt) =>
      `https://chatgpt.com/#?q=${encodeURIComponent(prompt)}`,
  },
  { id: "claude", name: "Claude", href: "https://claude.ai/new" },
  { id: "gemini", name: "Gemini", href: "https://gemini.google.com/app" },
  {
    id: "grok",
    name: "Grok",
    href: "https://grok.com/",
    prefill: (prompt) => queryOrFragment("https://grok.com/", prompt),
  },
  {
    id: "perplexity",
    name: "Perplexity",
    href: "https://www.perplexity.ai/",
    prefill: (prompt) => queryOrFragment("https://www.perplexity.ai/", prompt),
  },
  { id: "deepseek", name: "DeepSeek", href: "https://chat.deepseek.com/" },
];

/** Where a chat item opens: filled with the prompt where the chat allows it. */
export function chatLink(chat: AiChat, prompt: string): string {
  return chat.prefill ? chat.prefill(prompt) : chat.href;
}
