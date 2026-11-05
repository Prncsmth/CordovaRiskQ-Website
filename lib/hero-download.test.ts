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
