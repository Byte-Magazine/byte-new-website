import { readingTimeMinutes, transliterate } from "../persian";
import { pdfUrl } from "../site";
import {
  normalizeAuthorImage,
  normalizeAuthorTitle,
  authorHasPhoto,
  authorHasEntryYear,
} from "./author-profile";
import { mergeArticleAuthorIds } from "./author-credit";
import { assertCodeNightSections } from "./code-night";
import {
  readArticles,
  readAuthorRecords,
  readBlogPosts,
  readCodeNightMeta,
  readCodeNightNotes,
  readCodeNightStaff,
  readCodenameh,
  readIssueMetas,
  readStaffSections,
  readWorkshopDocs,
  readWorkshopMetas,
} from "./read";
import type {
  Article,
  Author,
  BlogPost,
  CodeNight,
  CodeNightNote,
  ContentGraph,
  Issue,
  StaffSection,
  Tag,
  Workshop,
  WorkshopDoc,
} from "./schema";

/**
 * URL slug for a tag.
 *
 * Persian names are transliterated to ASCII rather than percent-encoded: an
 * encoded segment has to be escaped in every link and sitemap entry, and Next's
 * dev server does not resolve non-ASCII static params reliably under
 * `output: "export"`. The readable name is still shown everywhere in the UI.
 */
export function tagSlug(name: string): string {
  return transliterate(name) || "tag";
}

/** Staff section whose members come from CODE_NIGHT_STAFF. */
export const CODE_NIGHT_STAFF_SECTION = "کدنایت";

/**
 * Fills the staff roster's Code Night section with the given authors, in
 * that order and without repeats. Ids with no author record are skipped, so
 * the list can name an author who has not reached this copy of the site.
 */
export function withCodeNightStaff(
  sections: readonly StaffSection[],
  authorIds: readonly string[],
  knownAuthorIds: ReadonlySet<string>,
): StaffSection[] {
  const ids = [...new Set(authorIds)].filter((id) =>
    knownAuthorIds.has(id),
  ) as StaffSection["members"][number]["authorId"][];
  return sections.map((section) =>
    section.name === CODE_NIGHT_STAFF_SECTION
      ? { ...section, members: ids.map((authorId) => ({ authorId })) }
      : section,
  );
}

