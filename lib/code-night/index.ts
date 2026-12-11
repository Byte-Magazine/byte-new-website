import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import matter from "gray-matter";

import { CODE_NIGHT } from "@/content/data/code-night";
import { getAuthor, type Author } from "@/lib/content";
import { readingTimeMinutes } from "@/lib/persian";

import { CODE_NIGHT_URL } from "./config";
import {
  codeNightNoteSchema,
  type CodeNight,
  type CodeNightNote,
} from "./schema";

const NOTES_DIR = join(process.cwd(), "content", "code-night");

function build(): CodeNight {
  const notes: CodeNightNote[] = [];

  if (existsSync(NOTES_DIR)) {
    const slugs = readdirSync(NOTES_DIR)
      .filter(
        (name) =>
          !name.startsWith(".") &&
          statSync(join(NOTES_DIR, name)).isDirectory(),
      )
      .sort();

    for (const slug of slugs) {
      const file = join(NOTES_DIR, slug, "index.mdx");
      if (!existsSync(file)) continue;

      const parsed = matter(readFileSync(file, "utf8"));
      let frontmatter;
      try {
        frontmatter = codeNightNoteSchema.parse(parsed.data);
      } catch (error) {
        const detail = error instanceof Error ? error.message : String(error);
        throw new Error(`invalid frontmatter in ${file}:\n${detail}`);
      }

      notes.push({
        slug,
        url: `${CODE_NIGHT_URL}/${slug}`,
        order: frontmatter.order,
        section: frontmatter.section,
        title: frontmatter.title,
        description: frontmatter.description,
        body: parsed.content,
        readingTime: readingTimeMinutes(parsed.content),
        authors: frontmatter.authors
          .map((id) => getAuthor(id))
          .filter((author): author is Author => Boolean(author)),
      });
    }
  }

  notes.sort((a, b) => a.order - b.order);
  return { ...CODE_NIGHT, url: CODE_NIGHT_URL, notes };
}

let cached: CodeNight | null = null;

/** Re-read on every call in development, cached for the production build. */
export function getCodeNight(): CodeNight {
  if (process.env.NODE_ENV === "development") return build();
  cached ??= build();
  return cached;
}

export function getCodeNightNote(slug: string): CodeNightNote | undefined {
  return getCodeNight().notes.find((note) => note.slug === slug);
}
