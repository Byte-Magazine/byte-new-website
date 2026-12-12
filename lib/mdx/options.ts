import rehypeAutolinkHeadings from "rehype-autolink-headings";
import rehypeKatex from "rehype-katex";
import rehypePrettyCode from "rehype-pretty-code";
import rehypeSlug from "rehype-slug";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import type { Element } from "hast";

import { remarkAdmonition } from "./remark-admonition";
import { remarkDemoteHeadings } from "./remark-demote-headings";

/**
 * A `rehype-pretty-code` theme: one theme name or object, or a map of them
 * (`{ light, dark }`) that is emitted as `--shiki-<key>` variables.
 */
export type CodeTheme = string | object | Record<string, string | object>;

/** The site's code colours; app/globals.css picks the variable per theme. */
export const SITE_CODE_THEME: CodeTheme = {
  light: "github-light",
  dark: "github-dark-dimmed",
};

/**
 * Shared MDX plugin chain. Used by every content route so articles, blog
 * posts, workshop docs and Code Night notes render identically; only the code
 * theme can differ.
 *
 * `lib/mdx/headings.ts` runs the same `rehype-slug` over the same markdown to
 * build the table of contents, so its anchors always match the rendered ids.
 */
export function buildMdxOptions(codeTheme: CodeTheme = SITE_CODE_THEME) {
  return {
    remarkPlugins: [
      remarkGfm,
      remarkMath,
      remarkAdmonition,
      remarkDemoteHeadings,
    ],
    rehypePlugins: [
      rehypeSlug,
      [
        rehypeAutolinkHeadings,
        {
          behavior: "wrap",
          properties: { className: "heading-anchor" },
          // Tooltip triggers are interactive, so keep them outside heading links.
          test: (heading: Element) =>
            !heading.children.some(
              (child) => "name" in child && child.name === "Tooltip",
            ),
        },
      ],
      [
        rehypePrettyCode,
        {
          theme: codeTheme,
          keepBackground: false,
          defaultLang: "plaintext",
        },
      ],
      rehypeKatex,
    ],
  } as any;
}

export const mdxOptions = buildMdxOptions();
