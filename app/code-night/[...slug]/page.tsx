import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { codeNightMdxComponents } from "@/components/code-night/boxes";
import { LearnWithAi } from "@/components/code-night/learn-with-ai";
import { adjacent, DocPage } from "@/components/content/doc-page";
import { DocSidebar } from "@/components/content/doc-sidebar";
import { aiActions, fullPrompt, shortPrompt } from "@/lib/code-night/ai";
import { codeNightShikiTheme } from "@/lib/code-night/shiki-theme";
import { getCodeNight, getCodeNightNote } from "@/lib/content";
import { metaDescription } from "@/lib/description";
import { buildMetadata } from "@/lib/seo";

export const dynamicParams = false;

export function generateStaticParams() {
  return getCodeNight().notes.map((note) => ({ slug: [note.slug] }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const note = getCodeNightNote(slug.join("/"));
  if (!note) return {};

  return buildMetadata({
    title: note.title,
    description: metaDescription(note.description, note.body),
    path: note.url,
  });
}

export default async function CodeNightNotePage({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}) {
  const { slug } = await params;
  const note = getCodeNightNote(slug.join("/"));
  if (!note) notFound();

  const codeNight = getCodeNight();
  const { prev, next } = adjacent(codeNight.notes, note);

  return (
    <DocPage
      doc={note}
      crumbs={[{ name: codeNight.title, url: codeNight.url }]}
      kicker={codeNight.title}
      eyebrow={
        <>
          {note.section ? (
            <span className="font-bold text-issue">{note.section}</span>
          ) : null}
          <span dir="ltr" className="font-mono text-xs text-muted-foreground">
            <span className="text-warning" aria-hidden>
              ★
            </span>{" "}
            night {String(note.number).padStart(2, "0")}
          </span>
        </>
      }
      actions={
        <LearnWithAi
          prompt={fullPrompt(note, codeNight.aiTutor, codeNight.title)}
          actions={aiActions(shortPrompt(note, codeNight.aiTutor))}
        />
      }
      sidebarLabel={`یادداشت‌های ${codeNight.title}`}
      sidebar={
        <DocSidebar
          title={codeNight.title}
          ariaLabel={`یادداشت‌های ${codeNight.title}`}
          firstNumber={0}
          // One list in release order, with no part headings: notes come out
          // in any order, so grouping by part would repeat a part's heading.
          items={codeNight.notes.map((item) => ({
            url: item.url,
            title: item.title,
          }))}
        />
      }
      prev={prev}
      next={next}
      pager={{
        prev: "یادداشت قبل",
        next: "یادداشت بعد",
        ariaLabel: `یادداشت‌های ${codeNight.title}`,
      }}
      baseUrl={`/content/code-night/${note.slug}`}
      codeTheme={codeNightShikiTheme}
      components={codeNightMdxComponents}
    />
  );
}
