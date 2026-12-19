import { notFound } from "next/navigation";

import { noteText } from "@/lib/code-night/ai";
import { getCodeNight, getCodeNightNote } from "@/lib/content";

// Each Code Night note as plain text, for AI chats that read the link in the
// "learn this note with AI" prompt. Written once at build time.
export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return getCodeNight().notes.map((note) => ({ file: `${note.slug}.txt` }));
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ file: string }> },
) {
  const { file } = await params;
  const note = file.endsWith(".txt")
    ? getCodeNightNote(file.slice(0, -".txt".length))
    : undefined;
  if (!note) notFound();

  // The BOM makes browsers and fetchers read it as UTF-8 even where the host
  // sends text/plain without a charset.
  return new Response(`\uFEFF${noteText(note, getCodeNight().title)}`, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
