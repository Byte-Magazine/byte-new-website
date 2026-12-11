import { describe, expect, it } from "vitest";

import { getCodeNight } from "./index";

describe("Code Night", () => {
  it("opens with the intro note", () => {
    expect(getCodeNight().notes[0]?.slug).toBe("intro");
  });

  it("serves every note under its own URL", () => {
    const { url, notes } = getCodeNight();
    for (const note of notes) expect(note.url).toBe(`${url}/${note.slug}`);
  });

  it("orders notes by their order field", () => {
    const orders = getCodeNight().notes.map((note) => note.order);
    expect([...orders].sort((a, b) => a - b)).toEqual(orders);
  });
});
