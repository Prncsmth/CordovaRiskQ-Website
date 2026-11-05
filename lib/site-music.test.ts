import { describe, expect, it } from "vitest";
import { MUSIC_PREF_KEY, musicWanted } from "./site-music";

describe("musicWanted", () => {
  it("plays by default", () => expect(musicWanted({ getItem: () => null })).toBe(true));
  it("stays off once the visitor turned it off", () =>
    expect(musicWanted({ getItem: (k) => (k === MUSIC_PREF_KEY ? "off" : null) })).toBe(false));
  it("treats blocked storage as on", () =>
    expect(
      musicWanted({
        getItem: () => {
          throw new Error("blocked");
        },
      }),
    ).toBe(true));
  it("works without storage", () => expect(musicWanted(null)).toBe(true));
});
