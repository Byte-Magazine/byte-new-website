import { describe, expect, it } from "vitest";

import { assertCodeNightSections } from "./code-night";

const SECTIONS = ["a", "b"];
const note = (slug: string, section = "") => ({ slug, section });

describe("assertCodeNightSections", () => {
  it("accepts an intro followed by the parts in order", () => {
    expect(() =>
      assertCodeNightSections(
        [note("intro"), note("one", "a"), note("two", "a"), note("three", "b")],
        SECTIONS,
      ),
    ).not.toThrow();
  });

  it("accepts parts released out of order and interleaved", () => {
    expect(() =>
      assertCodeNightSections(
        [note("x", "b"), note("y", "a"), note("z", "b"), note("w", "a")],
        SECTIONS,
      ),
    ).not.toThrow();
  });

  it("accepts an unsectioned note after a part", () => {
    expect(() =>
      assertCodeNightSections([note("x", "a"), note("y")], SECTIONS),
    ).not.toThrow();
  });

  it("rejects a section that is not listed", () => {
    expect(() =>
      assertCodeNightSections([note("ok", "a"), note("x", "c")], SECTIONS),
    ).toThrow(/"x" names unknown section "c"/);
  });
});
