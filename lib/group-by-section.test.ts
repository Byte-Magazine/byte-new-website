import { describe, expect, it } from "vitest";

import { groupBySection } from "./group-by-section";

describe("groupBySection", () => {
  it("keeps a flat list as one unnamed group", () => {
    const groups = groupBySection<{ id: number; section?: string }>([
      { id: 1 },
      { id: 2 },
    ]);
    expect(groups).toEqual([
      { section: "", start: 0, items: [{ id: 1 }, { id: 2 }] },
    ]);
  });

  it("groups consecutive items and records where each group starts", () => {
    const groups = groupBySection([
      { id: 1, section: "a" },
      { id: 2, section: "a" },
      { id: 3, section: "b" },
    ]);
    expect(groups.map((g) => [g.section, g.start, g.items.length])).toEqual([
      ["a", 0, 2],
      ["b", 2, 1],
    ]);
  });
});
