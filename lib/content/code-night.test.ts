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

  it("rejects a section that is not listed", () => {
    expect(() => assertCodeNightSections([note("x", "c")], SECTIONS)).toThrow(
      /unknown section "c"/,
    );
  });

  it("rejects parts out of order or split", () => {
    expect(() =>
      assertCodeNightSections([note("x", "b"), note("y", "a")], SECTIONS),
    ).toThrow(/"y"/);
  });

  it("rejects an unsectioned note after the first part", () => {
    expect(() =>
      assertCodeNightSections([note("x", "a"), note("y")], SECTIONS),
    ).toThrow(/"y" has no section/);
  });
});
