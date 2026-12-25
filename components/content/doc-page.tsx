import type { ComponentProps, ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";

import { AuthorList } from "@/components/content/author-list";
import { TableOfContents } from "@/components/content/table-of-contents";
import MdxContent from "@/components/mdx-content";
import type { Author } from "@/lib/content";
import { metaDescription } from "@/lib/description";
import { extractHeadings } from "@/lib/mdx/headings";
import { articleJsonLd, breadcrumbJsonLd, JsonLd, ogImage } from "@/lib/seo";

interface DocLink {
  url: string;
  title: string;
}

export interface DocPageProps {
  doc: DocLink & {
    description: string;
    body: string;
    authors: Author[];
  };
  /** Ancestors, outermost first; the doc itself is appended for JSON-LD. */
  crumbs: { name: string; url: string }[];
  /** Series name for Telegram Instant View's kicker. */
  kicker: string;
  sidebar: ReactNode;
  /** Heading for the lesson list when it folds into a disclosure on mobile. */
  sidebarLabel: string;
  /** Line above the title (series part, note number). */
  eyebrow?: ReactNode;
  /** Controls on the byline's row, at its end, such as Code Night's AI menu. */
  actions?: ReactNode;
  prev?: DocLink;
  next?: DocLink;
  pager: { prev: string; next: string; ariaLabel: string };
  /** Public path for the document's co-located images. */
  baseUrl: string;
  codeTheme?: ComponentProps<typeof MdxContent>["codeTheme"];
  components?: ComponentProps<typeof MdxContent>["components"];
}

/**
 * One page of a multi-part series: breadcrumb, lesson list, the document,
 * previous/next, and the table of contents. Shared by workshops and Code
 * Night, and laid out on the same grid as article pages
 * (app/mags/[issue]/[article]/page.tsx) so every long read on the site has
 * the same text measure.
 */
export function DocPage({
  doc,
  crumbs,
  kicker,
  sidebar,
  sidebarLabel,
  eyebrow,
  actions,
  prev,
  next,
  pager,
  baseUrl,
  codeTheme,
  components,
}: DocPageProps) {
  const headings = extractHeadings(doc.body);

  return (
    <main className="mx-auto max-w-7xl px-4 py-10">
      <JsonLd
        data={articleJsonLd({
          title: doc.title,
          description: metaDescription(doc.description, doc.body),
          url: doc.url,
          authors: doc.authors.map((a) => ({ name: a.name, url: a.url })),
          image: ogImage.default(),
          type: "TechArticle",
        })}
      />
      <JsonLd
        data={breadcrumbJsonLd([...crumbs, { name: doc.title, url: doc.url }])}
      />
      <nav
        data-iv="ignore"
        aria-label="مسیر صفحه"
        className="mb-6 flex items-center gap-2 text-sm text-muted-foreground"
      >
        {crumbs.map((crumb, index) => (
          <span key={crumb.url} className="flex items-center gap-2">
            {index > 0 ? <span aria-hidden>/</span> : null}
            <Link href={crumb.url} className="hover:text-foreground">
              {crumb.name}
            </Link>
          </span>
        ))}
      </nav>

      <div className="lg:grid lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-10 xl:grid-cols-[15rem_minmax(0,1fr)_14rem]">
        <aside data-iv="ignore" className="hidden lg:block">
          <div className="sticky top-20 max-h-[calc(100dvh-6rem)] overflow-y-auto scroll-subtle pb-6">
            {sidebar}
          </div>
        </aside>

        <article className="min-w-0" data-iv="article">
          <p data-iv="kicker" className="sr-only">
            {kicker}
          </p>
          {/* eslint-disable-next-line @next/next/no-img-element -- plain img for Telegram IV */}
          <img
            data-iv="cover"
            src={ogImage.default()}
            alt=""
            width={1200}
            height={630}
            className="hidden"
          />

          <header className="mb-8 border-b pb-8">
            {eyebrow ? (
              <div
                data-iv="ignore"
                className="mb-3 flex flex-wrap items-center gap-3 text-sm"
              >
                {eyebrow}
              </div>
            ) : null}
            <h1 className="text-balance text-3xl font-black leading-[1.6] md:text-[2.1rem]">
              {doc.title}
            </h1>
            {doc.description ? (
              <p
                data-iv="subtitle"
                className="mt-4 text-lg leading-9 text-muted-foreground"
              >
                {doc.description}
              </p>
            ) : null}
            {doc.authors.length > 0 || actions ? (
              // Byline at the start of the line, actions at its end (left in
              // RTL); they wrap onto two lines when the row is too narrow.
              <div className="mt-6 flex flex-wrap items-center justify-between gap-x-6 gap-y-4">
                <AuthorList authors={doc.authors} />
                {actions ? <div className="ms-auto">{actions}</div> : null}
              </div>
            ) : null}
          </header>

          {/* Both rails collapse into disclosures on small screens. */}
          <div className="mb-8 grid gap-3 lg:hidden" data-iv="ignore">
            <details className="rounded-lg border bg-muted/40 p-4">
              <summary className="cursor-pointer font-bold">
                {sidebarLabel}
              </summary>
              <div className="mt-3">{sidebar}</div>
            </details>

            {headings.length >= 2 ? (
              <details className="rounded-lg border bg-muted/40 p-4">
                <summary className="cursor-pointer font-bold">
                  فهرست مطلب
                </summary>
                <div className="mt-3">
                  <TableOfContents headings={headings} />
                </div>
              </details>
            ) : null}
          </div>

          <div className="prose max-w-none" data-iv="body">
            <MdxContent
              source={doc.body}
              title={doc.title}
              baseUrl={baseUrl}
              codeTheme={codeTheme}
              components={components}
            />
          </div>

          {prev || next ? (
            <nav
              data-iv="ignore"
              className="mt-12 grid gap-4 border-t pt-8 sm:grid-cols-2"
              aria-label={pager.ariaLabel}
            >
              {prev ? (
                <Link
                  href={prev.url}
                  className="rounded-lg border p-4 transition-colors hover:border-accent"
                >
                  <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <ArrowRight className="size-3.5" />
                    {pager.prev}
                  </span>
                  <span className="mt-1 block font-medium leading-7">
                    {prev.title}
                  </span>
                </Link>
              ) : (
                <span />
              )}
              {next ? (
                <Link
                  href={next.url}
                  className="rounded-lg border p-4 text-end transition-colors hover:border-accent"
                >
                  <span className="flex items-center justify-end gap-1.5 text-xs text-muted-foreground">
                    {pager.next}
                    <ArrowLeft className="size-3.5" />
                  </span>
                  <span className="mt-1 block font-medium leading-7">
                    {next.title}
                  </span>
                </Link>
              ) : null}
            </nav>
          ) : null}
        </article>

        {headings.length >= 2 ? (
          <aside className="hidden xl:block">
            <div className="sticky top-20 max-h-[calc(100dvh-6rem)] overflow-y-auto scroll-subtle pb-6">
              <TableOfContents headings={headings} />
            </div>
          </aside>
        ) : null}
      </div>
    </main>
  );
}

/** Neighbours of `item` in `list`, for the previous/next links. */
export function adjacent<T extends { url: string }>(
  list: readonly T[],
  item: T,
): { prev?: T; next?: T } {
  const index = list.findIndex((other) => other.url === item.url);
  if (index === -1) return {};
  return {
    prev: index > 0 ? list[index - 1] : undefined,
    next: index < list.length - 1 ? list[index + 1] : undefined,
  };
}
