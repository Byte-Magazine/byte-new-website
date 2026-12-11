import rehypeAutolinkHeadings from "rehype-autolink-headings";
import rehypeKatex from "rehype-katex";
import rehypePrettyCode from "rehype-pretty-code";
import rehypeSlug from "rehype-slug";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import type { Element } from "hast";

import { codeNightTheme } from "./code-night-theme";
import { remarkAdmonition } from "./remark-admonition";
import { remarkDemoteHeadings } from "./remark-demote-headings";

/**
 * Shared MDX plugin chain. Used by every content route so articles, blog
 * posts, and workshop docs render identically.
 *
 * `lib/mdx/headings.ts` runs the same `rehype-slug` over the same markdown to
 * build the table of contents, so its anchors always match the rendered ids.
 */
export const mdxOptions = {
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
        theme: {
          light: "github-light",
          dark: "github-dark-dimmed",
          // Read only inside [data-code-night].
          codenight: codeNightTheme,
        },
        keepBackground: false,
        defaultLang: "plaintext",
      },
    ],
    rehypeKatex,
  ],
} as any;
