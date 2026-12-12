import type { ComponentType } from "react";
import { MDXRemote } from "next-mdx-remote-client/rsc";

import { mdxComponents } from "@/lib/mdx/components";
import { buildMdxOptions, mdxOptions, type CodeTheme } from "@/lib/mdx/options";
import { remarkImageAlt } from "@/lib/mdx/remark-image-alt";

interface MdxContentProps {
  source: string;
  /** Public path for the document's co-located images. */
  baseUrl?: string;
  /** Document title, used to describe images that have no alt text. */
  title?: string;
  /** Code colours for this document; defaults to the site's light/dark pair. */
  codeTheme?: CodeTheme;
  /**
   * Extra components on top of the global vocabulary, for a section with
   * boxes of its own. Keeps them out of every other document's scope.
   */
  components?: Record<string, ComponentType<never>>;
}

/**
 * Compiles and renders MDX at build time inside a Server Component, so no MDX
 * tooling reaches the browser bundle.
 */
export function MdxContent({
  source,
  baseUrl,
  title,
  codeTheme,
  components,
}: MdxContentProps) {
  const base = codeTheme ? buildMdxOptions(codeTheme) : mdxOptions;
  const options = title
    ? {
        ...base,
        remarkPlugins: [...base.remarkPlugins, [remarkImageAlt, { title }]],
      }
    : base;

  return (
    <MDXRemote
      source={source}
      components={{ ...mdxComponents(baseUrl), ...components }}
      options={{ mdxOptions: options, parseFrontmatter: false }}
    />
  );
}

export default MdxContent;
