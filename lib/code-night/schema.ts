import { z } from "zod";

import type { Author } from "@/lib/content";

export const codeNightNoteSchema = z.object({
  title: z.string().min(1),
  description: z.string().default(""),
  authors: z.array(z.string()).default([]),
  order: z.number().int().nonnegative().default(0),
  /** Optional part heading; consecutive notes with the same section are grouped. */
  section: z.string().default(""),
});

export type CodeNightNoteFrontmatter = z.infer<typeof codeNightNoteSchema>;

export interface CodeNightSection {
  title: string;
  description: string;
}

export interface CodeNightMeta {
  title: string;
  description: string;
  sections: CodeNightSection[];
}

export interface CodeNightNote {
  slug: string;
  url: string;
  order: number;
  section: string;
  title: string;
  description: string;
  body: string;
  readingTime: number;
  authors: Author[];
}

export interface CodeNight extends CodeNightMeta {
  url: string;
  notes: CodeNightNote[];
}
