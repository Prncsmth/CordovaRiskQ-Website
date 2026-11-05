import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

// The Download APK button and the hotline note must be visible even if an
// animation never runs or JavaScript is off: no fade-in wrapper around them.
const read = (p: string) => readFileSync(join(process.cwd(), p), "utf8");

describe("hero Download button", () => {
  it("has no entrance animation around it", () => {
    const lines = read("components/hero.tsx").split(/\r?\n/);
    const i = lines.findIndex((l) => l.includes("<DownloadButton"));
    expect(i).toBeGreaterThan(-1);
    const around = lines.slice(Math.max(0, i - 3), i + 1).join("\n");
    expect(around).not.toMatch(/animate-rise|<Reveal/);
  });
});

/** Character ranges of every <Reveal ...>...</Reveal> block in a file. */
function revealSpans(src: string): [number, number][] {
  const spans: [number, number][] = [];
  const re = /<Reveal\b|<\/Reveal>/g;
  const stack: number[] = [];
  for (let m = re.exec(src); m; m = re.exec(src)) {
    if (m[0] === "</Reveal>") {
      const start = stack.pop();
      if (start !== undefined) spans.push([start, m.index]);
    } else stack.push(m.index);
  }
  return spans;
}
const insideReveal = (src: string, needle: string) => {
  const i = src.indexOf(needle);
  expect(i).toBeGreaterThan(-1);
  return revealSpans(src).some(([a, b]) => i > a && i < b);
};

describe("Download section", () => {
  const src = read("components/download-section.tsx");
  it("keeps the hotline note out of any fade-in", () => expect(insideReveal(src, "life-threatening emergency")).toBe(false));
  it("keeps the Download APK button out of any fade-in", () => expect(insideReveal(src, "<DownloadButton")).toBe(false));
});

describe("page order", () => {
  it("follows the owner's section order", () => {
    const src = read("app/page.tsx");
    const order = [
      "<Hero", "<TickerBand", "<FeatureTour", "<AppGuideSection", "<GeofenceSection", "<RespondersSection",
      "<GlanceBand", "<HowItWorksSection", "<ShowcaseSection", "<DownloadSection", "<InstallGuideSection",
      "<AboutSection", "<ReviewsSection", "<FaqSection", "<SiteFooter",
    ];
    const idx = order.map((c) => src.indexOf(c));
    idx.forEach((v, i) => expect(v, order[i]).toBeGreaterThan(-1));
    expect([...idx].sort((a, b) => a - b)).toEqual(idx);
  });
});
