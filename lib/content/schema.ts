import { AuthorId } from "@/content/data/authors";
import { z } from "zod";

const isoDate = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "date must be ISO format YYYY-MM-DD");

/**
 * Optional "last substantively edited" date. Kept explicit rather than read
 * from git: every document was re-committed in the 2026 migration, so commit
 * dates would claim all of them changed that day.
 */
const updatedDate = isoDate.optional();

/** `updated` cannot precede `date`. */
function updatedNotBeforeDate(fm: { date: string; updated?: string }) {
  return !fm.updated || fm.updated >= fm.date;
}
const UPDATED_MESSAGE = {
  message: "updated must not be earlier than date",
  path: ["updated"],
};

const issueNumber = z
  .string()
  .regex(/^[01]{8}$/, "issue number must be 8 binary digits");

export const socialsSchema = z
  .object({
    github: z.string().optional(),
    linkedin: z.string().optional(),
    x: z.string().optional(),
    website: z.string().optional(),
    email: z.string().optional(),
    telegram: z.string().optional(),
  })
  .default({});

export const authorSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  title: z.string().optional(),
  image: z.string().optional(),
  bio: z.string().optional(),
  socials: socialsSchema,
  role: z.enum(["professor"]).optional(),
});

export const staffMemberSchema = z.object({
  authorId: z.string().min(1),
});

export const staffSectionSchema = z.object({
  name: z.string().min(1),
  members: z.array(staffMemberSchema),
});

export const issueMetaSchema = z.object({
  number: issueNumber,
  title: z.string().min(1),
  description: z.string().default(""),
  date: isoDate,
  cover: z.string().min(1),
  themeColor: z.string().min(1),
});

export const articleFrontmatterSchema = z
  .object({
    title: z.string().min(1),
    description: z.string().default(""),
    authors: z.array(z.string()).default([]),
    tags: z.array(z.string()).default([]),
    date: isoDate,
    updated: updatedDate,
    issue: issueNumber,
    order: z.number().int().nonnegative().default(0),
    cover: z.string().optional(),
  })
  .refine(updatedNotBeforeDate, UPDATED_MESSAGE);

export const blogFrontmatterSchema = z
  .object({
    title: z.string().min(1),
    description: z.string().default(""),
    authors: z.array(z.string()).default([]),
    tags: z.array(z.string()).default([]),
    date: isoDate,
    updated: updatedDate,
    cover: z.string().optional(),
  })
  .refine(updatedNotBeforeDate, UPDATED_MESSAGE);

export const workshopFrontmatterSchema = z.object({
  title: z.string().min(1),
  description: z.string().default(""),
  authors: z.array(z.string()).default([]),
  order: z.number().int().nonnegative().default(0),
  workshop: z.string().min(1),
});

export const workshopMetaSchema = z.object({
  slug: z.string().min(1),
  title: z.string().min(1),
  description: z.string().default(""),
});

export const codeNightFrontmatterSchema = z.object({
  title: z.string().min(1),
  description: z.string().default(""),
  authors: z.array(z.string()).default([]),
  order: z.number().int().nonnegative().default(0),
  /** Part title from content/data/code-night.ts; empty for the intro. */
  section: z.string().default(""),
  /**
   * Extra instructions for the AI tutor on this note only, added after the
   * shared tutor prompt in content/data/code-night.ts (e.g. what to stress).
   */
  aiPrompt: z.string().default(""),
});

export const codeNightMetaSchema = z.object({
  title: z.string().min(1),
  description: z.string().default(""),
  /** Instructions for "learn this note with AI", from content/code-night/ai-tutor.md. */
  aiTutor: z.string().min(1),
  /** Parts, in filter order. Notes name theirs in frontmatter `section`. */
  sections: z.array(
    z.object({
      title: z.string().min(1),
      description: z.string().default(""),
    }),
  ),
});

