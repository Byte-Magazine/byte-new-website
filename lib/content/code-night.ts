/**
 * Checks that every Code Night note's `section` is a part listed in
 * content/data/code-night.ts. Notes come out in any order, so parts may
 * interleave in the timeline, and notes without a part (the intro) may sit
 * anywhere. Throws with the note named, so a typo in frontmatter fails the
 * build instead of silently dropping a part's blurb and filter.
 */
export function assertCodeNightSections(
  notes: readonly { slug: string; section: string }[],
  sections: readonly string[],
): void {
  for (const note of notes) {
    if (!note.section) continue;
    if (!sections.includes(note.section)) {
      throw new Error(
        `code night note "${note.slug}" names unknown section "${note.section}" — add it to content/data/code-night.ts`,
      );
    }
  }
}
