import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { TOUR_IDS, phoneTilt, splitGuide, tourStep } from "./tour";

// lib/content.ts imports screenshots, which the node test runner cannot load,
// so the guide ids are read from its source text instead.
const content = readFileSync(join(process.cwd(), "lib/content.ts"), "utf8");
const guideBlock = content.slice(content.indexOf("export const GUIDE"), content.indexOf("export interface Clip"));
const GUIDE_IDS = [...guideBlock.matchAll(/id: "([^"]+)"/g)].map((m) => m[1]);
const GUIDE = GUIDE_IDS.map((id) => ({ id }));

describe("splitGuide", () => {
  it("every tour id is a real guide panel", () => {
    expect(GUIDE_IDS.length).toBeGreaterThan(6);
    for (const id of TOUR_IDS) expect(GUIDE_IDS).toContain(id);
  });

  it("splits the guide into the six tour panels, in order, and the rest", () => {
    const { tour, rest } = splitGuide(GUIDE, TOUR_IDS);
    expect(tour.map((p) => p.id)).toEqual([...TOUR_IDS]);
    expect(rest.length).toBe(GUIDE.length - 6);
    expect(rest.some((p) => (TOUR_IDS as readonly string[]).includes(p.id))).toBe(false);
  });

  it("throws for an unknown tour id", () => expect(() => splitGuide(GUIDE, ["nope"])).toThrow());
});

describe("tourStep", () => {
  it("clamps and maps progress to steps", () => {
    expect(tourStep(-1, 6)).toBe(0);
    expect(tourStep(0, 6)).toBe(0);
    expect(tourStep(0.5, 6)).toBe(3);
    expect(tourStep(0.999, 6)).toBe(5);
    expect(tourStep(2, 6)).toBe(5);
  });
});

describe("phoneTilt", () => {
  it("stays in range and never jumps", () => {
    let prev = phoneTilt(0, 6);
    for (let p = 0.001; p <= 1; p += 0.001) {
      const t = phoneTilt(p, 6);
      expect(Math.abs(t.rotateY)).toBeLessThanOrEqual(18);
      expect(Math.abs(t.rotateY - prev.rotateY)).toBeLessThan(2);
      expect(Math.abs(t.rotateX - prev.rotateX)).toBeLessThan(2);
      prev = t;
    }
  });
});