function buildGraph(): ContentGraph {
  // ---- Authors ------------------------------------------------------------
  const authorRecords = readAuthorRecords();
  const codeNightRaw = readCodeNightNotes().sort(
    (a, b) =>
      a.frontmatter.order - b.frontmatter.order || a.slug.localeCompare(b.slug),
  );
  const staffSections = withCodeNightStaff(
    readStaffSections(),
    readCodeNightStaff(),
    new Set(authorRecords.map((record) => record.id)),
  );
  const staffByAuthorId = new Map<string, string[]>();
  for (const section of staffSections) {
    for (const member of section.members) {
      const sections = staffByAuthorId.get(member.authorId) ?? [];
      sections.push(section.name);
      staffByAuthorId.set(member.authorId, sections);
    }
  }

  const authorsById = new Map<string, Author>();
  for (const record of authorRecords) {
    const staffSectionNames = staffByAuthorId.get(record.id) ?? [];
    authorsById.set(record.id, {
      ...record,
      image: normalizeAuthorImage(record.image),
      title: normalizeAuthorTitle(record.title),
      url: `/authors/${record.id}`,
      articles: [],
      blogPosts: [],
      articleCount: 0,
      isStaff: staffSectionNames.length > 0,
      staffSections: staffSectionNames,
    });
  }

  for (const section of staffSections) {
    for (const member of section.members) {
      if (!authorsById.has(member.authorId)) {
        throw new Error(
          `staff member references unknown authorId "${member.authorId}" — add them to content/data/authors.ts`,
        );
      }
    }
  }

  /** Resolves author ids, silently skipping ids with no record. */
  const resolveAuthors = (ids: string[]): Author[] =>
    ids
      .map((id) => authorsById.get(id))
      .filter((author): author is Author => Boolean(author));

  // ---- Issues -------------------------------------------------------------
  const issuesByNumber = new Map<string, Issue>();
  for (const meta of readIssueMetas()) {
    issuesByNumber.set(meta.number, {
      ...meta,
      url: `/mags/${meta.number}`,
      pdfUrl: pdfUrl(meta.number),
      articles: [],
      articleCount: 0,
    });
  }

  // ---- Articles -----------------------------------------------------------
  const articles: Article[] = [];
  const articlesByKey = new Map<string, Article>();

  for (const raw of readArticles()) {
    const issue = issuesByNumber.get(raw.frontmatter.issue);
    if (!issue) {
      throw new Error(
        `article "${raw.slug}" references unknown issue "${raw.frontmatter.issue}"`,
      );
    }

    const article: Article = {
      slug: raw.slug,
      url: `/mags/${issue.number}/${raw.slug}`,
      issueNumber: issue.number,
      order: raw.frontmatter.order,
      title: raw.frontmatter.title,
      description: raw.frontmatter.description,
      date: raw.frontmatter.date,
      updated: raw.frontmatter.updated,
      tags: raw.frontmatter.tags,
      cover: raw.frontmatter.cover,
      body: raw.body,
      readingTime: readingTimeMinutes(raw.body),
      authors: resolveAuthors(
        mergeArticleAuthorIds(raw.frontmatter.authors, raw.body),
      ),
      issue,
    };

    articles.push(article);
    articlesByKey.set(`${issue.number}/${raw.slug}`, article);
    issue.articles.push(article);

    for (const author of article.authors) author.articles.push(article);
  }

  // Order articles within each issue, then newest issue first.
  for (const issue of issuesByNumber.values()) {
    issue.articles.sort((a, b) => a.order - b.order);
    issue.articleCount = issue.articles.length;
  }

  const issues = [...issuesByNumber.values()].sort((a, b) =>
    b.date.localeCompare(a.date),
  );

  // Newest first; within one issue (same date) the last article comes first.
  articles.sort(
    (a, b) =>
      b.date.localeCompare(a.date) ||
      b.issueNumber.localeCompare(a.issueNumber) ||
      b.order - a.order,
  );

  // ---- Blog ---------------------------------------------------------------
  const blogPosts: BlogPost[] = [];
  const blogPostsBySlug = new Map<string, BlogPost>();

  for (const raw of readBlogPosts()) {
    const post: BlogPost = {
      slug: raw.slug,
      url: `/blog/${raw.slug}`,
      title: raw.frontmatter.title,
      description: raw.frontmatter.description,
      date: raw.frontmatter.date,
      updated: raw.frontmatter.updated,
      tags: raw.frontmatter.tags,
      cover: raw.frontmatter.cover,
      body: raw.body,
      readingTime: readingTimeMinutes(raw.body),
      authors: resolveAuthors(raw.frontmatter.authors),
    };
    blogPosts.push(post);
    blogPostsBySlug.set(post.slug, post);
    for (const author of post.authors) author.blogPosts.push(post);
  }
  blogPosts.sort((a, b) => b.date.localeCompare(a.date));

  // ---- Workshops ----------------------------------------------------------
  const workshopsBySlug = new Map<string, Workshop>();
  for (const meta of readWorkshopMetas()) {
    workshopsBySlug.set(meta.slug, {
      slug: meta.slug,
      title: meta.title,
      description: meta.description,
      url: `/workshops/${meta.slug}`,
      docs: [],
    });
  }

  for (const raw of readWorkshopDocs()) {
    const workshop = workshopsBySlug.get(raw.frontmatter.workshop);
    if (!workshop) continue;
    const doc: WorkshopDoc = {
      slug: raw.slug,
      url: `/workshops/${workshop.slug}/${raw.slug}`,
      workshop: workshop.slug,
      order: raw.frontmatter.order,
      title: raw.frontmatter.title,
      description: raw.frontmatter.description,
      body: raw.body,
      readingTime: readingTimeMinutes(raw.body),
      authors: resolveAuthors(raw.frontmatter.authors),
    };
    workshop.docs.push(doc);
  }
  for (const workshop of workshopsBySlug.values()) {
    workshop.docs.sort((a, b) => a.order - b.order);
  }
  const workshops = [...workshopsBySlug.values()];

  // ---- Code Night ---------------------------------------------------------
  const codeNightMeta = readCodeNightMeta();
  const codeNightUrl = "/code-night";
  const codeNightNotes: CodeNightNote[] = codeNightRaw.map((raw, number) => ({
    slug: raw.slug,
    url: `${codeNightUrl}/${raw.slug}`,
    order: raw.frontmatter.order,
    number,
    section: raw.frontmatter.section,
    title: raw.frontmatter.title,
    description: raw.frontmatter.description,
    body: raw.body,
    aiPrompt: raw.frontmatter.aiPrompt,
    readingTime: readingTimeMinutes(raw.body),
    authors: resolveAuthors(raw.frontmatter.authors),
  }));
  assertCodeNightSections(
    codeNightNotes,
    codeNightMeta.sections.map((section) => section.title),
  );
  const codeNight: CodeNight = {
    ...codeNightMeta,
    url: codeNightUrl,
    notes: codeNightNotes,
  };

  // ---- Authors: finalize counts and ordering ------------------------------
  for (const author of authorsById.values()) {
    author.articles.sort((a, b) => b.date.localeCompare(a.date));
    author.blogPosts.sort((a, b) => b.date.localeCompare(a.date));
    author.articleCount = author.articles.length;
  }

  /**
   * Ordering for author grids:
   * 1. article count (desc)
   * 2. real photo (placeholder SVG counts as none)
   * 3. entry / graduation year in title
   * 4. name
   */
  const authors = [...authorsById.values()].sort((a, b) => {
    if (b.articleCount !== a.articleCount) {
      return b.articleCount - a.articleCount;
    }
    const photo =
      Number(authorHasPhoto(b.image)) - Number(authorHasPhoto(a.image));
    if (photo !== 0) return photo;
    const year =
      Number(authorHasEntryYear(b.title)) - Number(authorHasEntryYear(a.title));
    if (year !== 0) return year;
    return a.name.localeCompare(b.name, "fa");
  });

  // ---- Tags ---------------------------------------------------------------
  const tagsBySlug = new Map<string, Tag>();
  const addTag = (
    name: string,
    target: "articles" | "blogPosts",
    item: Article | BlogPost,
  ) => {
    const slug = tagSlug(name);
    let tag = tagsBySlug.get(slug);
    if (!tag) {
      tag = {
        name,
        slug,
        url: `/tags/${slug}`,
        articles: [],
        blogPosts: [],
        count: 0,
      };
      tagsBySlug.set(slug, tag);
    }
    if (target === "articles") tag.articles.push(item as Article);
    else tag.blogPosts.push(item as BlogPost);
    tag.count++;
  };

  for (const article of articles) {
    for (const name of article.tags) addTag(name, "articles", article);
  }
  for (const post of blogPosts) {
    for (const name of post.tags) addTag(name, "blogPosts", post);
  }

  const tags = [...tagsBySlug.values()].sort(
    (a, b) => b.count - a.count || a.name.localeCompare(b.name),
  );

  return Object.freeze({
    articles,
    articlesByKey,
    issues,
    issuesByNumber,
    authors,
    authorsById,
    tags,
    tagsBySlug,
    blogPosts,
    blogPostsBySlug,
    workshops,
    workshopsBySlug,
    codeNight,
    staff: staffSections,
    codenameh: readCodenameh(),
  });
}

let cached: ContentGraph | null = null;

/** Returns the resolved content graph, building it once per process. */
export function getGraph(): ContentGraph {
  if (!cached) cached = buildGraph();
  return cached;
}
