/**
 * Groups consecutive notes that share a `section`. Pure, so it is safe in
 * client components and easy to test.
 */
export interface SectionGroup<T> {
  section: string;
  /** Index of the group's first item in the original list. */
  start: number;
  items: T[];
}

export function groupBySection<T extends { section?: string }>(
  items: readonly T[],
): SectionGroup<T>[] {
  const groups: SectionGroup<T>[] = [];
  items.forEach((item, index) => {
    const section = item.section ?? "";
    const last = groups.at(-1);
    if (last && last.section === section) {
      last.items.push(item);
    } else {
      groups.push({ section, start: index, items: [item] });
    }
  });
  return groups;
}
