import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { CodeNightNoteView } from "@/components/code-night/note-view";
import { getCodeNight, getCodeNightNote } from "@/lib/code-night";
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

  return <CodeNightNoteView codeNight={getCodeNight()} note={note} />;
}
