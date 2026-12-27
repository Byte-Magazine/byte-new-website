import { topics } from "@/content/data/topics";

import { getAllEpisodes } from "../bytecast";
import { toPersianDigits } from "../persian";
import { getGraph, tagSlug } from "./graph";
import type {
  Article,
  Author,
  BlogPost,
  CodeNight,
  CodeNightNote,
  CodenamehEntry,
  Issue,
  StaffSection,
  Tag,
  Workshop,
  WorkshopDoc,
} from "./schema";

export { getGraph, tagSlug };
export {
  authorHasEntryYear,
  authorHasPhoto,
  normalizeAuthorImage,
  normalizeAuthorTitle,
} from "./author-profile";
export * from "./schema";

export function getAllArticles(): readonly Article[] {
  return getGraph().articles;
}

export function getArticle(issue: string, slug: string): Article | undefined {
  return getGraph().articlesByKey.get(`${issue}/${slug}`);
}

export function getAllIssues(): readonly Issue[] {
  return getGraph().issues;
}

export function getIssue(number: string): Issue | undefined {
  return getGraph().issuesByNumber.get(number);
}

export function getLatestIssue(): Issue | undefined {
  return getGraph().issues[0];
}

export function getAllAuthors(): readonly Author[] {
  return getGraph().authors;
}

export function getAuthor(id: string): Author | undefined {
  return getGraph().authorsById.get(id);
}

export function getAllTags(): readonly Tag[] {
  return getGraph().tags;
}

/**
 * Looks a tag up by slug, accepting either the raw slug or a percent-encoded
 * one: route params arrive decoded in some paths and encoded in others, and a
 * Persian slug differs sharply between the two forms.
 */
export function getTag(slug: string): Tag | undefined {
  const tags = getGraph().tagsBySlug;
  const direct = tags.get(slug);
  if (direct) return direct;

  try {
    return tags.get(decodeURIComponent(slug));
  } catch {
    return undefined;
  }
}

/** Tags with fewer entries than this are thin pages and stay out of search. */
export const MIN_INDEXABLE_TAG_COUNT = 3;

export function isIndexableTag(tag: Pick<Tag, "count">): boolean {
  return tag.count >= MIN_INDEXABLE_TAG_COUNT;
}

/** A tag curated into a guide: intro plus a suggested reading order. */
export interface TopicHub {
  title: string;
  intro: string;
  start: Article[];
}

/**
 * The hub for a tag, if one is curated in content/data/topics.ts. Throws on a
 * reading-order URL that does not resolve to an article carrying the tag, so
 * the build fails instead of rendering a broken guide.
 */
export function getTopic(tag: Pick<Tag, "name">): TopicHub | undefined {
  const topic = topics.find((item) => item.tag === tag.name);
  if (!topic) return undefined;

  const byUrl = new Map(getGraph().articles.map((a) => [a.url, a]));
  const start = topic.start.map((url) => {
    const article = byUrl.get(url);
    if (!article) {
      throw new Error(`topic "${topic.tag}": no article at ${url}`);
    }
    if (!article.tags.includes(topic.tag)) {
      throw new Error(`topic "${topic.tag}": ${url} is not tagged with it`);
    }
    return article;
  });

  return { title: topic.title, intro: topic.intro, start };
}

export function getAllBlogPosts(): readonly BlogPost[] {
  return getGraph().blogPosts;
}

export function getBlogPost(slug: string): BlogPost | undefined {
  return getGraph().blogPostsBySlug.get(slug);
}

export function getAllWorkshops(): readonly Workshop[] {
  return getGraph().workshops;
}

export function getWorkshop(slug: string): Workshop | undefined {
  return getGraph().workshopsBySlug.get(slug);
}

export function getWorkshopDoc(
  workshop: string,
  slug: string,
): WorkshopDoc | undefined {
  return getGraph()
    .workshopsBySlug.get(workshop)
    ?.docs.find((doc) => doc.slug === slug);
}

export function getCodeNight(): CodeNight {
  return getGraph().codeNight;
}

export function getCodeNightNote(slug: string): CodeNightNote | undefined {
  return getGraph().codeNight.notes.find((note) => note.slug === slug);
}

/** Code Night notes this author wrote or co-wrote, in series order. */
export function getCodeNightNotesForAuthor(authorId: string): CodeNightNote[] {
  return getGraph().codeNight.notes.filter((note) =>
    note.authors.some((author) => author.id === authorId),
  );
}

export function getStaffSections(): readonly StaffSection[] {
  return getGraph().staff;
}

export function getCodenameh(): readonly CodenamehEntry[] {
  return getGraph().codenameh;
}

/**
 * Articles sharing the most tags with the given one, excluding itself.
 * Ties break toward articles in the same issue, then by recency.
 */
export function getRelatedArticles(article: Article, limit = 3): Article[] {
  const tags = new Set(article.tags);
  if (tags.size === 0) return [];

  return getGraph()
    .articles.filter((candidate) => candidate.url !== article.url)
    .map((candidate) => ({
      candidate,
      shared: candidate.tags.filter((tag) => tags.has(tag)).length,
    }))
    .filter((entry) => entry.shared > 0)
    .sort(
      (a, b) =>
        b.shared - a.shared ||
        Number(b.candidate.issueNumber === article.issueNumber) -
          Number(a.candidate.issueNumber === article.issueNumber) ||
        b.candidate.date.localeCompare(a.candidate.date),
    )
    .slice(0, limit)
    .map((entry) => entry.candidate);
}

/**
 * Title for the document `<title>`, unique across the site.
 *
 * Several articles share a title: recurring columns ("سرمقاله") across issues,
 * and multi-part pieces within one issue. Identical titles read to search
 * engines as duplicates, so cross-issue repeats name their issue and
 * same-issue repeats name their part. The on-page heading keeps the original.
 */
export function articlePageTitle(article: Article): string {
  const twins = getGraph().articles.filter(
    (other) => other.title === article.title,
  );
  if (twins.length < 2) return article.title;

  const sameIssue = twins
    .filter((other) => other.issueNumber === article.issueNumber)
    .sort((a, b) => a.order - b.order);
  if (sameIssue.length > 1) {
    const part = sameIssue.indexOf(article) + 1;
    return `${article.title} (بخش ${toPersianDigits(part)})`;
  }
  return `${article.title} — شمارهٔ ${article.issueNumber}`;
}

/** Previous and next articles within the same issue, in reading order. */
export function getAdjacentArticles(article: Article): {
  prev?: Article;
  next?: Article;
} {
  const siblings = article.issue.articles;
  const index = siblings.findIndex((item) => item.url === article.url);
  if (index === -1) return {};
  return {
    prev: index > 0 ? siblings[index - 1] : undefined,
    next: index < siblings.length - 1 ? siblings[index + 1] : undefined,
  };
}

export interface SiteStats {
  articles: number;
  authors: number;
  issues: number;
  codenameh: number;
  episodes: number;
  workshops: number;
  blogPosts: number;
  tags: number;
}

/** Site-wide counts, computed once at build time. */
export function getStats(): SiteStats {
  const graph = getGraph();
  return {
    articles: graph.articles.length,
    authors: graph.authors.filter((author) => author.articles.length > 0)
      .length,
    issues: graph.issues.length,
    codenameh: graph.codenameh.length,
    episodes: getAllEpisodes().length,
    workshops: graph.workshops.length,
    blogPosts: graph.blogPosts.length,
    tags: graph.tags.length,
  };
}
