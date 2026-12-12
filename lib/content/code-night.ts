/**
 * Checks that Code Night notes, in reading order, follow the parts listed in
 * content/data/code-night.ts: every `section` is a listed part, parts appear
 * in the listed order and are not split, and unsectioned notes (the intro)
 * only come before the first part. Throws with the note named, so a typo in
 * frontmatter fails the build instead of silently dropping a part's blurb.
 */
export function assertCodeNightSections(
  notes: readonly { slug: string; section: string }[],
  sections: readonly string[],
): void {
  let current = -1;

  for (const note of notes) {
    if (!note.section) {
      if (current >= 0) {
        throw new Error(
          `code night note "${note.slug}" has no section but comes after part "${sections[current]}" — only notes before the first part may omit it`,
        );
      }
      continue;
    }

    const index = sections.indexOf(note.section);
    if (index === -1) {
      throw new Error(
        `code night note "${note.slug}" names unknown section "${note.section}" — add it to content/data/code-night.ts`,
      );
    }
    if (index < current) {
      throw new Error(
        `code night note "${note.slug}" is in part "${note.section}" but comes after part "${sections[current]}" — fix its order`,
      );
    }
    current = index;
  }
}
