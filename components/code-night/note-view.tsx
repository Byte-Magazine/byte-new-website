import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";

import { CodeNightSidebar } from "@/components/code-night/sidebar";
import { CodeNightTheme } from "@/components/code-night/theme";
import { AuthorList } from "@/components/content/author-list";
import { TableOfContents } from "@/components/content/table-of-contents";
import MdxContent from "@/components/mdx-content";
import type { CodeNight, CodeNightNote } from "@/lib/code-night/schema";
import { metaDescription } from "@/lib/description";
import { extractHeadings } from "@/lib/mdx/headings";
import { articleJsonLd, breadcrumbJsonLd, JsonLd, ogImage } from "@/lib/seo";
import { SITE } from "@/lib/site";

/** One Code Night note, with the note list beside it. */
export function CodeNightNoteView({
  codeNight,
  note,
}: {
  codeNight: CodeNight;
  note: CodeNightNote;
}) {
  const index = codeNight.notes.findIndex((item) => item.url === note.url);
  const prev = index > 0 ? codeNight.notes[index - 1] : undefined;
  const next =
    index < codeNight.notes.length - 1 ? codeNight.notes[index + 1] : undefined;
  const headings = extractHeadings(note.body);

  return (
    <CodeNightTheme>
      <main className="mx-auto max-w-6xl px-4 py-10 lg:max-w-none lg:px-16">
        <JsonLd
          data={articleJsonLd({
            title: note.title,
            description: metaDescription(note.description, note.body),
            url: note.url,
            authors: note.authors.map((a) => ({ name: a.name, url: a.url })),
            image: ogImage.default(),
            type: "TechArticle",
          })}
        />
        <JsonLd
          data={breadcrumbJsonLd([
            { name: SITE.shortName, url: "/" },
            { name: codeNight.title, url: codeNight.url },
            { name: note.title, url: note.url },
          ])}
        />
        <nav
          data-iv="ignore"
          className="mb-6 flex items-center gap-2 text-sm text-muted-foreground"
        >
          <Link href="/" className="hover:text-foreground">
            {SITE.shortName}
          </Link>
          <span>/</span>
          <Link href={codeNight.url} className="hover:text-foreground">
            {codeNight.title}
          </Link>
        </nav>

        <div className="lg:flex lg:gap-12">
          <aside
            data-iv="ignore"
            dir="rtl"
            className="mb-8 shrink-0 text-right lg:mb-0 lg:w-52"
          >
            <div className="lg:sticky lg:top-20">
              <CodeNightSidebar
                title={codeNight.title}
                ariaLabel={`یادداشت‌های ${codeNight.title}`}
                notes={codeNight.notes.map((item) => ({
                  url: item.url,
                  title: item.title,
                  section: item.section,
                }))}
              />
            </div>
          </aside>

          <article className="min-w-0 flex-1" data-iv="article">
            <p data-iv="kicker" className="sr-only">
              {codeNight.title}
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

            <header className="mb-8 border-b pb-6">
              <p
                data-iv="ignore"
                className="mb-3 flex flex-wrap items-center gap-3 text-sm"
              >
                {note.section ? (
                  <span className="font-bold text-issue">{note.section}</span>
                ) : null}
                <span
                  dir="ltr"
                  className="font-mono text-xs text-muted-foreground"
                >
                  <span className="text-warning">★</span> night{" "}
                  {String(index).padStart(2, "0")}
                </span>
              </p>
              <h1 className="text-balance text-3xl font-black leading-[1.6]">
                {note.title}
              </h1>
              {note.description ? (
                <p
                  data-iv="subtitle"
                  className="mt-3 text-lg leading-9 text-muted-foreground"
                >
                  {note.description}
                </p>
              ) : null}
              {note.authors.length > 0 ? (
                <div className="mt-5">
                  <AuthorList authors={note.authors} />
                </div>
              ) : null}
            </header>

            <div className="prose max-w-none" data-iv="body">
              <MdxContent
                source={note.body}
                title={note.title}
                baseUrl={`/content/code-night/${note.slug}`}
              />
            </div>

            {prev || next ? (
              <nav
                data-iv="ignore"
                className="mt-12 grid gap-4 border-t pt-8 sm:grid-cols-2"
                aria-label="یادداشت‌های کدنایت"
              >
                {prev ? (
                  <Link
                    href={prev.url}
                    className="rounded-lg border p-4 transition-colors hover:border-accent"
                  >
                    <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <ArrowRight className="size-3.5" />
                      یادداشت قبل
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
                      یادداشت بعد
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
            <aside className="hidden w-44 shrink-0 xl:block">
              <div className="sticky top-20 max-h-[calc(100dvh-6rem)] overflow-y-auto scroll-subtle">
                <TableOfContents headings={headings} />
              </div>
            </aside>
          ) : null}
        </div>
      </main>
    </CodeNightTheme>
  );
}