export const codenamehSchema = z.object({
  id: z.string().min(1),
  number: z.number().int().positive(),
  title: z.string().min(1),
  description: z.string().default(""),
  cover: z.string().min(1),
  themeColor: z.string().min(1),
  era: z.string().min(1),
});

export type Socials = z.infer<typeof socialsSchema>;
export type AuthorRecord = z.infer<typeof authorSchema>;
export type StaffMember = { authorId: AuthorId };
export type StaffSection = {
  name: string;
  members: {
    authorId: AuthorId;
  }[];
};
export type IssueMeta = z.infer<typeof issueMetaSchema>;
export type ArticleFrontmatter = z.infer<typeof articleFrontmatterSchema>;
export type BlogFrontmatter = z.infer<typeof blogFrontmatterSchema>;
export type WorkshopFrontmatter = z.infer<typeof workshopFrontmatterSchema>;
export type WorkshopMeta = z.infer<typeof workshopMetaSchema>;
export type CodeNightFrontmatter = z.infer<typeof codeNightFrontmatterSchema>;
export type CodeNightMeta = z.input<typeof codeNightMetaSchema>;
export type CodeNightSection = z.infer<
  typeof codeNightMetaSchema
>["sections"][number];
export type CodenamehEntry = z.infer<typeof codenamehSchema>;

/**
 * Resolved graph types. Relations are populated once at build time, so
 * `author.articles` and `issue.articles` are real arrays, not lookups.
 */
export interface Author extends AuthorRecord {
  url: string;
  articles: Article[];
  blogPosts: BlogPost[];
  articleCount: number;
  isStaff: boolean;
  staffSections: string[];
}

export interface Article {
  slug: string;
  url: string;
  issueNumber: string;
  order: number;
  title: string;
  description: string;
  date: string;
  /** Last substantive edit, when it differs from `date`. */
  updated?: string;
  tags: string[];
  cover?: string;
  body: string;
  readingTime: number;
  authors: Author[];
  issue: Issue;
}

export interface Issue extends IssueMeta {
  url: string;
  pdfUrl: string;
  articles: Article[];
  articleCount: number;
}

export interface BlogPost {
  slug: string;
  url: string;
  title: string;
  description: string;
  date: string;
  /** Last substantive edit, when it differs from `date`. */
  updated?: string;
  tags: string[];
  cover?: string;
  body: string;
  readingTime: number;
  authors: Author[];
}

export interface WorkshopDoc {
  slug: string;
  url: string;
  workshop: string;
  order: number;
  title: string;
  description: string;
  body: string;
  readingTime: number;
  authors: Author[];
}

export interface Workshop {
  slug: string;
  title: string;
  description: string;
  url: string;
  docs: WorkshopDoc[];
}

export interface CodeNightNote {
  slug: string;
  url: string;
  order: number;
  /** Position in the series, from 0: note 00 is the intro. */
  number: number;
  section: string;
  title: string;
  description: string;
  body: string;
  /** Per-note AI tutor instructions from frontmatter; may be empty. */
  aiPrompt: string;
  readingTime: number;
  authors: Author[];
}

export interface CodeNight {
  title: string;
  description: string;
  aiTutor: string;
  url: string;
  sections: CodeNightSection[];
  notes: CodeNightNote[];
}

export interface Tag {
  name: string;
  slug: string;
  url: string;
  articles: Article[];
  blogPosts: BlogPost[];
  count: number;
}

export interface ContentGraph {
  articles: readonly Article[];
  articlesByKey: Map<string, Article>;
  issues: readonly Issue[];
  issuesByNumber: Map<string, Issue>;
  authors: readonly Author[];
  authorsById: Map<string, Author>;
  tags: readonly Tag[];
  tagsBySlug: Map<string, Tag>;
  blogPosts: readonly BlogPost[];
  blogPostsBySlug: Map<string, BlogPost>;
  workshops: readonly Workshop[];
  workshopsBySlug: Map<string, Workshop>;
  codeNight: CodeNight;
  staff: readonly StaffSection[];
  codenameh: readonly CodenamehEntry[];
}
